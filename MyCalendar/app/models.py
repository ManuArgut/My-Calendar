from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    start_datetime = Column(DateTime, nullable=False)
    end_datetime = Column(DateTime, nullable=True)
    category = Column(String(50), default="personal")
    color = Column(String(7), default="#3B82F6")
    location = Column(String(200), default="")
    event_type = Column(String(20), default="event")  # "event" or "routine"
    is_recurring = Column(Boolean, default=False)
    recurrence_rule = Column(String(20), nullable=True)  # daily, weekly, monthly, weekdays
    recurrence_end = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    due_date = Column(Date, nullable=True)
    priority = Column(String(10), default="medium")  # low, medium, high
    status = Column(String(20), default="pending")  # pending, in_progress, done
    category = Column(String(50), default="personal")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    target_date = Column(Date, nullable=True)
    progress = Column(Integer, default=0)  # 0-100
    status = Column(String(20), default="active")  # active, completed, paused
    category = Column(String(50), default="personal")
    milestones = relationship("Milestone", back_populates="goal", cascade="all, delete-orphan")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Milestone(Base):
    __tablename__ = "milestones"

    id = Column(Integer, primary_key=True, index=True)
    goal_id = Column(Integer, ForeignKey("goals.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    target_date = Column(Date, nullable=True)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    goal = relationship("Goal", back_populates="milestones")
