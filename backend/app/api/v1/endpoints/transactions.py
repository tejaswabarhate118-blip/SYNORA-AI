import io
import csv
from datetime import date, datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.transaction import (
    TransactionCreate, 
    TransactionUpdate, 
    TransactionResponse, 
    TransactionListResponse
)
from app.api.deps import get_current_user
from app.ml.categorizer import categorizer

router = APIRouter()

@router.get("", response_model=TransactionListResponse)
def list_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    search: Optional[str] = None,
    category: Optional[str] = None,
    transaction_type: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    sort_by: str = Query("date", pattern="^(date|amount|category)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Transaction.description.ilike(search_filter)) |
            (Transaction.category.ilike(search_filter)) |
            (Transaction.notes.ilike(search_filter))
        )
    if category and category.lower() != "all":
        query = query.filter(Transaction.category == category)
    if transaction_type and transaction_type.lower() != "all":
        query = query.filter(Transaction.transaction_type == transaction_type)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)

    total_count = query.count()

    # Sort
    col = getattr(Transaction, sort_by)
    if sort_order == "desc":
        query = query.order_by(desc(col))
    else:
        query = query.order_by(asc(col))

    # Pagination
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    total_pages = max(1, (total_count + page_size - 1) // page_size)

    return TransactionListResponse(
        items=items,
        total_count=total_count,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.get("/summary")
def get_transaction_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    month_year: Optional[str] = None # e.g. "2026-11"
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    today = date.today()
    if month_year:
        parts = month_year.split("-")
        yr, mo = int(parts[0]), int(parts[1])
        start_d = date(yr, mo, 1)
        if mo == 12:
            end_d = date(yr + 1, 1, 1)
        else:
            end_d = date(yr, mo + 1, 1)
        query = query.filter(Transaction.date >= start_d, Transaction.date < end_d)
    else:
        start_d = date(today.year, today.month, 1)
        query = query.filter(Transaction.date >= start_d)

    txns = query.all()
    total_income = sum(t.amount for t in txns if t.transaction_type == "income")
    total_expense = sum(t.amount for t in txns if t.transaction_type == "expense")
    total_savings = total_income - total_expense

    # Lifetime balance
    all_user_txns = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    lifetime_income = sum(t.amount for t in all_user_txns if t.transaction_type == "income")
    lifetime_expense = sum(t.amount for t in all_user_txns if t.transaction_type == "expense")
    total_balance = lifetime_income - lifetime_expense

    # Daily safe to spend for rest of the current month
    days_in_month = 30
    remaining_days = max(1, days_in_month - today.day)
    # Estimate safe daily amount from unspent income
    safe_to_spend = max(0.0, total_savings) / remaining_days

    return {
        "total_balance": round(total_balance, 2),
        "monthly_income": round(total_income, 2),
        "monthly_expenses": round(total_expense, 2),
        "total_savings": round(total_savings, 2),
        "daily_safe_to_spend": round(safe_to_spend, 2),
        "transaction_count": len(txns)
    }

@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(
    txn_in: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Auto predict category if "Other" or not specified
    cat = txn_in.category
    conf = txn_in.confidence_score
    if not cat or cat == "Other":
        pred_cat, pred_conf = categorizer.predict(txn_in.description)
        cat = pred_cat
        conf = pred_conf

    new_txn = Transaction(
        user_id=current_user.id,
        amount=txn_in.amount,
        transaction_type=txn_in.transaction_type,
        category=cat,
        description=txn_in.description,
        date=txn_in.date,
        notes=txn_in.notes,
        merchant=txn_in.merchant,
        payment_mode=txn_in.payment_mode or "UPI",
        is_recurring=txn_in.is_recurring or False,
        confidence_score=conf
    )
    db.add(new_txn)
    db.commit()
    db.refresh(new_txn)
    return new_txn

@router.get("/{id}", response_model=TransactionResponse)
def get_transaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txn = db.query(Transaction).filter(Transaction.id == id, Transaction.user_id == current_user.id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn

@router.put("/{id}", response_model=TransactionResponse)
def update_transaction(
    id: int,
    txn_in: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txn = db.query(Transaction).filter(Transaction.id == id, Transaction.user_id == current_user.id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    update_data = txn_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(txn, field, val)

    db.commit()
    db.refresh(txn)
    return txn

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txn = db.query(Transaction).filter(Transaction.id == id, Transaction.user_id == current_user.id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(txn)
    db.commit()
    return None

@router.get("/export/csv")
def export_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    category: Optional[str] = None,
    transaction_type: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    if category and category.lower() != "all":
        query = query.filter(Transaction.category == category)
    if transaction_type and transaction_type.lower() != "all":
        query = query.filter(Transaction.transaction_type == transaction_type)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)

    txns = query.order_by(Transaction.date.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Description", "Type", "Category", "Amount (INR)", "Payment Mode", "Merchant", "Notes"])

    for t in txns:
        writer.writerow([
            t.date.isoformat(),
            t.description,
            t.transaction_type.capitalize(),
            t.category,
            f"{t.amount:.2f}",
            t.payment_mode or "",
            t.merchant or "",
            t.notes or ""
        ])

    csv_data = output.getvalue()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=synora_transactions_{date.today().isoformat()}.csv"}
    )
