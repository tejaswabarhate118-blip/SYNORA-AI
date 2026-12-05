from datetime import datetime, date, timedelta
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.models.subscription import Subscription

RECURRING_KEYWORDS = [
    ("netflix", "Netflix", "Entertainment", 649.0),
    ("spotify", "Spotify Premium", "Entertainment", 119.0),
    ("prime", "Amazon Prime", "Entertainment", 299.0),
    ("hotstar", "Disney+ Hotstar", "Entertainment", 299.0),
    ("youtube", "YouTube Premium", "Entertainment", 149.0),
    ("apple", "Apple One / Music", "Entertainment", 195.0),
    ("cult.fit", "Cult.fit Pass", "Healthcare", 1750.0),
    ("airtel", "Airtel Xstream Fiber", "Bills and Utilities", 999.0),
    ("jio", "JioFiber Broadband", "Bills and Utilities", 824.0),
    ("coursera", "Coursera Plus", "Education", 3500.0),
    ("chatgpt", "ChatGPT Plus", "Education", 1999.0),
    ("gym", "Gym Membership", "Healthcare", 2000.0),
    ("rent", "Apartment House Rent", "Bills and Utilities", 22000.0),
    ("maintenance", "Society Maintenance", "Bills and Utilities", 3500.0),
]

class SubscriptionDetector:
    @staticmethod
    def detect_and_sync(db: Session, user_id: int) -> List[Dict[str, Any]]:
        # Fetch last 90 days expenses
        since_date = date.today() - timedelta(days=90)
        transactions = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_type == "expense",
                Transaction.date >= since_date
            )
            .order_by(Transaction.date.desc())
            .all()
        )

        existing_subs = db.query(Subscription).filter(Subscription.user_id == user_id).all()
        existing_names = {s.name.lower(): s for s in existing_subs}

        # Check keyword matches or repeated transactions
        detected_groups: Dict[str, Dict[str, Any]] = {}

        for t in transactions:
            desc_lower = t.description.lower()
            matched_key = None
            matched_name = None
            matched_cat = None

            for kw, name, cat, default_amt in RECURRING_KEYWORDS:
                if kw in desc_lower:
                    matched_key = kw
                    matched_name = name
                    matched_cat = cat
                    break

            if matched_key:
                if matched_key not in detected_groups:
                    detected_groups[matched_key] = {
                        "name": matched_name,
                        "category": matched_cat,
                        "amount": t.amount,
                        "dates": [t.date],
                        "merchant": t.merchant or matched_name,
                        "latest_date": t.date
                    }
                else:
                    detected_groups[matched_key]["dates"].append(t.date)
                    if t.date > detected_groups[matched_key]["latest_date"]:
                        detected_groups[matched_key]["latest_date"] = t.date
                        detected_groups[matched_key]["amount"] = t.amount

        # Sync detected into DB if not present
        for key, info in detected_groups.items():
            if info["name"].lower() not in existing_names:
                # Calculate next due date (approx 30 days from latest)
                next_due = info["latest_date"] + timedelta(days=30)
                if next_due < date.today():
                    next_due = date.today() + timedelta(days=7)

                new_sub = Subscription(
                    user_id=user_id,
                    name=info["name"],
                    amount=info["amount"],
                    billing_cycle="monthly",
                    next_due_date=next_due,
                    category=info["category"],
                    is_active=True,
                    detected_automatically=True,
                    merchant=info["merchant"]
                )
                db.add(new_sub)
                db.commit()

        # Refresh all active subs
        all_subs = db.query(Subscription).filter(Subscription.user_id == user_id).all()
        results = []
        monthly_total = 0.0

        for s in all_subs:
            monthly_equiv = s.amount if s.billing_cycle == "monthly" else (s.amount / 12.0 if s.billing_cycle == "yearly" else s.amount / 3.0)
            if s.is_active:
                monthly_total += monthly_equiv

            days_until_due = (s.next_due_date - date.today()).days
            results.append({
                "id": s.id,
                "name": s.name,
                "amount": s.amount,
                "billing_cycle": s.billing_cycle,
                "next_due_date": s.next_due_date.isoformat(),
                "category": s.category,
                "is_active": s.is_active,
                "detected_automatically": s.detected_automatically,
                "days_until_due": days_until_due,
                "monthly_cost": round(monthly_equiv, 2)
            })

        # Identify duplicate / overlapping subscriptions
        music_subs = [r for r in results if any(k in r["name"].lower() for k in ["spotify", "apple music", "youtube music", "amazon music"]) and r["is_active"]]
        ott_subs = [r for r in results if any(k in r["name"].lower() for k in ["netflix", "prime", "hotstar", "sonyliv", "zee5"]) and r["is_active"]]
        
        duplicates = []
        if len(music_subs) > 1:
            names = ", ".join([m["name"] for m in music_subs])
            duplicates.append(f"Overlapping Music Services: You are currently subscribed to {names}. Consider consolidating to save up to ₹{round(sum(m['amount'] for m in music_subs[1:])):,}/mo.")
        if len(ott_subs) >= 3:
            names = ", ".join([o["name"] for o in ott_subs])
            duplicates.append(f"Multiple OTT Subscriptions: You have {len(ott_subs)} active video streaming subscriptions ({names}).")

        return {
            "subscriptions": results,
            "monthly_total": round(monthly_total, 2),
            "yearly_projection": round(monthly_total * 12.0, 2),
            "duplicate_warnings": duplicates
        }
