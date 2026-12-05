from datetime import date
from typing import Optional
import io
import csv
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.services.report_generator import ReportGenerator

router = APIRouter()

@router.get("/monthly")
def get_monthly_report(
    year: Optional[int] = Query(None),
    month: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    y = year or today.year
    m = month or today.month
    return ReportGenerator.get_monthly_report(db, current_user.id, y, m)

@router.get("/yearly")
def get_yearly_report(
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    y = year or today.year
    return ReportGenerator.get_yearly_report(db, current_user.id, y)

@router.get("/download/pdf")
def download_pdf_report(
    year: Optional[int] = Query(None),
    month: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    y = year or today.year
    m = month or today.month

    report_data = ReportGenerator.get_monthly_report(db, current_user.id, y, m)
    pdf_bytes = ReportGenerator.generate_pdf(report_data)

    filename = f"synora_financial_report_{y}_{m:02d}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

@router.get("/download/csv")
def download_csv_report(
    year: Optional[int] = Query(None),
    month: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    y = year or today.year
    m = month or today.month

    report_data = ReportGenerator.get_monthly_report(db, current_user.id, y, m)

    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow(["SYNORA AI Financial Report", report_data.get("period", "")])
    writer.writerow([])
    writer.writerow(["Metric", "Amount (INR)"])
    writer.writerow(["Total Income", report_data.get("income", 0)])
    writer.writerow(["Total Expenses", report_data.get("expense", 0)])
    writer.writerow(["Net Savings", report_data.get("savings", 0)])
    writer.writerow(["Savings Rate (%)", report_data.get("savings_rate", 0)])
    writer.writerow(["MoM Expense Change (%)", report_data.get("expense_mom_pct", 0)])
    writer.writerow([])
    writer.writerow(["Category", "Amount (INR)", "Share (%)"])
    for c in report_data.get("category_breakdown", []):
        writer.writerow([c["category"], c["amount"], c["percentage"]])

    filename = f"synora_financial_report_{y}_{m:02d}.csv"
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
