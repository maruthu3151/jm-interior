import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from google.cloud import firestore

from app.config.firebase import get_firestore_client
from app.middleware.auth import get_current_user
from app.models.schemas import (
    AppointmentCreate,
    CommentCreate,
    ProfileUpdate,
    RatingCreate,
    RescheduleRequestCreate,
)
from app.services.storage_service import upload_image_to_storage

router = APIRouter(prefix="/client", tags=["Client"])


@router.put("/profile")
async def update_profile(payload: ProfileUpdate, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    uid = user["uid"]
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    updates["updatedAt"] = datetime.now(timezone.utc).isoformat()
    db.collection("users").document(uid).update(updates)
    return {"updated": True}


@router.post("/profile/photo")
async def upload_profile_photo(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    uid = user["uid"]
    uploaded = await upload_image_to_storage(file, f"profiles/{uid}")
    db = get_firestore_client()
    db.collection("users").document(uid).update(
        {
            "photoURL": uploaded["url"],
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    return uploaded


@router.get("/appointments")
async def list_my_appointments(user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    docs = (
        db.collection("appointments")
        .where("clientId", "==", user["uid"])
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .stream()
    )
    return {"appointments": [d.to_dict() for d in docs]}


@router.post("/appointments", status_code=status.HTTP_201_CREATED)
async def create_appointment(
    payload: AppointmentCreate,
    user: dict = Depends(get_current_user),
):
    db = get_firestore_client()
    slot_key = f"{payload.date}_{payload.time.replace(' ', '_').replace(':', '')}"
    slot_ref = db.collection("appointmentSlots").document(slot_key)
    appointment_id = str(uuid.uuid4())
    apt_ref = db.collection("appointments").document(appointment_id)
    now = datetime.now(timezone.utc).isoformat()

    @firestore.transactional
    def book_in_transaction(transaction):
        slot_snap = slot_ref.get(transaction=transaction)
        if slot_snap.exists and (slot_snap.to_dict() or {}).get("status") == "Confirmed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This date and time slot is already confirmed. Please choose another slot.",
            )
        apt_data = {
            "appointmentId": appointment_id,
            "clientId": user["uid"],
            "clientName": payload.clientName,
            "phoneNumber": payload.phoneNumber,
            "email": str(payload.email),
            "date": payload.date,
            "time": payload.time,
            "city": payload.city,
            "state": payload.state,
            "service": payload.service,
            "description": payload.description,
            "additionalMessage": payload.additionalMessage or "",
            "status": "Pending",
            "rescheduleRequest": None,
            "createdAt": now,
            "updatedAt": now,
        }
        transaction.set(apt_ref, apt_data)
        return apt_data

    transaction = db.transaction()
    return book_in_transaction(transaction)


@router.post("/appointments/{appointment_id}/cancel")
async def cancel_appointment(appointment_id: str, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    ref = db.collection("appointments").document(appointment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Appointment not found")
    data = doc.to_dict() or {}
    if data.get("clientId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if data.get("status") in {"Completed", "Cancelled"}:
        raise HTTPException(status_code=400, detail="Appointment cannot be cancelled")

    now = datetime.now(timezone.utc).isoformat()
    ref.update({"status": "Cancelled", "updatedAt": now})

    slot_key = f"{data.get('date')}_{str(data.get('time', '')).replace(' ', '_').replace(':', '')}"
    slot_ref = db.collection("appointmentSlots").document(slot_key)
    if slot_ref.get().exists:
        slot_ref.delete()

    return {"status": "Cancelled"}


@router.post("/appointments/{appointment_id}/reschedule")
async def request_reschedule(
    appointment_id: str,
    payload: RescheduleRequestCreate,
    user: dict = Depends(get_current_user),
):
    db = get_firestore_client()
    ref = db.collection("appointments").document(appointment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Appointment not found")
    data = doc.to_dict() or {}
    if data.get("clientId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    now = datetime.now(timezone.utc).isoformat()
    req_obj = {
        "requestedDate": payload.requestedDate,
        "requestedTime": payload.requestedTime,
        "reason": payload.reason,
        "status": "pending",
        "requestedAt": now,
    }
    ref.update({"rescheduleRequest": req_obj, "updatedAt": now})
    return {"rescheduleRequest": req_obj}


@router.get("/projects/{project_id}/my-interaction")
async def get_my_interaction(project_id: str, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    uid = user["uid"]
    like_exists = db.collection("likes").document(f"{project_id}_{uid}").get().exists
    fav_exists = db.collection("favourites").document(f"{project_id}_{uid}").get().exists
    rating_doc = db.collection("ratings").document(f"{project_id}_{uid}").get()
    rating_val = (rating_doc.to_dict() or {}).get("rating") if rating_doc.exists else None
    return {"liked": like_exists, "favourited": fav_exists, "rating": rating_val}


@router.post("/projects/{project_id}/like")
async def toggle_like(project_id: str, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    uid = user["uid"]
    like_id = f"{project_id}_{uid}"
    like_ref = db.collection("likes").document(like_id)
    proj_ref = db.collection("projects").document(project_id)

    if like_ref.get().exists:
        like_ref.delete()
        liked = False
    else:
        like_ref.set(
            {
                "likeId": like_id,
                "projectId": project_id,
                "clientId": uid,
                "createdAt": datetime.now(timezone.utc).isoformat(),
            }
        )
        liked = True

    total_likes = len(list(db.collection("likes").where("projectId", "==", project_id).stream()))
    if proj_ref.get().exists:
        proj_ref.update({"likeCount": total_likes})
    return {"liked": liked, "likeCount": total_likes}


@router.post("/projects/{project_id}/favourite")
async def toggle_favourite(project_id: str, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    uid = user["uid"]
    fav_id = f"{project_id}_{uid}"
    fav_ref = db.collection("favourites").document(fav_id)
    if fav_ref.get().exists:
        fav_ref.delete()
        return {"favourited": False}
    fav_ref.set(
        {
            "favouriteId": fav_id,
            "projectId": project_id,
            "clientId": uid,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"favourited": True}


@router.get("/favourites")
async def list_favourites(user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    fav_docs = db.collection("favourites").where("clientId", "==", user["uid"]).stream()
    projects = []
    for fav in fav_docs:
        pid = (fav.to_dict() or {}).get("projectId")
        if pid:
            p_doc = db.collection("projects").document(pid).get()
            if p_doc.exists:
                projects.append(p_doc.to_dict())
    return {"favourites": projects}


@router.post("/projects/{project_id}/rate")
async def rate_project(
    project_id: str,
    payload: RatingCreate,
    user: dict = Depends(get_current_user),
):
    db = get_firestore_client()
    uid = user["uid"]
    rating_id = f"{project_id}_{uid}"
    now = datetime.now(timezone.utc).isoformat()
    rating_ref = db.collection("ratings").document(rating_id)

    existing = rating_ref.get()
    created_at = (existing.to_dict() or {}).get("createdAt", now) if existing.exists else now

    rating_ref.set(
        {
            "ratingId": rating_id,
            "projectId": project_id,
            "clientId": uid,
            "rating": payload.rating,
            "createdAt": created_at,
            "updatedAt": now,
        }
    )

    all_ratings = [
        (r.to_dict() or {}).get("rating", 0)
        for r in db.collection("ratings").where("projectId", "==", project_id).stream()
    ]
    count = len(all_ratings)
    avg = round(sum(all_ratings) / count, 2) if count else 0.0

    proj_ref = db.collection("projects").document(project_id)
    if proj_ref.get().exists:
        proj_ref.update({"averageRating": avg, "ratingCount": count})

    return {"averageRating": avg, "ratingCount": count}


@router.post("/projects/{project_id}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    project_id: str,
    payload: CommentCreate,
    user: dict = Depends(get_current_user),
):
    db = get_firestore_client()
    uid = user["uid"]
    user_doc = db.collection("users").document(uid).get()
    client_name = (user_doc.to_dict() or {}).get("name", "JM Client") if user_doc.exists else "JM Client"

    comment_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    data = {
        "commentId": comment_id,
        "projectId": project_id,
        "clientId": uid,
        "clientName": client_name,
        "comment": payload.comment,
        "moderationStatus": "approved",
        "createdAt": now,
        "updatedAt": now,
    }
    db.collection("comments").document(comment_id).set(data)
    return data


@router.put("/comments/{comment_id}")
async def update_comment(
    comment_id: str,
    payload: CommentCreate,
    user: dict = Depends(get_current_user),
):
    db = get_firestore_client()
    ref = db.collection("comments").document(comment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Comment not found")
    data = doc.to_dict() or {}
    if data.get("clientId") != user["uid"] and not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Not authorized")

    now = datetime.now(timezone.utc).isoformat()
    ref.update({"comment": payload.comment, "updatedAt": now})
    data.update({"comment": payload.comment, "updatedAt": now})
    return data


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(comment_id: str, user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    ref = db.collection("comments").document(comment_id)
    doc = ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Comment not found")
    data = doc.to_dict() or {}
    if data.get("clientId") != user["uid"] and not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Not authorized")
    ref.delete()


@router.get("/activity")
async def get_my_activity(user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    uid = user["uid"]
    comments = [
        d.to_dict()
        for d in db.collection("comments").where("clientId", "==", uid).stream()
    ]
    ratings = []
    for r in db.collection("ratings").where("clientId", "==", uid).stream():
        rdata = r.to_dict() or {}
        pid = rdata.get("projectId", "")
        p_doc = db.collection("projects").document(pid).get() if pid else None
        ratings.append(
            {
                "projectId": pid,
                "projectTitle": (p_doc.to_dict() or {}).get("title", pid) if p_doc and p_doc.exists else pid,
                "rating": rdata.get("rating", 0),
            }
        )
    return {"comments": comments, "ratings": ratings}
