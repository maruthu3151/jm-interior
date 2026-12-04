import io
from datetime import datetime, timezone
from typing import Any, Dict, List

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def _build_excel_workbook(sheet_title: str, headers: List[str], rows: List[List[Any]]) -> bytes:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = sheet_title[:31]

    header_fill = PatternFill(start_color="8B6F47", end_color="8B6F47", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=11)

    ws.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="left", vertical="center")

    for row in rows:
        ws.append(row)

    for col in ws.columns:
        max_len = max((len(str(cell.value or "")) for cell in col), default=12)
        ws.column_dimensions[col[0].column_letter].width = min(max(max_len + 4, 14), 45)

    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()


def generate_clients_excel(clients: List[Dict[str, Any]]) -> bytes:
    headers = [
        "Client ID",
        "Full Name",
        "Mobile Number",
        "Email",
        "Address",
        "City",
        "State",
        "Registration Date",
    ]
    rows = [
        [
            c.get("uid", ""),
            c.get("name", ""),
            c.get("phoneNumber", ""),
            c.get("email", ""),
            c.get("address", ""),
            c.get("city", ""),
            c.get("state", ""),
            str(c.get("createdAt", ""))[:19],
        ]
        for c in clients
    ]
    return _build_excel_workbook("Clients", headers, rows)


def generate_appointments_excel(appointments: List[Dict[str, Any]]) -> bytes:
    headers = [
        "Appointment ID",
        "Client Name",
        "Phone Number",
        "Email",
        "Appointment Date",
        "Appointment Time",
        "Location",
        "Service",
        "Status",
    ]
    rows = [
        [
            a.get("appointmentId", ""),
            a.get("clientName", ""),
            a.get("phoneNumber", ""),
            a.get("email", ""),
            a.get("date", ""),
            a.get("time", ""),
            f"{a.get('city', '')}, {a.get('state', '')}",
            a.get("service", ""),
            a.get("status", ""),
        ]
        for a in appointments
    ]
    return _build_excel_workbook("Appointments", headers, rows)


def generate_projects_excel(projects: List[Dict[str, Any]]) -> bytes:
    headers = [
        "Project ID",
        "Title",
        "Category",
        "Location",
        "City",
        "State",
        "Price",
        "Price Type",
        "Status",
        "Published",
    ]
    rows = [
        [
            p.get("projectId", ""),
            p.get("title", ""),
            p.get("categoryName") or p.get("categoryId", ""),
            p.get("location", ""),
            p.get("city", ""),
            p.get("state", ""),
            p.get("price", ""),
            p.get("priceType", ""),
            p.get("status", ""),
            "Yes" if p.get("published") else "No",
        ]
        for p in projects
    ]
    return _build_excel_workbook("Projects", headers, rows)


class _NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#6E655E"))
        self.drawRightString(
            self._pagesize[0] - 15 * mm,
            10 * mm,
            f"JM INTERIOR | Page {self._pageNumber} of {page_count}",
        )


def _build_pdf_report(title: str, headers: List[str], rows: List[List[str]]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=18 * mm,
    )
    styles = getSampleStyleSheet()
    elements = []

    brand_style = styles["Heading1"]
    brand_style.textColor = colors.HexColor("#2C2520")
    elements.append(Paragraph(f"JM INTERIOR — {title}", brand_style))

    generated_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    meta_style = styles["Normal"]
    meta_style.textColor = colors.HexColor("#6E655E")
    elements.append(Paragraph(f"Generated on: {generated_str}", meta_style))
    elements.append(Spacer(1, 8 * mm))

    cell_style = styles["BodyText"]
    cell_style.fontSize = 8
    cell_style.leading = 10

    table_data = [headers] + [[Paragraph(str(val or ""), cell_style) for val in row] for row in rows]
    table = Table(table_data, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#8B6F47")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 9),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
                ("TOPPADDING", (0, 0), (-1, 0), 8),
                ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#FAF8F5")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F2EDE4")]),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#E6DDD0")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    elements.append(table)

    doc.build(elements, canvasmaker=_NumberedCanvas)
    return buffer.getvalue()


def generate_clients_pdf(clients: List[Dict[str, Any]]) -> bytes:
    headers = ["Client ID", "Full Name", "Mobile", "Email", "City", "State", "Registered"]
    rows = [
        [
            str(c.get("uid", ""))[:12],
            c.get("name", ""),
            c.get("phoneNumber", ""),
            c.get("email", ""),
            c.get("city", ""),
            c.get("state", ""),
            str(c.get("createdAt", ""))[:10],
        ]
        for c in clients
    ]
    return _build_pdf_report("Client Directory Report", headers, rows)


def generate_appointments_pdf(appointments: List[Dict[str, Any]]) -> bytes:
    headers = ["ID", "Client", "Phone", "Date", "Time", "Location", "Service", "Status"]
    rows = [
        [
            str(a.get("appointmentId", ""))[:10],
            a.get("clientName", ""),
            a.get("phoneNumber", ""),
            a.get("date", ""),
            a.get("time", ""),
            f"{a.get('city', '')}, {a.get('state', '')}",
            a.get("service", ""),
            a.get("status", ""),
        ]
        for a in appointments
    ]
    return _build_pdf_report("Appointments Report", headers, rows)
