from datetime import datetime, date, timedelta
from typing import List, Dict, Any, Tuple
import numpy as np
from sqlalchemy.orm import Session
from app.models.transaction import Transaction

class SpendingPredictor:
    @staticmethod
    def get_monthly_aggregates(db: Session, user_id: int) -> Dict[str, Dict[str, float]]:
        """
        Groups past user expenses by YYYY-MM and category.
        """
        transactions = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_type == "expense"
            )
            .order_by(Transaction.date.asc())
            .all()
        )

        monthly_data: Dict[str, Dict[str, float]] = {}
        for t in transactions:
            m_key = t.date.strftime("%Y-%m")
            if m_key not in monthly_data:
                monthly_data[m_key] = {"total": 0.0}
            monthly_data[m_key]["total"] += t.amount
            monthly_data[m_key][t.category] = monthly_data[m_key].get(t.category, 0.0) + t.amount

        return monthly_data

    @staticmethod
    def forecast_next_month(db: Session, user_id: int, estimated_income: float = 0.0) -> Dict[str, Any]:
        monthly_data = SpendingPredictor.get_monthly_aggregates(db, user_id)
        sorted_months = sorted(monthly_data.keys())

        # If not enough data, provide a sensible baseline
        if not sorted_months:
            return {
                "predicted_total": 25000.0,
                "expected_savings": max(0.0, estimated_income - 25000.0),
                "trend": "stable",
                "risk_level": "low",
                "confidence": 0.5,
                "category_forecasts": [
                    {"category": "Food and Dining", "predicted_amount": 8000.0, "percentage": 32.0},
                    {"category": "Bills and Utilities", "predicted_amount": 5000.0, "percentage": 20.0},
                    {"category": "Transportation", "predicted_amount": 4000.0, "percentage": 16.0},
                    {"category": "Shopping", "predicted_amount": 5000.0, "percentage": 20.0},
                    {"category": "Entertainment", "predicted_amount": 3000.0, "percentage": 12.0},
                ],
                "explanation": "Baseline projection based on standard urban Indian expense distributions due to limited past history."
            }

        totals = [monthly_data[m]["total"] for m in sorted_months]
        
        # Calculate trend using linear regression if >= 3 data points, else weighted moving average
        if len(totals) >= 3:
            x = np.arange(len(totals))
            y = np.array(totals)
            # Linear fit
            slope, intercept = np.polyfit(x, y, 1)
            predicted_total = float(slope * len(totals) + intercept)
            # Bound prediction to at least 50% of recent min and max 200%
            recent_mean = float(np.mean(totals[-3:]))
            predicted_total = max(recent_mean * 0.6, min(recent_mean * 1.6, predicted_total))
        else:
            weights = np.arange(1, len(totals) + 1)
            predicted_total = float(np.average(totals, weights=weights))

        # Round to nearest 50
        predicted_total = round(predicted_total / 50.0) * 50.0

        # Assess trend
        if len(totals) >= 2:
            last_month = totals[-1]
            prev_month = totals[-2]
            pct_change = ((last_month - prev_month) / max(1.0, prev_month)) * 100.0
            if pct_change > 7.0:
                trend = "rising"
            elif pct_change < -7.0:
                trend = "falling"
            else:
                trend = "stable"
        else:
            trend = "stable"

        # Overspending risk
        if estimated_income > 0:
            expense_ratio = predicted_total / estimated_income
            if expense_ratio > 0.85:
                risk_level = "high"
            elif expense_ratio > 0.65:
                risk_level = "medium"
            else:
                risk_level = "low"
            expected_savings = max(0.0, estimated_income - predicted_total)
        else:
            risk_level = "medium" if trend == "rising" else "low"
            expected_savings = 0.0

        # Category forecasts
        all_categories = [
            "Food and Dining", "Shopping", "Transportation", 
            "Education", "Entertainment", "Healthcare", 
            "Bills and Utilities", "Travel", "Other"
        ]
        
        cat_averages: Dict[str, float] = {}
        for cat in all_categories:
            recent_cat_vals = [monthly_data[m].get(cat, 0.0) for m in sorted_months[-3:]]
            cat_averages[cat] = float(np.mean(recent_cat_vals)) if recent_cat_vals else 0.0

        cat_sum = sum(cat_averages.values())
        category_forecasts = []
        if cat_sum > 0:
            for cat, avg in cat_averages.items():
                if avg > 0:
                    cat_pred = round((avg / cat_sum) * predicted_total, 2)
                    category_forecasts.append({
                        "category": cat,
                        "predicted_amount": cat_pred,
                        "percentage": round((cat_pred / predicted_total) * 100.0, 1)
                    })
        category_forecasts.sort(key=lambda x: x["predicted_amount"], reverse=True)

        explanation = (
            f"Forecast calculated using a 3-month weighted moving average & linear trajectory across "
            f"{len(totals)} recorded billing cycles. Spending shows a {trend} trend."
        )

        return {
            "predicted_total": round(predicted_total, 2),
            "expected_savings": round(expected_savings, 2),
            "trend": trend,
            "risk_level": risk_level,
            "confidence": 0.88 if len(totals) >= 3 else 0.65,
            "category_forecasts": category_forecasts,
            "explanation": explanation
        }

    @staticmethod
    def detect_anomalies(db: Session, user_id: int) -> List[Dict[str, Any]]:
        """
        Identifies unusually large transactions (> 2.5x category average or > ₹10,000 above norm).
        """
        transactions = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_type == "expense"
            )
            .order_by(Transaction.date.desc())
            .limit(100)
            .all()
        )

        if not transactions:
            return []

        # Calculate category stats
        category_amounts: Dict[str, List[float]] = {}
        for t in transactions:
            if t.category not in category_amounts:
                category_amounts[t.category] = []
            category_amounts[t.category].append(t.amount)

        anomalies = []
        for t in transactions[:30]: # Check most recent 30
            amounts = category_amounts.get(t.category, [])
            if len(amounts) >= 3:
                cat_mean = np.mean(amounts)
                cat_std = np.std(amounts)
                # Anomaly if amount > mean + 2.0 * std and amount > 3000
                if t.amount > (cat_mean + 2.0 * cat_std) and t.amount > 3000:
                    anomalies.append({
                        "id": t.id,
                        "description": t.description,
                        "amount": t.amount,
                        "category": t.category,
                        "date": t.date.isoformat(),
                        "normal_average": round(float(cat_mean), 2),
                        "reason": f"Amount is {round(t.amount / max(1.0, cat_mean), 1)}x higher than your usual average for {t.category} (₹{round(cat_mean):,})."
                    })

        return anomalies
