import smtplib
from email.message import EmailMessage
from typing import Tuple

from app.config.settings import get_settings


def send_enquiry_email(
    name: str,
    sender_email: str,
    phone: str,
    subject: str,
    message: str,
) -> Tuple[bool, str]:
    """Send enquiry email via configured SMTP. Never returns fake success."""
    settings = get_settings()
    if not settings.is_smtp_configured:
        return (
            False,
            "Email SMTP is not configured yet. Your enquiry has been safely saved in our system and our team will review it.",
        )

    recipient = settings.CONTACT_RECEIVER_EMAIL or settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME
    msg = EmailMessage()
    msg["Subject"] = f"[JM INTERIOR Enquiry] {subject}"
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME}>"
    msg["To"] = recipient
    msg["Reply-To"] = sender_email
    msg.set_content(
        f"New website enquiry received:\n\n"
        f"Name: {name}\n"
        f"Email: {sender_email}\n"
        f"Phone: {phone}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message}\n"
    )

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True, "Thank you! Your enquiry email has been sent successfully."
    except Exception as exc:
        return (
            False,
            f"Your enquiry was saved, but email delivery failed ({exc}). Please reach us on WhatsApp.",
        )
