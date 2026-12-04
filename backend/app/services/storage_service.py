import uuid
from fastapi import HTTPException, UploadFile, status
from app.config.firebase import get_storage_bucket

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/avif",
}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


async def upload_image_to_storage(file: UploadFile, folder: str) -> dict:
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Allowed formats: JPEG, PNG, WEBP, AVIF.",
        )

    content = await file.read()
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image exceeds maximum allowed size of 10 MB.",
        )

    ext = (file.filename or "image.webp").split(".")[-1].lower()
    if ext not in {"jpg", "jpeg", "png", "webp", "avif"}:
        ext = "webp"

    filename = f"{uuid.uuid4()}.{ext}"
    storage_path = f"{folder}/{filename}"

    bucket = get_storage_bucket()
    blob = bucket.blob(storage_path)
    blob.upload_from_string(content, content_type=file.content_type)
    blob.make_public()

    return {
        "url": blob.public_url,
        "storagePath": storage_path,
    }


def delete_storage_object(storage_path: str) -> None:
    if not storage_path:
        return
    try:
        bucket = get_storage_bucket()
        blob = bucket.blob(storage_path)
        if blob.exists():
            blob.delete()
    except Exception:
        pass
