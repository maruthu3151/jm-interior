import uuid
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from google.cloud import firestore

from app.config.firebase import get_firestore_client
from app.middleware.auth import require_admin
from app.models.schemas import (
    AppointmentStatusUpdate,
    CategoryCreate,
    CommentModerate,
    GalleryUpdate,
    ProjectCreate,
    ProjectUpdate,
    RescheduleDecision,
)
from app.services.audit_service import log_admin_action
from app.services.export_service import (
    generate_appointments_excel,
    generate_appointments_pdf,
    generate_clients_excel,
    generate_clients_pdf,
    generate_projects_excel,
)
from app.services.storage_service import delete_storage_object, upload_image_to_storage

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_admin)])


@router.get("/overview")
async def get_admin_overview():
    db = get_firestore_client()

    users = [d.to_dict() for d in db.collection("users").stream()]
    clients = [u for u in users if u.get("role") != "admin"]
    projects = [d.to_dict() for d in db.collection("projects").stream()]
    gallery_items = [d.to_dict() for d in db.collection("gallery").stream()]
    appointments = [d.to_dict() for d in db.collection("appointments").stream()]
    ratings = [d.to_dict() for d in db.collection("ratings").stream()]
    likes_count = len(list(db.collection("likes").stream()))

    pending = sum(1 for a in appointments if a.get("status") == "Pending")
    confirmed = sum(1 for a in appointments if a.get("status") == "Confirmed")
    avg_rating = (
        round(sum(r.get("rating", 0) for r in ratings) / len(ratings), 2) if ratings else 0.0
    )

    recent_comments = [
        d.to_dict()
        for d in db.collection("comments")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .limit(5)
        .stream()
    ]
    recent_clients = sorted(clients, key=lambda c: c.get("createdAt", ""), reverse=True)[:5]

    return {
        "stats": {
            "totalClients": len(clients),
            "totalProjects": len(projects),
            "totalGalleryImages": len(gallery_items),
            "totalAppointments": len(appointments),
            "pendingAppointments": pending,
            "confirmedAppointments": confirmed,
            "totalLikes": likes_count,
            "averageRating": avg_rating,
        },
        "recentComments": recent_comments,
        "recentClients": recent_clients,
    }


@router.post("/upload")
async def upload_single_image(
    file: UploadFile = File(...),
    folder: str = Query(default="projects", pattern="^(projects|gallery)$"),
):
    return await upload_image_to_storage(file, folder)


@router.get("/projects")
async def admin_list_projects():
    db = get_firestore_client()
    docs = (
        db.collection("projects")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .stream()
    )
    return {"projects": [d.to_dict() for d in docs]}


