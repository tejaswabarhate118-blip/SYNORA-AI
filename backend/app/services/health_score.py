from datetime import datetime, date, timedelta
from typing import Dict, Any, List
import numpy as np
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.goal import SavingsGoal
from app.models.subscription import Subscription

class HealthScoreService:
    @staticmethod
    def calculate(db: Session, user_id: int) -> Dict[str, Any]:
        today = date.today()
        current_month_str = today.strftime("%Y-%m")
        first_day_current_month = date(today.year, today.month, 1)

        # 1. Income & Expenses for current month
        current_txns = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.date >= first_day_current_month
            )
            .all()
        )

        month_income = sum(t.amount for t in current_txns if t.transaction_type == "income")
        month_expense = sum(t.amount for t in current_txns if t.transaction_type == "expense")

        # Fallback if brand new month with few transactions: look at last 60 days
        if month_income == 0 and month_expense == 0:
            sixty_days_ago = today - timedelta(days=60)
            past_txns = (
                db.query(Transaction)
                .filter(
                    Transaction.user_id == user_id,
                    Transaction.date >= sixty_days_ago
                )
                .all()
            )
            month_income = sum(t.amount for t in past_txns if t.transaction_type == "income") / 2.0
            month_expense = sum(t.amount for t in past_txns if t.transaction_type == "expense") / 2.0

        # Component 1: Savings Rate (Max 25 pts)
        savings_rate = 0.0
        savings_score = 12.0 # default decent
        if month_income > 0:
            saved = max(0.0, month_income - month_expense)
            savings_rate = (saved / month_income) * 100.0
            if savings_rate >= 30.0:
                savings_score = 25.0
            elif savings_rate >= 20.0:
                savings_score = 20.0
            elif savings_rate >= 10.0:
                savings_score = 15.0
            elif savings_rate > 0.0:
                savings_score = 8.0
            else:
                savings_score = 3.0

        # Component 2: Budget Adherence (Max 25 pts)
        budgets = db.query(Budget).filter(Budget.user_id == user_id).all()
        budget_score = 20.0
        budget_details = "On track"
        if budgets:
            total_budget = sum(b.monthly_limit for b in budgets)
            if total_budget > 0:
                utilization = (month_expense / total_budget) * 100.0
                if utilization <= 80.0:
                    budget_score = 25.0
                    budget_details = f"Under budget ({utilization:.1f}% utilized)"
                elif utilization <= 100.0:
                    budget_score = 20.0
                    budget_details = f"Optimal ({utilization:.1f}% utilized)"
                elif utilization <= 115.0:
                    budget_score = 12.0
                    budget_details = f"Slightly over budget ({utilization:.1f}% utilized)"
                else:
                    budget_score = 5.0
                    budget_details = f"Significantly exceeded budget ({utilization:.1f}% utilized)"
        else:
            budget_score = 15.0 # No budgets set yet
            budget_details = "No budgets configured yet"

        # Component 3: Expense Consistency (Max 15 pts)
        # Check standard deviation of expenses
        all_expenses = [t.amount for t in current_txns if t.transaction_type == "expense"]
        if len(all_expenses) >= 5:
            cv = np.std(all_expenses) / (np.mean(all_expenses) + 1e-5)
            if cv < 1.0:
                consistency_score = 15.0
            elif cv < 2.0:
                consistency_score = 11.0
            else:
                consistency_score = 7.0
        else:
            consistency_score = 12.0

        # Component 4: Goal Progress (Max 15 pts)
        goals = db.query(SavingsGoal).filter(SavingsGoal.user_id == user_id).all()
        if goals:
            avg_goal_pct = np.mean([min(100.0, (g.current_amount / max(1.0, g.target_amount)) * 100.0) for g in goals])
            goal_score = round(min(15.0, (avg_goal_pct / 100.0) * 15.0), 1)
        else:
            goal_score = 8.0

        # Component 5: Subscription Burden (Max 10 pts)
        subscriptions = db.query(Subscription).filter(
            Subscription.user_id == user_id, 
            Subscription.is_active == True
        ).all()
        sub_cost = sum(s.amount for s in subscriptions)
        if month_income > 0:
            sub_ratio = (sub_cost / month_income) * 100.0
            if sub_ratio <= 5.0:
                sub_score = 10.0
            elif sub_ratio <= 10.0:
                sub_score = 7.0
            else:
                sub_score = 4.0
        else:
            sub_score = 8.0 if sub_cost < 3000 else 5.0

        # Component 6: Emergency Fund & Safety Cushion (Max 10 pts)
        # Check if user has an emergency goal or savings > 2x monthly expenses
        emergency_score = 8.0
        has_emergency_goal = any("emergency" in g.title.lower() for g in goals)
        if has_emergency_goal:
            emergency_score = 10.0
        elif month_income > month_expense * 1.5:
            emergency_score = 9.0

        total_score = round(savings_score + budget_score + consistency_score + goal_score + sub_score + emergency_score)
        total_score = max(10, min(100, total_score))

        # Status category
        if total_score >= 80:
            grade = "Excellent"
            status_color = "#A7F432"
        elif total_score >= 65:
            grade = "Good"
            status_color = "#33B8F7"
        elif total_score >= 50:
            grade = "Moderate"
            status_color = "#FACC15"
        else:
            grade = "Needs Attention"
            status_color = "#F87171"

        # Actionable recommendations
        recommendations = []
        if savings_rate < 20.0:
            recommendations.append("Increase your monthly savings allocation towards at least 20% of your net income.")
        if budget_score < 18.0:
            recommendations.append("Review discretionary spending in Food and Dining & Shopping to bring utilization under 85%.")
        if not goals:
            recommendations.append("Create a dedicated Emergency Fund goal covering 3 months of essential expenses.")
        if sub_cost > 3000:
            recommendations.append(f"Recurring subscriptions are currently ₹{round(sub_cost):,}/mo. Audit unused streaming or gym memberships.")
        if len(recommendations) < 3:
            recommendations.append("Automate your savings deposit on the 1st of every month via recurring deposit or liquid fund.")

        return {
            "score": total_score,
            "grade": grade,
            "status_color": status_color,
            "monthly_savings_rate": round(savings_rate, 1),
            "breakdown": [
                {"name": "Savings Rate", "score": round(savings_score, 1), "max_score": 25, "status": "Strong" if savings_score >= 18 else "Average"},
                {"name": "Budget Adherence", "score": round(budget_score, 1), "max_score": 25, "status": budget_details},
                {"name": "Expense Consistency", "score": round(consistency_score, 1), "max_score": 15, "status": "Stable" if consistency_score >= 12 else "Volatile"},
                {"name": "Goal Progress", "score": round(goal_score, 1), "max_score": 15, "status": f"{len(goals)} active goals"},
                {"name": "Subscription Burden", "score": round(sub_score, 1), "max_score": 10, "status": f"₹{round(sub_cost):,}/mo"},
                {"name": "Emergency Cushion", "score": round(emergency_score, 1), "max_score": 10, "status": "Protected" if emergency_score >= 8 else "At Risk"},
            ],
            "recommendations": recommendations
        }
