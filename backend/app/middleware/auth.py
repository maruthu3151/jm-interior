from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth as fb_auth

from app.config.firebase import init_firebase, verify_id_token
from app.config.settings import get_settings

security = HTTPBearer(auto_error=False)


def normalize_phone(phone: Optional[str]) -> str:
    if not phone:
        return ""
    return "".join(ch for ch in phone.strip() if ch.isdigit() or ch == "+")


def is_authorized_admin_phone(phone: Optional[str]) -> bool:
    if not phone:
        return False
    settings = get_settings()
    normalized = normalize_phone(phone)
    allowed = {normalize_phone(p) for p in settings.admin_phones_list}
    return normalized in allowed


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in with mobile OTP.",
        )

    token = credentials.credentials
    try:
        decoded = verify_id_token(token)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    phone = decoded.get("phone_number", "")
    is_admin = is_authorized_admin_phone(phone)

    # Synchronize Firebase custom claim if needed
    current_claim_role = decoded.get("role")
    expected_role = "admin" if is_admin else "client"
    if current_claim_role != expected_role:
        try:
            app = init_firebase()
            if app is not None:
                fb_auth.set_custom_user_claims(decoded["uid"], {"role": expected_role}, app=app)
        except Exception:
            pass

    decoded["is_admin"] = is_admin
    return decoded


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if not user.get("is_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required.",
        )
    return user
