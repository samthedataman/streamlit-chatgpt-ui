"""App management endpoints"""

from fastapi import APIRouter, HTTPException
from typing import List

from ..models import RunAppRequest, AppInstance
from ..services.app_manager import app_manager

router = APIRouter()


@router.get("", response_model=List[AppInstance])
async def list_apps():
    """List all running apps"""
    return app_manager.list_apps()


@router.post("/run", response_model=AppInstance)
async def run_app(request: RunAppRequest):
    """Run a Streamlit app"""
    try:
        instance = await app_manager.run_app(
            code=request.code,
            env_vars=request.envVars,
            name=request.name,
        )
        return instance
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{instance_id}", response_model=AppInstance)
async def get_app(instance_id: str):
    """Get app status"""
    app = app_manager.get_app(instance_id)
    if not app:
        raise HTTPException(status_code=404, detail="App not found")
    return app


@router.post("/{instance_id}/stop")
async def stop_app(instance_id: str):
    """Stop a running app"""
    success = await app_manager.stop_app(instance_id)
    if not success:
        raise HTTPException(status_code=404, detail="App not found")
    return {"status": "stopped"}


@router.get("/{instance_id}/logs", response_model=List[str])
async def get_app_logs(instance_id: str):
    """Get app logs"""
    logs = app_manager.get_logs(instance_id)
    if logs is None:
        raise HTTPException(status_code=404, detail="App not found")
    return logs
