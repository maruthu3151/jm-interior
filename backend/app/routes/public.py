import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from google.cloud import firestore

from app.config.firebase import get_firestore_client
from app.models.schemas import EnquiryCreate
from app.services.email_service import send_enquiry_email

router = APIRouter(prefix="/public", tags=["Public"])


@router.get("/projects")
async def list_public_projects(
    categoryId: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
):
    db = get_firestore_client()
    query = db.collection("projects").where("published", "==", True)
    if categoryId:
        query = query.where("categoryId", "==", categoryId)
    docs = query.order_by("createdAt", direction=firestore.Query.DESCENDING).limit(limit).stream()
    return {"projects": [d.to_dict() for d in docs]}


@router.get("/projects/{project_id}")
async def get_public_project(project_id: str):
    db = get_firestore_client()
    proj_doc = db.collection("projects").document(project_id).get()
    if not proj_doc.exists:
        raise HTTPException(status_code=404, detail="Project not found")
    project = proj_doc.to_dict()
    if not project.get("published"):
        raise HTTPException(status_code=404, detail="Project not found")

    album_docs = db.collection("projectAlbums").where("projectId", "==", project_id).limit(1).stream()
    album = next((a.to_dict() for a in album_docs), None)
    return {"project": project, "album": album}


@router.get("/projects/{project_id}/comments")
async def get_project_comments(project_id: str):
    db = get_firestore_client()
    docs = (
        db.collection("comments")
        .where("projectId", "==", project_id)
        .where("moderationStatus", "==", "approved")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .limit(100)
        .stream()
    )
    return {"comments": [d.to_dict() for d in docs]}


@router.get("/gallery")
async def list_public_gallery(
    category: Optional[str] = Query(default=None),
    limit: int = Query(default=60, ge=1, le=150),
):
    db = get_firestore_client()
    query = db.collection("gallery").where("published", "==", True)
    if category:
        query = query.where("category", "==", category)
    docs = query.order_by("createdAt", direction=firestore.Query.DESCENDING).limit(limit).stream()
    return {"items": [d.to_dict() for d in docs]}


@router.get("/categories")
async def list_categories():
    db = get_firestore_client()
    docs = db.collection("categories").order_by("categoryName").stream()
    return {"categories": [d.to_dict() for d in docs]}


@router.get("/site-settings")
async def get_site_settings():
    db = get_firestore_client()
    doc = db.collection("siteSettings").document("general").get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Site settings not initialized")
    return doc.to_dict()


@router.post("/enquiries")
async def submit_enquiry(payload: EnquiryCreate):
    db = get_firestore_client()
    enquiry_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    email_sent, msg = send_enquiry_email(
        name=payload.name,
        sender_email=payload.email,
        phone=payload.phone,
        subject=payload.subject,
        message=payload.message,
    )

    db.collection("enquiries").document(enquiry_id).set(
        {
            "enquiryId": enquiry_id,
            "name": payload.name,
            "email": payload.email,
            "phone": payload.phone,
            "subject": payload.subject,
            "message": payload.message,
            "emailSent": email_sent,
            "status": "new",
            "createdAt": now,
        }
    )

    return {
        "enquiryId": enquiry_id,
        "emailSent": email_sent,
        "message": msg,
    }
