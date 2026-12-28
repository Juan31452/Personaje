from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PoseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = None
    category: str | None = Field(default=None, max_length=50)
    character_id: UUID | None = None
    parameters: dict[str, Any] = Field(default_factory=dict)
    hands: dict[str, Any] = Field(default_factory=dict)
    expression: dict[str, Any] = Field(default_factory=dict)


class PoseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    category: str | None = Field(default=None, max_length=50)
    character_id: UUID | None = None
    parameters: dict[str, Any] | None = None
    hands: dict[str, Any] | None = None
    expression: dict[str, Any] | None = None
    is_active: bool | None = None


class PoseResponse(BaseModel):
    id: UUID
    character_id: UUID | None
    name: str
    description: str | None
    category: str | None
    parameters: dict[str, Any]
    hands: dict[str, Any]
    expression: dict[str, Any]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
