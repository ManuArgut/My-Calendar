from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Goal, Milestone
from app.schemas import (
    GoalCreate, GoalUpdate, GoalResponse,
    MilestoneCreate, MilestoneUpdate, MilestoneResponse,
)

router = APIRouter(prefix="/api/goals", tags=["goals"])


def recalculate_progress(goal: Goal):
    """Auto-calculate progress from milestone completion."""
    if not goal.milestones:
        return
    total = len(goal.milestones)
    completed = sum(1 for m in goal.milestones if m.is_completed)
    goal.progress = int((completed / total) * 100)
    if goal.progress == 100 and goal.status == "active":
        goal.status = "completed"


@router.get("", response_model=list[GoalResponse])
def list_goals(
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Goal)
    if status:
        query = query.filter(Goal.status == status)
    if category:
        query = query.filter(Goal.category == category)
    return query.order_by(Goal.target_date.asc().nullslast()).all()


@router.get("/{goal_id}", response_model=GoalResponse)
def get_goal(goal_id: int, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal


@router.post("", response_model=GoalResponse, status_code=201)
def create_goal(data: GoalCreate, db: Session = Depends(get_db)):
    goal = Goal(**data.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, data: GoalUpdate, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(goal, field, value)
    goal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/{goal_id}", status_code=204)
def delete_goal(goal_id: int, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()


# ── Milestones ──────────────────────────────────────────

@router.post("/{goal_id}/milestones", response_model=MilestoneResponse, status_code=201)
def create_milestone(goal_id: int, data: MilestoneCreate, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    milestone = Milestone(goal_id=goal_id, **data.model_dump())
    db.add(milestone)
    db.flush()
    recalculate_progress(goal)
    goal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(milestone)
    return milestone


@router.put("/{goal_id}/milestones/{milestone_id}", response_model=MilestoneResponse)
def update_milestone(goal_id: int, milestone_id: int, data: MilestoneUpdate, db: Session = Depends(get_db)):
    milestone = db.query(Milestone).filter(
        Milestone.id == milestone_id, Milestone.goal_id == goal_id
    ).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        if field == "is_completed" and value and not milestone.is_completed:
            milestone.completed_at = datetime.utcnow()
        elif field == "is_completed" and not value:
            milestone.completed_at = None
        setattr(milestone, field, value)

    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    recalculate_progress(goal)
    goal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(milestone)
    return milestone


@router.delete("/{goal_id}/milestones/{milestone_id}", status_code=204)
def delete_milestone(goal_id: int, milestone_id: int, db: Session = Depends(get_db)):
    milestone = db.query(Milestone).filter(
        Milestone.id == milestone_id, Milestone.goal_id == goal_id
    ).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    db.delete(milestone)
    db.flush()
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    recalculate_progress(goal)
    goal.updated_at = datetime.utcnow()
    db.commit()
