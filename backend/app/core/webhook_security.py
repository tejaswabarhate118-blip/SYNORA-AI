import hmac
import hashlib
from typing import Optional
from fastapi import HTTPException, Header, status
from app.core.config import settings

def verify_webhook_signature(payload_bytes: bytes, signature_header: Optional[str], secret: Optional[str] = None) -> bool:
    """
    Verifies HMAC SHA-256 webhook signatures to prevent payload tampering.
    """
    if not signature_header:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing webhook signature header."
        )

    signing_secret = secret or settings.SECRET_KEY
    expected_signature = hmac.new(
        signing_secret.encode('utf-8'),
        payload_bytes,
        hashlib.sha256
    ).hexdigest()

    # Constant-time comparison to prevent timing attacks
    if not hmac.compare_digest(expected_signature, signature_header):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid webhook signature."
        )

    return True
