from datetime import datetime, date
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.subscription import ImportConfirmRequest
from app.services.statement_parser import StatementParser
from app.api.deps import get_current_user

router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB limit

ALLOWED_MIME_TYPES = {
    "text/csv",
    "text/plain",
    "application/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/octet-stream"
}

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}

@router.post("/parse")
async def parse_statement(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided.")

    filename_lower = file.filename.lower()
    has_valid_ext = any(filename_lower.endswith(ext) for ext in ALLOWED_EXTENSIONS)
    if not has_valid_ext:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file extension. Only .csv, .xlsx, and .xls bank statements are accepted."
        )

    # Validate MIME type
    if file.content_type and file.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file MIME type '{file.content_type}'. Please upload a valid CSV or Excel statement."
        )

    # Read and validate content size
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File size exceeds the 10 MB security limit.")

    # Content verification: reject executable binary signatures
    if content.startswith(b"\x7fELF") or content.startswith(b"MZ"):
        raise HTTPException(status_code=400, detail="Invalid statement file content: executable binaries are prohibited.")

    try:
        # In-memory parsing only - file is never exposed to public storage
        df = StatementParser.parse_file(content, file.filename)
        preview_items = StatementParser.clean_and_categorize(df, db, current_user.id)
        
        duplicates_count = sum(1 for item in preview_items if item["is_duplicate"])
        
        return {
            "filename": file.filename,
            "total_extracted": len(preview_items),
            "duplicates_detected": duplicates_count,
            "ready_for_import": len(preview_items) - duplicates_count,
            "preview": preview_items
        }
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Bank statement parsing failed: {str(e)}"
        )

@router.post("/confirm", status_code=status.HTTP_201_CREATED)
def confirm_import(
    payload: ImportConfirmRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not payload.transactions:
        raise HTTPException(status_code=400, detail="No transactions provided for import.")

    created_txns = []
    for item in payload.transactions:
        try:
            d = datetime.strptime(item.date, "%Y-%m-%d").date()
        except Exception:
            d = date.today()

        txn = Transaction(
            user_id=current_user.id,
            amount=item.amount,
            transaction_type=item.transaction_type,
            category=item.category,
            description=item.description,
            date=d,
            notes=item.notes or "Imported from Bank Statement",
            payment_mode=item.payment_mode or "Bank Import",
            confidence_score=0.95
        )
        created_txns.append(txn)

    db.add_all(created_txns)
    db.commit()

    return {
        "status": "success",
        "imported_count": len(created_txns),
        "message": f"Successfully imported {len(created_txns)} transactions into your SYNORA AI account."
    }
