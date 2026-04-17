from pydantic import BaseModel
from typing import List


class Task(BaseModel):
    task: str
    priority: str
    estimated_minutes: int
    reasoning: str


class ScheduleItem(BaseModel):
    task: str
    start_time: str
    end_time: str


class ScheduleResponse(BaseModel):
    schedule: List[ScheduleItem]