import io
from datetime import datetime, date, timedelta
from typing import Dict, Any, List
import pandas as pd
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from app.models.transaction import Transaction
from app.services.chatbot_service import format_inr

class ReportGenerator:
    @staticmethod
    def get_monthly_report(db: Session, user_id: int, year: int, month: int) -> Dict[str, Any]:
        first_day = date(year, month, 1)
        if month == 12:
            last_day = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)

        # Previous month for MoM comparison
        prev_month_end = first_day - timedelta(days=1)
        first_prev = date(prev_month_end.year, prev_month_end.month, 1)

        txns = db.query(Transaction).filter(
            Transaction.user_id == user_id,
            Transaction.date >= first_day,
            Transaction.date <= last_day
        ).order_by(Transaction.date.asc()).all()

        prev_txns = db.query(Transaction).filter(
            Transaction.user_id == user_id,
            Transaction.date >= first_prev,
            Transaction.date <= prev_month_end
        ).all()

        income = sum(t.amount for t in txns if t.transaction_type == "income")
        expense = sum(t.amount for t in txns if t.transaction_type == "expense")
        savings = income - expense
        savings_rate = (savings / income * 100.0) if income > 0 else 0.0

        prev_income = sum(t.amount for t in prev_txns if t.transaction_type == "income")
        prev_expense = sum(t.amount for t in prev_txns if t.transaction_type == "expense")
        
        expense_mom_diff = expense - prev_expense
        expense_mom_pct = (expense_mom_diff / max(1.0, prev_expense)) * 100.0 if prev_expense > 0 else 0.0

        # Categories
        cat_map: Dict[str, float] = {}
        for t in txns:
            if t.transaction_type == "expense":
                cat_map[t.category] = cat_map.get(t.category, 0.0) + t.amount

        category_breakdown = [
            {"category": k, "amount": v, "percentage": round((v / max(1.0, expense)) * 100.0, 1)}
            for k, v in sorted(cat_map.items(), key=lambda x: x[1], reverse=True)
        ]

        return {
            "period": first_day.strftime("%B %Y"),
            "year": year,
            "month": month,
            "income": round(income, 2),
            "expense": round(expense, 2),
            "savings": round(savings, 2),
            "savings_rate": round(savings_rate, 1),
            "prev_month_expense": round(prev_expense, 2),
            "expense_mom_pct": round(expense_mom_pct, 1),
            "transaction_count": len(txns),
            "category_breakdown": category_breakdown,
            "transactions": [
                {
                    "date": t.date.isoformat(),
                    "description": t.description,
                    "category": t.category,
                    "amount": t.amount,
                    "type": t.transaction_type
                }
                for t in txns
            ]
        }

    @staticmethod
    def get_yearly_report(db: Session, user_id: int, year: int) -> Dict[str, Any]:
        start_date = date(year, 1, 1)
        end_date = date(year, 12, 31)

        txns = db.query(Transaction).filter(
            Transaction.user_id == user_id,
            Transaction.date >= start_date,
            Transaction.date <= end_date
        ).order_by(Transaction.date.asc()).all()

        total_income = sum(t.amount for t in txns if t.transaction_type == "income")
        total_expense = sum(t.amount for t in txns if t.transaction_type == "expense")
        total_savings = total_income - total_expense

        # Monthly series
        monthly_series: Dict[int, Dict[str, float]] = {m: {"income": 0.0, "expense": 0.0} for m in range(1, 13)}
        for t in txns:
            m = t.date.month
            if t.transaction_type == "income":
                monthly_series[m]["income"] += t.amount
            else:
                monthly_series[m]["expense"] += t.amount

        month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        chart_data = [
            {
                "month": month_names[m - 1],
                "income": round(monthly_series[m]["income"], 2),
                "expense": round(monthly_series[m]["expense"], 2),
                "savings": round(monthly_series[m]["income"] - monthly_series[m]["expense"], 2)
            }
            for m in range(1, 13)
        ]

        return {
            "year": year,
            "total_income": round(total_income, 2),
            "total_expense": round(total_expense, 2),
            "total_savings": round(total_savings, 2),
            "savings_rate": round((total_savings / total_income * 100.0) if total_income > 0 else 0.0, 1),
            "chart_data": chart_data
        }

    @staticmethod
    def generate_pdf(report_data: Dict[str, Any]) -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
        elements = []
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#0F1F16')
        )
        subtitle_style = ParagraphStyle(
            'Subtitle',
            parent=styles['Normal'],
            fontSize=11,
            leading=15,
            textColor=colors.HexColor('#33B8F7')
        )
        normal_style = styles['Normal']

        elements.append(Paragraph("SYNORA AI — Financial Statement Report", title_style))
        elements.append(Paragraph(f"Period: {report_data.get('period', 'Statement')} | Currency: INR (₹)", subtitle_style))
        elements.append(Spacer(1, 16))

        # Financial Summary Table
        summary_data = [
            ["Metric", "Amount (INR)"],
            ["Total Inflow / Income", format_inr(report_data.get("income", 0))],
            ["Total Outflow / Expenses", format_inr(report_data.get("expense", 0))],
            ["Net Savings Surplus", format_inr(report_data.get("savings", 0))],
            ["Savings Rate", f"{report_data.get('savings_rate', 0)}%"],
            ["MoM Expense Change", f"{report_data.get('expense_mom_pct', 0)}%"],
        ]
        t = Table(summary_data, colWidths=[240, 260])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F1F16')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#A7F432')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#D2E3CE')),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))

        # Category Breakdown
        elements.append(Paragraph("Category Spending Breakdown", styles['Heading2']))
        cat_data = [["Category", "Total Spent", "Share (%)"]]
        for c in report_data.get("category_breakdown", []):
            cat_data.append([c["category"], format_inr(c["amount"]), f"{c['percentage']}%"])

        cat_table = Table(cat_data, colWidths=[200, 160, 140])
        cat_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#162C20')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#D2E3CE')),
        ]))
        elements.append(cat_table)
        elements.append(Spacer(1, 20))

        # Footer note
        elements.append(Paragraph("SYNORA AI — Spend Smart. Save More. Live Better. Generated securely from verified user records.", normal_style))

        doc.build(elements)
        buffer.seek(0)
        return buffer.getvalue()
