from fastapi import APIRouter
from app.routers import (
    auth,
    transactions,
    categories,
    upload,
    budgets,
    goals,
    predictions,
    insights,
    analytics,
    subscriptions,
    notifications,
    chatbot,
    reports,
    profile,
    privacy,
    data_export,
    account_delete
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["Transactions"])
api_router.include_router(categories.router, prefix="/categories", tags=["Categories"])
api_router.include_router(upload.router, prefix="/upload", tags=["Statement Upload"])
api_router.include_router(budgets.router, prefix="/budgets", tags=["Budgets"])
api_router.include_router(goals.router, prefix="/goals", tags=["Savings Goals"])
api_router.include_router(predictions.router, prefix="/predictions", tags=["Predictions"])
api_router.include_router(insights.router, prefix="/insights", tags=["AI Insights"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
api_router.include_router(subscriptions.router, prefix="/subscriptions", tags=["Subscriptions"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Smart Notifications"])
api_router.include_router(chatbot.router, prefix="/chatbot", tags=["AI Finance Chatbot"])
api_router.include_router(reports.router, prefix="/reports", tags=["Financial Reports"])
api_router.include_router(profile.router, prefix="/profile", tags=["Profile & Settings"])
api_router.include_router(privacy.router, prefix="/privacy", tags=["Privacy & Legal"])
api_router.include_router(data_export.router, prefix="/data-export", tags=["Data Export"])
api_router.include_router(account_delete.router, prefix="/account-delete", tags=["Account Deletion"])

__all__ = [
    "api_router",
    "auth",
    "transactions",
    "categories",
    "upload",
    "budgets",
    "goals",
    "predictions",
    "insights",
    "analytics",
    "subscriptions",
    "notifications",
    "chatbot",
    "reports",
    "profile",
    "privacy",
    "data_export",
    "account_delete"
]