@router.post("/projects", status_code=status.HTTP_201_CREATED)
async def admin_create_project(payload: ProjectCreate, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    project_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    data = {
        **payload.model_dump(),
        "projectId": project_id,
        "likeCount": 0,
        "averageRating": 0.0,
        "ratingCount": 0,
        "createdAt": now,
        "updatedAt": now,
        "createdBy": admin["uid"],
    }
    db.collection("projects").document(project_id).set(data)
    log_admin_action(admin["uid"], "PROJECT_CREATED", "project", project_id)
    return data


@router.put("/projects/{project_id}")
async def admin_update_project(
    project_id: str,
    payload: ProjectUpdate,
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    ref = db.collection("projects").document(project_id)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Project not found")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    updates["updatedAt"] = datetime.now(timezone.utc).isoformat()
    ref.update(updates)
    log_admin_action(admin["uid"], "PROJECT_EDITED", "project", project_id)
    return {"updated": True}


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_project(project_id: str, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    ref = db.collection("projects").document(project_id)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Project not found")
    ref.delete()
    for album in db.collection("projectAlbums").where("projectId", "==", project_id).stream():
        album.reference.delete()
    log_admin_action(admin["uid"], "PROJECT_DELETED", "project", project_id)


@router.post("/projects/{project_id}/album")
async def upload_project_album_images(
    project_id: str,
    files: List[UploadFile] = File(...),
    section: str = Form(..., pattern="^(beforeImages|afterImages|additionalImages)$"),
    caption: str = Form(default=""),
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    if not db.collection("projects").document(project_id).get().exists:
        raise HTTPException(status_code=404, detail="Project not found")

    now = datetime.now(timezone.utc).isoformat()
    album_docs = list(db.collection("projectAlbums").where("projectId", "==", project_id).limit(1).stream())
    if album_docs:
        album_ref = album_docs[0].reference
        album_data = album_docs[0].to_dict() or {}
    else:
        album_id = str(uuid.uuid4())
        album_ref = db.collection("projectAlbums").document(album_id)
        album_data = {
            "albumId": album_id,
            "projectId": project_id,
            "beforeImages": [],
            "afterImages": [],
            "additionalImages": [],
            "createdAt": now,
            "updatedAt": now,
        }

    uploaded_items = []
    for f in files:
        up = await upload_image_to_storage(f, f"projects/{project_id}/{section}")
        uploaded_items.append(
            {
                "id": str(uuid.uuid4()),
                "url": up["url"],
                "storagePath": up["storagePath"],
                "caption": caption,
            }
        )

    album_data[section] = list(album_data.get(section, [])) + uploaded_items
    album_data["updatedAt"] = now
    album_ref.set(album_data)
    log_admin_action(admin["uid"], "ALBUM_UPDATED", "projectAlbum", album_data["albumId"])
    return album_data


@router.delete("/projects/{project_id}/album/{section}/{image_id}")
async def delete_album_image(
    project_id: str,
    section: str,
    image_id: str,
    admin: dict = Depends(require_admin),
):
    if section not in {"beforeImages", "afterImages", "additionalImages"}:
        raise HTTPException(status_code=400, detail="Invalid album section")
    db = get_firestore_client()
    album_docs = list(db.collection("projectAlbums").where("projectId", "==", project_id).limit(1).stream())
    if not album_docs:
        raise HTTPException(status_code=404, detail="Album not found")

    album_ref = album_docs[0].reference
    album_data = album_docs[0].to_dict() or {}
    existing = album_data.get(section, [])
    remaining = []
    for img in existing:
        if img.get("id") == image_id:
            delete_storage_object(img.get("storagePath", ""))
        else:
            remaining.append(img)
    album_data[section] = remaining
    album_data["updatedAt"] = datetime.now(timezone.utc).isoformat()
    album_ref.set(album_data)
    log_admin_action(admin["uid"], "ALBUM_IMAGE_DELETED", "projectAlbum", album_data["albumId"])
    return album_data


@router.get("/gallery")
async def admin_list_gallery():
    db = get_firestore_client()
    docs = (
        db.collection("gallery")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .stream()
    )
    return {"items": [d.to_dict() for d in docs]}


@router.post("/gallery/batch", status_code=status.HTTP_201_CREATED)
async def admin_batch_upload_gallery(
    files: List[UploadFile] = File(...),
    title: str = Form(default="JM Interior Design"),
    description: str = Form(default=""),
    category: str = Form(default="Interior Design"),
    published: bool = Form(default=True),
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    now = datetime.now(timezone.utc).isoformat()
    created = []
    for f in files:
        up = await upload_image_to_storage(f, "gallery")
        image_id = str(uuid.uuid4())
        item = {
            "imageId": image_id,
            "title": title,
            "description": description,
            "category": category,
            "imageURL": up["url"],
            "storagePath": up["storagePath"],
            "published": published,
            "uploadedBy": admin["uid"],
            "createdAt": now,
        }
        db.collection("gallery").document(image_id).set(item)
        created.append(item)

    log_admin_action(admin["uid"], "GALLERY_UPLOADED", "gallery", f"{len(created)}_images")
    return {"items": created}


@router.put("/gallery/{image_id}")
async def admin_update_gallery(
    image_id: str,
    payload: GalleryUpdate,
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    ref = db.collection("gallery").document(image_id)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    ref.update(updates)
    log_admin_action(admin["uid"], "GALLERY_EDITED", "gallery", image_id)
    return {"updated": True}


@router.delete("/gallery/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_gallery(image_id: str, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    ref = db.collection("gallery").document(image_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    data = doc.to_dict() or {}
    delete_storage_object(data.get("storagePath", ""))
    ref.delete()
    log_admin_action(admin["uid"], "GALLERY_DELETED", "gallery", image_id)


@router.get("/clients")
async def admin_list_clients():
    db = get_firestore_client()
    docs = db.collection("users").stream()
    clients = [d.to_dict() for d in docs if (d.to_dict() or {}).get("role") != "admin"]
    clients.sort(key=lambda c: c.get("createdAt", ""), reverse=True)
    return {"clients": clients}


@router.get("/clients/{uid}")
async def admin_get_client(uid: str):
    db = get_firestore_client()
    doc = db.collection("users").document(uid).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Client not found")
    apts = [
        d.to_dict()
        for d in db.collection("appointments").where("clientId", "==", uid).stream()
    ]
    return {"client": doc.to_dict(), "appointments": apts}


@router.get("/appointments")
async def admin_list_appointments():
    db = get_firestore_client()
    docs = (
        db.collection("appointments")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .stream()
    )
    return {"appointments": [d.to_dict() for d in docs]}


@router.put("/appointments/{appointment_id}/status")
async def admin_update_appointment_status(
    appointment_id: str,
    payload: AppointmentStatusUpdate,
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    ref = db.collection("appointments").document(appointment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Appointment not found")
    data = doc.to_dict() or {}
    slot_key = f"{data.get('date')}_{str(data.get('time', '')).replace(' ', '_').replace(':', '')}"
    slot_ref = db.collection("appointmentSlots").document(slot_key)
    now = datetime.now(timezone.utc).isoformat()

    @firestore.transactional
    def update_in_tx(transaction):
        if payload.status == "Confirmed":
            slot_snap = slot_ref.get(transaction=transaction)
            if (
                slot_snap.exists
                and (slot_snap.to_dict() or {}).get("status") == "Confirmed"
                and (slot_snap.to_dict() or {}).get("appointmentId") != appointment_id
            ):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Another appointment is already confirmed for this date and time.",
                )
            transaction.set(
                slot_ref,
                {"appointmentId": appointment_id, "status": "Confirmed", "updatedAt": now},
            )
        elif payload.status == "Cancelled":
            if slot_ref.get(transaction=transaction).exists:
                transaction.delete(slot_ref)
        transaction.update(ref, {"status": payload.status, "updatedAt": now})

    transaction = db.transaction()
    update_in_tx(transaction)
    log_admin_action(admin["uid"], f"APPOINTMENT_{payload.status.upper()}", "appointment", appointment_id)
    return {"status": payload.status}


@router.put("/appointments/{appointment_id}/reschedule")
async def admin_decide_reschedule(
    appointment_id: str,
    payload: RescheduleDecision,
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    ref = db.collection("appointments").document(appointment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Appointment not found")
    data = doc.to_dict() or {}
    req = data.get("rescheduleRequest")
    if not req:
        raise HTTPException(status_code=400, detail="No reschedule request found")

    now = datetime.now(timezone.utc).isoformat()
    req["status"] = payload.decision
    updates = {"rescheduleRequest": req, "updatedAt": now}
    if payload.decision == "approved":
        updates["date"] = req["requestedDate"]
        updates["time"] = req["requestedTime"]

    ref.update(updates)
    log_admin_action(admin["uid"], f"RESCHEDULE_{payload.decision.upper()}", "appointment", appointment_id)
    return {"decision": payload.decision}


@router.get("/comments")
async def admin_list_comments():
    db = get_firestore_client()
    docs = (
        db.collection("comments")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .stream()
    )
    return {"comments": [d.to_dict() for d in docs]}


@router.put("/comments/{comment_id}")
async def admin_moderate_comment(
    comment_id: str,
    payload: CommentModerate,
    admin: dict = Depends(require_admin),
):
    db = get_firestore_client()
    ref = db.collection("comments").document(comment_id)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Comment not found")
    ref.update(
        {
            "moderationStatus": payload.moderationStatus,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    log_admin_action(admin["uid"], "COMMENT_MODERATED", "comment", comment_id)
    return {"moderationStatus": payload.moderationStatus}


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_comment(comment_id: str, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    db.collection("comments").document(comment_id).delete()
    log_admin_action(admin["uid"], "COMMENT_DELETED", "comment", comment_id)


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def admin_create_category(payload: CategoryCreate, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    cat_id = payload.categoryName.lower().replace(" ", "-")
    data = {
        "categoryId": cat_id,
        "categoryName": payload.categoryName,
        "description": payload.description,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    db.collection("categories").document(cat_id).set(data)
    log_admin_action(admin["uid"], "CATEGORY_CREATED", "category", cat_id)
    return data


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_category(category_id: str, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    db.collection("categories").document(category_id).delete()
    log_admin_action(admin["uid"], "CATEGORY_DELETED", "category", category_id)


@router.put("/site-settings")
async def admin_update_site_settings(payload: dict, admin: dict = Depends(require_admin)):
    db = get_firestore_client()
    payload["updatedAt"] = datetime.now(timezone.utc).isoformat()
    db.collection("siteSettings").document("general").set(payload, merge=True)
    log_admin_action(admin["uid"], "SITE_SETTINGS_UPDATED", "siteSettings", "general")
    return {"updated": True}


@router.get("/logs")
async def admin_list_logs():
    db = get_firestore_client()
    docs = (
        db.collection("adminLogs")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .limit(100)
        .stream()
    )
    return {"logs": [d.to_dict() for d in docs]}


def _fetch_filtered_clients(city: Optional[str] = None) -> List[dict]:
    db = get_firestore_client()
    clients = [
        d.to_dict()
        for d in db.collection("users").stream()
        if (d.to_dict() or {}).get("role") != "admin"
    ]
    if city:
        clients = [c for c in clients if city.lower() in str(c.get("city", "")).lower()]
    return clients


def _fetch_filtered_appointments(
    city: Optional[str] = None,
    status_filter: Optional[str] = None,
) -> List[dict]:
    db = get_firestore_client()
    apts = [d.to_dict() for d in db.collection("appointments").stream()]
    if city:
        apts = [a for a in apts if city.lower() in str(a.get("city", "")).lower()]
    if status_filter:
        apts = [a for a in apts if a.get("status") == status_filter]
    return apts


@router.get("/exports/clients.xlsx")
async def export_clients_xlsx(city: Optional[str] = Query(default=None)):
    content = generate_clients_excel(_fetch_filtered_clients(city))
    return Response(
        content=content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="jm-clients.xlsx"'},
    )


@router.get("/exports/clients.pdf")
async def export_clients_pdf(city: Optional[str] = Query(default=None)):
    content = generate_clients_pdf(_fetch_filtered_clients(city))
    return Response(
        content=content,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="jm-clients.pdf"'},
    )


@router.get("/exports/appointments.xlsx")
async def export_appointments_xlsx(
    city: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
):
    content = generate_appointments_excel(_fetch_filtered_appointments(city, status_filter))
    return Response(
        content=content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="jm-appointments.xlsx"'},
    )


@router.get("/exports/appointments.pdf")
async def export_appointments_pdf(
    city: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
):
    content = generate_appointments_pdf(_fetch_filtered_appointments(city, status_filter))
    return Response(
        content=content,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="jm-appointments.pdf"'},
    )


@router.get("/exports/projects.xlsx")
async def export_projects_xlsx():
    db = get_firestore_client()
    projects = [d.to_dict() for d in db.collection("projects").stream()]
    content = generate_projects_excel(projects)
    return Response(
        content=content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="jm-projects.xlsx"'},
    )
