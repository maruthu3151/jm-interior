import io
import openpyxl
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.middleware.auth import is_authorized_admin_phone
from app.models.schemas import AppointmentCreate
from app.services.email_service import send_enquiry_email
from app.services.export_service import (
    generate_appointments_excel,
    generate_appointments_pdf,
    generate_clients_excel,
    generate_clients_pdf,
    generate_projects_excel,
)

client = TestClient(app)


def test_admin_phone_authorization():
    # Default configured placeholder numbers
    assert is_authorized_admin_phone("+917358549554") is True
    assert is_authorized_admin_phone("+919342004411") is True
    assert is_authorized_admin_phone("+918610645452") is True
    # Unauthorized numbers must be rejected
    assert is_authorized_admin_phone("+919999999999") is False
    assert is_authorized_admin_phone("") is False


def test_protected_endpoints_reject_unauthenticated():
    assert client.get("/api/v1/admin/overview").status_code == 401
    assert client.get("/api/v1/admin/exports/clients.xlsx").status_code == 401
    assert client.get("/api/v1/client/appointments").status_code == 401


def test_appointment_location_validation():
    # Valid Tamil Nadu
    valid_tn = AppointmentCreate(
        clientName="Arun Kumar",
        email="arun@example.com",
        phoneNumber="+919876543210",
        date="2026-12-20",
        time="10:00 AM",
        state="Tamil Nadu",
        city="Chennai",
        service="Modular Kitchen",
        description="Need L-shaped modular kitchen design",
    )
    assert valid_tn.state == "Tamil Nadu"

    # Valid Bengaluru, Karnataka
    valid_blr = AppointmentCreate(
        clientName="Priya Nair",
        email="priya@example.com",
        phoneNumber="+919876543211",
        date="2026-12-21",
        time="11:30 AM",
        state="Karnataka",
        city="Bengaluru",
        service="Wardrobes",
        description="Master bedroom sliding wardrobe",
    )
    assert valid_blr.city == "Bengaluru"

    # Invalid Karnataka city
    with pytest.raises(ValueError):
        AppointmentCreate(
            clientName="Test User",
            email="test@example.com",
            phoneNumber="+919876543212",
            date="2026-12-22",
            time="01:00 PM",
            state="Karnataka",
            city="Mysuru",
            service="Interior Design",
            description="Full home interior consultation",
        )

    # Unsupported state
    with pytest.raises(ValueError):
        AppointmentCreate(
            clientName="Test User",
            email="test@example.com",
            phoneNumber="+919876543213",
            date="2026-12-23",
            time="03:00 PM",
            state="Maharashtra",
            city="Mumbai",
            service="Interior Design",
            description="Full home interior consultation",
        )


def test_excel_exports_valid_workbooks():
    clients_data = [
        {
            "uid": "u1",
            "name": "Karthik S",
            "phoneNumber": "+919876543210",
            "email": "karthik@example.com",
            "address": "12 Anna Nagar",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "createdAt": "2026-12-01T10:00:00Z",
        }
    ]
    xlsx_bytes = generate_clients_excel(clients_data)
    wb = openpyxl.load_workbook(io.BytesIO(xlsx_bytes))
    ws = wb.active
    assert ws.cell(row=1, column=1).value == "Client ID"
    assert ws.cell(row=2, column=2).value == "Karthik S"

    apts_data = [
        {
            "appointmentId": "a1",
            "clientName": "Ananya M",
            "phoneNumber": "+919876543211",
            "email": "ananya@example.com",
            "date": "2026-12-25",
            "time": "10:00 AM",
            "city": "Kochi",
            "state": "Kerala",
            "service": "Modular Kitchen",
            "status": "Confirmed",
        }
    ]
    apt_bytes = generate_appointments_excel(apts_data)
    wb2 = openpyxl.load_workbook(io.BytesIO(apt_bytes))
    assert wb2.active.cell(row=2, column=9).value == "Confirmed"

    proj_bytes = generate_projects_excel([])
    wb3 = openpyxl.load_workbook(io.BytesIO(proj_bytes))
    assert wb3.active.cell(row=1, column=1).value == "Project ID"


def test_pdf_exports_valid_pdf_header():
    pdf_clients = generate_clients_pdf(
        [{"uid": "u1", "name": "Test Client", "phoneNumber": "+919876543210", "city": "Chennai", "state": "Tamil Nadu"}]
    )
    assert pdf_clients.startswith(b"%PDF")

    pdf_apts = generate_appointments_pdf(
        [{"appointmentId": "a1", "clientName": "Test", "phoneNumber": "+919876543210", "date": "2026-12-20", "time": "10:00 AM", "city": "Chennai", "state": "Tamil Nadu", "service": "Kitchen", "status": "Pending"}]
    )
    assert pdf_apts.startswith(b"%PDF")


def test_email_unconfigured_does_not_fake_success():
    sent, message = send_enquiry_email(
        name="Visitor",
        sender_email="visitor@example.com",
        phone="+919876543210",
        subject="Kitchen Enquiry",
        message="Looking for modular kitchen quote",
    )
    assert sent is False
    assert "not configured" in message.lower()
