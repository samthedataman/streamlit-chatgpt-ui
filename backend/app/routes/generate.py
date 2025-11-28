"""Code generation endpoints"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from typing import AsyncGenerator
import json

from ..models import GenerateRequest, GenerateResponse
from ..services.ai_service import ai_service

router = APIRouter()


@router.post("/generate", response_model=GenerateResponse)
async def generate_code(request: GenerateRequest):
    """Generate Streamlit code from a prompt"""
    try:
        result = await ai_service.generate(
            prompt=request.prompt,
            history=request.history,
            current_code=request.currentCode,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate/stream")
async def generate_code_stream(request: GenerateRequest):
    """Stream generated code"""

    async def stream_response() -> AsyncGenerator[bytes, None]:
        try:
            async for chunk in ai_service.generate_stream(
                prompt=request.prompt,
                history=request.history,
                current_code=request.currentCode,
            ):
                yield chunk.encode("utf-8")
        except Exception as e:
            yield f"Error: {str(e)}".encode("utf-8")

    return StreamingResponse(
        stream_response(),
        media_type="text/plain",
    )
