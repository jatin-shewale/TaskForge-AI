from __future__ import annotations

from datetime import date
from typing import List, Optional

from pydantic import BaseModel, Field


class AuthRequest(BaseModel):
    email: str
    password: str = Field(min_length=8)


class AuthResponse(BaseModel):
    token: str
    user: dict


class PlanRequest(BaseModel):
    input: str = ''
    energy_level: str = 'medium'
    weekly_goals: str = ''
    user_id: Optional[int] = None


class Task(BaseModel):
    id: Optional[str] = None
    task: str
    priority: str
    estimated_time: int
    completed: bool = False
    date: Optional[date] = None
    time: Optional[str] = None
    block: Optional[str] = None


class ScheduleItem(BaseModel):
    id: Optional[str] = None
    task: str
    priority: str
    estimated_time: int
    completed: bool = False
    time: str
    block: str


class Streak(BaseModel):
    user_id: int
    current_streak: int
    longest_streak: int
    last_active_date: Optional[date] = None
    xp: int = 0
    level: int = 1


class ReflectionRequest(BaseModel):
    tasks: List[dict] = []
    weekly_goals: str = ''
    user_id: Optional[int] = None


class ReflectionResponse(BaseModel):
    summary: str
    suggestions: List[str]


class PlanResponse(BaseModel):
    summary: str
    burnout_warning: bool
    suggestions: List[str]
    tasks: List[ScheduleItem]
    schedule: List[ScheduleItem]
    reflection: ReflectionResponse
