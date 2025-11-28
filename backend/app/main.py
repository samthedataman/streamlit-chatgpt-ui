"""Main FastAPI application"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .routes import generate, apps, templates, env
from .services.app_manager import app_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Startup
    yield
    # Shutdown - cleanup running apps
    await app_manager.cleanup_all()


app = FastAPI(
    title="Streamlit Chat Builder API",
    description="Backend API for AI-powered Streamlit app generation",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(generate.router, prefix="/api", tags=["Generate"])
app.include_router(apps.router, prefix="/api/apps", tags=["Apps"])
app.include_router(templates.router, prefix="/api/templates", tags=["Templates"])
app.include_router(env.router, prefix="/api/env", tags=["Environment"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "version": "1.0.0"}


@app.get("/api")
async def api_info():
    """API information"""
    return {
        "name": "Streamlit Chat Builder API",
        "version": "1.0.0",
        "endpoints": {
            "generate": "/api/generate",
            "apps": "/api/apps",
            "templates": "/api/templates",
            "env": "/api/env",
        },
    }
