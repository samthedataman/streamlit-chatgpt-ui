"""Environment variable endpoints"""

from fastapi import APIRouter
from typing import Dict

from ..models import EnvValidateRequest, EnvValidateResponse

router = APIRouter()


@router.post("/validate", response_model=EnvValidateResponse)
async def validate_env_vars(request: EnvValidateRequest):
    """Validate environment variables"""
    errors = []

    # Check for required OpenAI key
    if not request.envVars.get("OPENAI_API_KEY"):
        errors.append("OPENAI_API_KEY is required for code generation")

    # Validate API key format
    openai_key = request.envVars.get("OPENAI_API_KEY", "")
    if openai_key and not openai_key.startswith("sk-"):
        errors.append("OPENAI_API_KEY should start with 'sk-'")

    return EnvValidateResponse(
        valid=len(errors) == 0,
        errors=errors,
    )


@router.post("")
async def save_env_vars(envVars: Dict[str, str]):
    """Save environment variables (session only)"""
    # In a production app, you'd want to securely store these
    # For now, they're just validated and returned
    return {"status": "saved", "count": len(envVars)}
