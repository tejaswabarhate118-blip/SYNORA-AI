from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.middleware import RateLimitMiddleware, SecurityHeadersMiddleware
from app.db.session import engine, Base
import app.models  # Ensure all models are registered with Base
from app.routers import api_router

# Auto-create tables if they don't exist
Base.metadata.create_all(bind=engine)

# In production, disable interactive OpenAPI documentation and disable debug mode
is_prod = settings.ENVIRONMENT == "production"

app = FastAPI(
    title="SYNORA AI API",
    description="AI-Powered Personal Finance Manager for Indian Users. Spend Smart. Save More. Live Better.",
    version=settings.VERSION,
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
    openapi_url=None if is_prod else f"{settings.API_V1_STR}/openapi.json",
    debug=settings.DEBUG and not is_prod
)

# 1. Security Headers Middleware
app.add_middleware(SecurityHeadersMiddleware)

# 2. Rate Limiting Middleware
app.add_middleware(RateLimitMiddleware)

# 3. Trusted Host Middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS
)

# 4. CORS Configuration - locked down to exact approved origins only (No wildcard credentials)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
)

# Mount API v1 router from app.routers
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", tags=["System"])
def root():
    return {
        "app": "SYNORA AI",
        "tagline": "Spend Smart. Save More. Live Better.",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "docs": None if is_prod else "/docs",
        "api_v1": settings.API_V1_STR
    }

@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "app": "SYNORA AI",
        "environment": settings.ENVIRONMENT,
        "database": "connected"
    }
