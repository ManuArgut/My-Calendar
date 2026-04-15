from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel


# ── Events ──────────────────────────────────────────────

class EventBase(BaseModel):
    title: str
    description: str = ""
    start_datetime: datetime
    end_datetime: Optional[datetime] = None
    category: str = "personal"
    color: str = "#3B82F6"
    location: str = ""
    event_type: str = "event"
    is_recurring: bool = False
    recurrence_rule: Optional[str] = None
    recurrence_end: Optional[date] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_datetime: Optional[datetime] = None
    end_datetime: Optional[datetime] = None
    category: Optional[str] = None
    color: Optional[str] = None
    location: Optional[str] = None
    event_type: Optional[str] = None
    is_recurring: Optional[bool] = None
    recurrence_rule: Optional[str] = None
    recurrence_end: Optional[date] = None


class EventResponse(EventBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Expanded occurrence for recurring events (not a DB row)
class EventOccurrence(BaseModel):
    id: int
    title: str
    description: str
    start_datetime: datetime
    end_datetime: Optional[datetime]
    category: str
    color: str
    location: str
    event_type: str
    is_recurring: bool


# ── Tasks ───────────────────────────────────────────────

class TaskBase(BaseModel):
    title: str
    description: str = ""
    due_date: Optional[date] = None
    priority: str = "medium"
    status: str = "pending"
    category: str = "personal"


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[date] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None


class TaskResponse(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ── Goals ───────────────────────────────────────────────

class MilestoneBase(BaseModel):
    title: str
    target_date: Optional[date] = None
    is_completed: bool = False


class MilestoneCreate(MilestoneBase):
    pass


class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    target_date: Optional[date] = None
    is_completed: Optional[bool] = None


class MilestoneResponse(MilestoneBase):
    id: int
    goal_id: int
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class GoalBase(BaseModel):
    title: str
    description: str = ""
    target_date: Optional[date] = None
    status: str = "active"
    category: str = "personal"


class GoalCreate(GoalBase):
    pass


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    target_date: Optional[date] = None
    progress: Optional[int] = None
    status: Optional[str] = None
    category: Optional[str] = None


class GoalResponse(GoalBase):
    id: int
    progress: int
    milestones: list[MilestoneResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
