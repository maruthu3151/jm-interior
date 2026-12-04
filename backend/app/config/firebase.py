import base64
import json
import os
from typing import Optional

import firebase_admin
from firebase_admin import auth, credentials, firestore, storage
from app.config.settings import get_settings

_firebase_app: Optional[firebase_admin.App] = None
_init_error: Optional[str] = None


def init_firebase() -> Optional[firebase_admin.App]:
    """Initialize Firebase Admin SDK from file path or JSON env var."""
    global _firebase_app, _init_error
    if _firebase_app is not None:
        return _firebase_app
    if firebase_admin._apps:
        _firebase_app = firebase_admin.get_app()
        return _firebase_app

    settings = get_settings()
    cred = None

    try:
        if settings.FIREBASE_SERVICE_ACCOUNT_JSON:
            raw = settings.FIREBASE_SERVICE_ACCOUNT_JSON.strip()
            if not raw.startswith("{"):
                raw = base64.b64decode(raw).decode("utf-8")
            service_account_info = json.loads(raw)
            cred = credentials.Certificate(service_account_info)
        elif settings.FIREBASE_SERVICE_ACCOUNT_PATH and os.path.exists(settings.FIREBASE_SERVICE_ACCOUNT_PATH):
            cred = credentials.Certificate(settings.FIREBASE_SERVICE_ACCOUNT_PATH)
        else:
            _init_error = (
                "Firebase Admin SDK is not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH "
                "or FIREBASE_SERVICE_ACCOUNT_JSON in backend/.env."
            )
            return None

        options = {}
        if settings.FIREBASE_PROJECT_ID:
            options["projectId"] = settings.FIREBASE_PROJECT_ID
        if settings.FIREBASE_STORAGE_BUCKET:
            options["storageBucket"] = settings.FIREBASE_STORAGE_BUCKET

        _firebase_app = firebase_admin.initialize_app(cred, options or None)
        _init_error = None
        return _firebase_app
    except Exception as exc:
        _init_error = f"Failed to initialize Firebase Admin SDK: {exc}"
        return None


def get_firebase_status() -> dict:
    app = init_firebase()
    return {
        "configured": app is not None,
        "error": _init_error,
    }


def get_firestore_client():
    app = init_firebase()
    if app is None:
        raise RuntimeError(_init_error or "Firebase is not configured.")
    return firestore.client(app=app)


def get_storage_bucket():
    app = init_firebase()
    if app is None:
        raise RuntimeError(_init_error or "Firebase is not configured.")
    settings = get_settings()
    if not settings.FIREBASE_STORAGE_BUCKET:
        raise RuntimeError("FIREBASE_STORAGE_BUCKET is not configured.")
    return storage.bucket(name=settings.FIREBASE_STORAGE_BUCKET, app=app)


def verify_id_token(token: str) -> dict:
    app = init_firebase()
    if app is None:
        raise RuntimeError(_init_error or "Firebase is not configured.")
    return auth.verify_id_token(token, app=app, check_revoked=True)
