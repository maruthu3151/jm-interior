import uuid
from datetime import datetime, timezone
from app.config.firebase import get_firestore_client


def log_admin_action(admin_uid: str, action: str, target_type: str, target_id: str) -> None:
    """Persist an administrative audit log entry to Firestore."""
    try:
        db = get_firestore_client()
        log_id = str(uuid.uuid4())
        db.collection("adminLogs").document(log_id).set(
            {
                "logId": log_id,
                "adminUid": admin_uid,
                "action": action,
                "targetType": target_type,
                "targetId": target_id,
                "createdAt": datetime.now(timezone.utc).isoformat(),
            }
        )
    except Exception:
        # Audit logging should never crash an already-completed operation if transient error occurs
        pass
