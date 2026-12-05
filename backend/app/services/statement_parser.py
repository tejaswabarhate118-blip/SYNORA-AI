import io
import re
from datetime import datetime, date
from typing import List, Dict, Any, Tuple
import pandas as pd
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.ml.categorizer import categorizer

class StatementParser:
    DATE_PATTERNS = [
        r'\b\d{2}[-/]\d{2}[-/]\d{4}\b',
        r'\b\d{4}[-/]\d{2}[-/]\d{2}\b',
        r'\b\d{2}-[A-Za-z]{3}-\d{4}\b',
        r'\b\d{2}/[A-Za-z]{3}/\d{4}\b'
    ]

    @staticmethod
    def detect_column_roles(df: pd.DataFrame) -> Dict[str, str]:
        """
        Auto-detects roles: 'date', 'description', 'debit', 'credit', 'amount', 'balance'.
        """
        mapping = {}
        columns = [str(c).strip() for c in df.columns]

        for col in columns:
            col_lower = col.lower().replace("_", " ").replace(".", "")

            if any(k in col_lower for k in ["txn date", "trans date", "transaction date", "value date", "date"]):
                if "date" not in mapping:
                    mapping["date"] = col
            elif any(k in col_lower for k in ["narration", "description", "particulars", "remarks", "details", "transaction details"]):
                if "description" not in mapping:
                    mapping["description"] = col
            elif any(k in col_lower for k in ["debit", "withdrawal", "dr amount", "dr"]):
                if "debit" not in mapping:
                    mapping["debit"] = col
            elif any(k in col_lower for k in ["credit", "deposit", "cr amount", "cr"]):
                if "credit" not in mapping:
                    mapping["credit"] = col
            elif any(k in col_lower for k in ["amount", "txn amount", "trans amount"]):
                if "amount" not in mapping and "debit" not in mapping and "credit" not in mapping:
                    mapping["amount"] = col
            elif any(k in col_lower for k in ["balance", "closing balance", "avail bal"]):
                if "balance" not in mapping:
                    mapping["balance"] = col

        # Fallback if no explicit description column
        if "description" not in mapping:
            text_cols = df.select_dtypes(include=['object']).columns
            for tc in text_cols:
                if tc != mapping.get("date"):
                    mapping["description"] = tc
                    break

        return mapping

    @staticmethod
    def parse_file(file_bytes: bytes, filename: str) -> pd.DataFrame:
        filename_lower = filename.lower()
        if filename_lower.endswith(".csv"):
            try:
                df = pd.read_csv(io.BytesIO(file_bytes))
            except Exception:
                # Try reading with different encoding or skipping header lines
                df = pd.read_csv(io.BytesIO(file_bytes), encoding="latin1")
        elif filename_lower.endswith(".xlsx") or filename_lower.endswith(".xls"):
            df = pd.read_excel(io.BytesIO(file_bytes))
        else:
            raise ValueError("Unsupported file format. Please upload CSV or Excel (.xlsx, .xls) files.")

        # Drop entirely empty rows/columns
        df = df.dropna(how='all').dropna(axis=1, how='all')
        return df

    @staticmethod
    def clean_and_categorize(
        df: pd.DataFrame, 
        db: Session, 
        user_id: int
    ) -> List[Dict[str, Any]]:
        roles = StatementParser.detect_column_roles(df)
        
        date_col = roles.get("date")
        desc_col = roles.get("description")
        debit_col = roles.get("debit")
        credit_col = roles.get("credit")
        amount_col = roles.get("amount")

        if not date_col or not desc_col:
            raise ValueError("Unable to identify Date or Description columns in statement.")

        # Fetch existing user transactions for duplicate detection
        existing_txns = db.query(Transaction.date, Transaction.amount, Transaction.description).filter(
            Transaction.user_id == user_id
        ).all()
        existing_set = set()
        for e_date, e_amt, e_desc in existing_txns:
            existing_set.add((e_date.strftime("%Y-%m-%d"), round(float(e_amt), 2), e_desc.strip().lower()[:20]))

        parsed_items: List[Dict[str, Any]] = []

        for idx, row in df.iterrows():
            raw_date = row.get(date_col)
            raw_desc = str(row.get(desc_col, "")).strip()

            if pd.isna(raw_date) or not raw_desc or raw_desc.lower() in ["nan", "none", ""]:
                continue

            # Parse Date
            try:
                parsed_date = pd.to_datetime(raw_date, dayfirst=True).date()
            except Exception:
                continue

            # Determine Amount and Type
            amount = 0.0
            txn_type = "expense"

            if debit_col and credit_col:
                debit_val = pd.to_numeric(str(row.get(debit_col, "")).replace(",", "").replace("₹", "").strip(), errors='coerce')
                credit_val = pd.to_numeric(str(row.get(credit_col, "")).replace(",", "").replace("₹", "").strip(), errors='coerce')

                if pd.notna(credit_val) and credit_val > 0:
                    amount = float(credit_val)
                    txn_type = "income"
                elif pd.notna(debit_val) and debit_val > 0:
                    amount = float(debit_val)
                    txn_type = "expense"
                else:
                    continue
            elif amount_col:
                amt_val = pd.to_numeric(str(row.get(amount_col, "")).replace(",", "").replace("₹", "").strip(), errors='coerce')
                if pd.isna(amt_val) or amt_val == 0:
                    continue
                if amt_val < 0:
                    amount = abs(float(amt_val))
                    txn_type = "expense"
                else:
                    amount = float(amt_val)
                    txn_type = "income"
            else:
                continue

            amount = round(amount, 2)

            # Clean description - remove standard UPI codes and reference numbers for cleaner categorization
            cleaned_desc = re.sub(r'\b(UPI|IMPS|NEFT|RTGS|POS|ATM|REF|TXN)\b', '', raw_desc, flags=re.I)
            cleaned_desc = re.sub(r'[/\\_0-9@.-]{6,}', ' ', cleaned_desc).strip()
            if not cleaned_desc:
                cleaned_desc = raw_desc

            # Predict category
            cat, conf = categorizer.predict(raw_desc + " " + cleaned_desc)
            if txn_type == "income":
                cat = "Other"

            # Check duplicate
            date_str = parsed_date.strftime("%Y-%m-%d")
            desc_sig = raw_desc.strip().lower()[:20]
            is_dup = (date_str, amount, desc_sig) in existing_set

            parsed_items.append({
                "temp_id": f"preview_{idx}",
                "date": date_str,
                "description": raw_desc[:120],
                "cleaned_description": cleaned_desc[:120],
                "amount": amount,
                "transaction_type": txn_type,
                "category": cat,
                "confidence_score": conf,
                "is_duplicate": is_dup,
                "selected": not is_dup # default unselected if duplicate
            })

        return parsed_items
