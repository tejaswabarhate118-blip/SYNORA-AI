import time
from collections import defaultdict
from typing import Dict, List, Tuple
from fastapi import Request, Response, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.config import settings

class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Sliding-window IP rate limiter enforcing security limits on sensitive routes.
    """
    def __init__(self, app):
        super().__init__(app)
        # Store timestamp lists per IP: endpoint_category -> ip -> [timestamps]
        self.request_history: Dict[str, Dict[str, List[float]]] = defaultdict(lambda: defaultdict(list))
        
        # Endpoint category limits (requests per 60 seconds)
        self.limits = {
            "auth": 20,       # login, register
            "upload": 15,     # statement uploads
            "chatbot": 30,    # ai chatbot prompts
            "reports": 25,    # pdf/csv downloads
            "default": 120    # general api routes
        }

    def _get_category(self, path: str) -> str:
        p = path.lower()
        if "/auth/login" in p or "/auth/register" in p:
            return "auth"
        if "/upload" in p:
            return "upload"
        if "/chatbot" in p:
            return "chatbot"
        if "/reports" in p:
            return "reports"
        return "default"

    async def dispatch(self, request: Request, call_next):
        if not settings.RATE_LIMIT_ENABLED:
            return await call_next(request)

        # Skip rate limit for docs, health, openapi in dev
        if request.url.path in ["/docs", "/redoc", "/health", "/api/v1/openapi.json", "/"]:
            return await call_next(request)

        client_ip = request.client.host if request.client else "127.0.0.1"
        category = self._get_category(request.url.path)
        limit = self.limits[category]
        now = time.time()
        window_start = now - 60.0

        # Clean old timestamps
        history = self.request_history[category][client_ip]
        self.request_history[category][client_ip] = [t for t in history if t > window_start]

        if len(self.request_history[category][client_ip]) >= limit:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "detail": f"Rate limit exceeded for {category} actions. Please wait before retrying.",
                    "retry_after_seconds": 60
                },
                headers={"Retry-After": "60"}
            )

        self.request_history[category][client_ip].append(now)
        response = await call_next(request)
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    Applies comprehensive security headers to prevent XSS, clickjacking,
    MIME-sniffing, and enforce HTTPS in production.
    """
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        
        # Security headers
        headers = response.headers
        headers["X-Content-Type-Options"] = "nosniff"
        headers["X-Frame-Options"] = "DENY"
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
        
        # Content Security Policy (strict API & web app defense)
        headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "font-src 'self' data: https:; "
            "connect-src 'self' https:; "
            "frame-ancestors 'none';"
        )
        
        # HSTS in production or HTTPS mode
        if settings.ENVIRONMENT == "production":
            headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"

        return response
