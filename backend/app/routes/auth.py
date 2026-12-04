from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from app.config.firebase import get_firestore_client
from app.middleware.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/session")
async def create_or_sync_session(user: dict = Depends(get_current_user)):
    """Verify Firebase OTP token, create or retrieve client/admin profile in Firestore."""
    db = get_firestore_client()
    uid = user["uid"]
    phone = user.get("phone_number", "")
    is_admin = bool(user.get("is_admin"))
    role = "admin" if is_admin else "client"
    now = datetime.now(timezone.utc).isoformat()

    doc_ref = db.collection("users").document(uid)
    doc = doc_ref.get()

    if doc.exists:
        profile = doc.to_dict() or {}
        updates = {"lastLoginAt": now, "updatedAt": now}
        if profile.get("role") != role:
            updates["role"] = role
        if phone and profile.get("phoneNumber") != phone:
            updates["phoneNumber"] = phone
        doc_ref.update(updates)
        profile.update(updates)
    else:
        profile = {
            "uid": uid,
            "name": user.get("name") or ("JM Administrator" if is_admin else "JM Client"),
            "phoneNumber": phone,
            "email": user.get("email") or "",
            "address": "",
            "city": "",
            "state": "",
            "photoURL": user.get("picture") or "",
            "role": role,
            "createdAt": now,
            "updatedAt": now,
            "lastLoginAt": now,
        }
        doc_ref.set(profile)

    return {"profile": profile, "isAdmin": is_admin}
