"""Pydantic models for API requests and responses"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from enum import Enum


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class Message(BaseModel):
    role: MessageRole
    content: str


class GenerateRequest(BaseModel):
    prompt: str
    history: List[Message] = []
    currentCode: Optional[str] = None


class GenerateResponse(BaseModel):
    content: str
    code: Optional[str] = None


class AppStatus(str, Enum):
    STARTING = "starting"
    RUNNING = "running"
    STOPPED = "stopped"
    ERROR = "error"


class RunAppRequest(BaseModel):
    code: str
    envVars: Dict[str, str] = {}
    name: Optional[str] = None


class AppInstance(BaseModel):
    id: str
    port: int
    status: AppStatus
    url: str
    logs: List[str] = []
    startedAt: int
    projectId: Optional[str] = None


class Template(BaseModel):
    id: str
    name: str
    description: str
    icon: str
    code: str
    category: str


class EnvValidateRequest(BaseModel):
    envVars: Dict[str, str]


class EnvValidateResponse(BaseModel):
    valid: bool
    errors: List[str] = []
