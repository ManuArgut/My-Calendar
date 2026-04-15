from datetime import datetime, timedelta, date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event
from app.schemas import EventCreate, EventUpdate, EventResponse, EventOccurrence

router = APIRouter(prefix="/api/events", tags=["events"])


def _strip_tz(dt):
    """Ensure a datetime is naive (no timezone) for consistent comparisons."""
    if dt and dt.tzinfo is not None:
        dt = dt.replace(tzinfo=None)
    return dt


def expand_recurring(event: Event, range_start: datetime, range_end: datetime) -> list[EventOccurrence]:
    """Expand a recurring event into individual occurrences within a date range."""
    occurrences = []
    rule = event.recurrence_rule
    duration = (event.end_datetime - event.start_datetime) if event.end_datetime else timedelta(hours=1)
    current = event.start_datetime
    rec_end = datetime.combine(event.recurrence_end, datetime.max.time()) if event.recurrence_end else range_end

    while current <= min(range_end, rec_end):
        if current >= range_start:
            occurrences.append(EventOccurrence(
                id=event.id,
                title=event.title,
                description=event.description or "",
                start_datetime=current,
                end_datetime=current + duration,
                category=event.category or "personal",
                color=event.color or "#3B82F6",
                location=event.location or "",
                event_type=event.event_type or "event",
                is_recurring=True,
            ))
        if rule == "daily":
            current += timedelta(days=1)
        elif rule == "weekly":
            current += timedelta(weeks=1)
        elif rule == "monthly":
            month = current.month + 1
            year = current.year
            if month > 12:
                month = 1
                year += 1
            try:
                current = current.replace(year=year, month=month)
            except ValueError:
                break
        elif rule == "weekdays":
            current += timedelta(days=1)
            while current.weekday() >= 5:  # skip Saturday/Sunday
                current += timedelta(days=1)
        else:
            break

    return occurrences


@router.get("", response_model=list[EventOccurrence])
def list_events(
    start: Optional[str] = Query(None, description="Range start ISO datetime"),
    end: Optional[str] = Query(None, description="Range end ISO datetime"),
    category: Optional[str] = Query(None),
    event_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    range_start = _strip_tz(datetime.fromisoformat(start)) if start else datetime.now() - timedelta(days=30)
    range_end = _strip_tz(datetime.fromisoformat(end)) if end else datetime.now() + timedelta(days=30)

    query = db.query(Event)
    if category:
        query = query.filter(Event.category == category)
    if event_type:
        query = query.filter(Event.event_type == event_type)

    events = query.all()
    results: list[EventOccurrence] = []

    for ev in events:
        if ev.is_recurring and ev.recurrence_rule:
            results.extend(expand_recurring(ev, range_start, range_end))
        else:
            ev_start = ev.start_datetime
            if ev_start and range_start <= ev_start <= range_end:
                results.append(EventOccurrence(
                    id=ev.id,
                    title=ev.title,
                    description=ev.description or "",
                    start_datetime=ev.start_datetime,
                    end_datetime=ev.end_datetime,
                    category=ev.category or "personal",
                    color=ev.color or "#3B82F6",
                    location=ev.location or "",
                    event_type=ev.event_type or "event",
                    is_recurring=False,
                ))

    results.sort(key=lambda e: e.start_datetime)
    return results


@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@router.post("", response_model=EventResponse, status_code=201)
def create_event(data: EventCreate, db: Session = Depends(get_db)):
    fields = data.model_dump()
    fields["start_datetime"] = _strip_tz(fields["start_datetime"])
    if fields.get("end_datetime"):
        fields["end_datetime"] = _strip_tz(fields["end_datetime"])
    event = Event(**fields)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(event_id: int, data: EventUpdate, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        if field in ("start_datetime", "end_datetime") and value is not None:
            value = _strip_tz(value)
        setattr(event, field, value)
    event.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=204)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
