"""Template endpoints"""

from fastapi import APIRouter, HTTPException
from typing import List

from ..models import Template
from ..services.templates import template_service

router = APIRouter()


@router.get("", response_model=List[Template])
async def list_templates():
    """List all available templates"""
    return template_service.get_all()


@router.get("/{template_id}", response_model=Template)
async def get_template(template_id: str):
    """Get a specific template"""
    template = template_service.get(template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template
