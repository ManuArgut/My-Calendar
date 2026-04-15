from datetime import datetime, date, timedelta
from app.database import SessionLocal
from app.models import Event, Task, Goal, Milestone


def seed_db():
    """Populate the database with sample data if tables are empty."""
    db = SessionLocal()
    try:
        if db.query(Event).count() > 0:
            return  # Already seeded

        today = date(2026, 4, 14)
        monday = today - timedelta(days=today.weekday())  # This week's Monday

        events = [
            # One-time events this week
            Event(
                title="Team Standup",
                description="Weekly sync with the dev team",
                start_datetime=datetime(monday.year, monday.month, monday.day, 9, 0),
                end_datetime=datetime(monday.year, monday.month, monday.day, 9, 30),
                category="work",
                color="#3B82F6",
                location="Zoom",
                event_type="event",
                is_recurring=True,
                recurrence_rule="weekdays",
                recurrence_end=date(2026, 12, 31),
            ),
            Event(
                title="Morning Workout",
                description="Gym session — cardio + strength",
                start_datetime=datetime(monday.year, monday.month, monday.day, 6, 30),
                end_datetime=datetime(monday.year, monday.month, monday.day, 7, 30),
                category="health",
                color="#10B981",
                location="Home Gym",
                event_type="routine",
                is_recurring=True,
                recurrence_rule="weekdays",
                recurrence_end=date(2026, 12, 31),
            ),
            Event(
                title="Dentist Appointment",
                description="Regular checkup",
                start_datetime=datetime(2026, 4, 16, 14, 0),
                end_datetime=datetime(2026, 4, 16, 15, 0),
                category="health",
                color="#F59E0B",
                location="Downtown Dental Clinic",
                event_type="event",
            ),
            Event(
                title="Project Deadline: API v2",
                description="Final submission for the API v2 project",
                start_datetime=datetime(2026, 4, 17, 17, 0),
                end_datetime=datetime(2026, 4, 17, 17, 30),
                category="work",
                color="#EF4444",
                event_type="event",
            ),
            Event(
                title="Lunch with Sarah",
                description="Catch up over lunch",
                start_datetime=datetime(2026, 4, 15, 12, 0),
                end_datetime=datetime(2026, 4, 15, 13, 0),
                category="social",
                color="#8B5CF6",
                location="Café Milano",
                event_type="event",
            ),
            Event(
                title="Evening Reading",
                description="30 minutes of reading before bed",
                start_datetime=datetime(monday.year, monday.month, monday.day, 21, 0),
                end_datetime=datetime(monday.year, monday.month, monday.day, 21, 30),
                category="personal",
                color="#6366F1",
                event_type="routine",
                is_recurring=True,
                recurrence_rule="daily",
                recurrence_end=date(2026, 12, 31),
            ),
            Event(
                title="Grocery Shopping",
                description="Weekly groceries",
                start_datetime=datetime(2026, 4, 18, 10, 0),
                end_datetime=datetime(2026, 4, 18, 11, 0),
                category="personal",
                color="#EC4899",
                event_type="event",
                is_recurring=True,
                recurrence_rule="weekly",
                recurrence_end=date(2026, 12, 31),
            ),
            Event(
                title="Piano Practice",
                description="Practice scales and current piece",
                start_datetime=datetime(monday.year, monday.month, monday.day, 18, 0),
                end_datetime=datetime(monday.year, monday.month, monday.day, 18, 45),
                category="personal",
                color="#14B8A6",
                event_type="routine",
                is_recurring=True,
                recurrence_rule="daily",
                recurrence_end=date(2026, 12, 31),
            ),
            Event(
                title="Weekend Hike",
                description="Trail hike at Riverside Park",
                start_datetime=datetime(2026, 4, 19, 8, 0),
                end_datetime=datetime(2026, 4, 19, 11, 0),
                category="health",
                color="#10B981",
                location="Riverside Park",
                event_type="event",
            ),
        ]

        tasks = [
            Task(title="Review PR #142", description="Code review for the auth module PR", due_date=date(2026, 4, 15), priority="high", status="pending", category="work"),
            Task(title="Buy birthday gift for Mom", description="Her birthday is April 22", due_date=date(2026, 4, 20), priority="medium", status="pending", category="personal"),
            Task(title="Update resume", description="Add recent project experience", due_date=date(2026, 4, 18), priority="low", status="in_progress", category="work"),
            Task(title="Pay electricity bill", description="Due by end of month", due_date=date(2026, 4, 25), priority="high", status="pending", category="personal"),
            Task(title="Prepare presentation slides", description="For Friday's team demo", due_date=date(2026, 4, 17), priority="high", status="in_progress", category="work"),
            Task(title="Clean out garage", description="Organize tools and donate old items", due_date=date(2026, 4, 19), priority="low", status="pending", category="personal"),
        ]

        goals = [
            Goal(title="Run a Half Marathon", description="Train and complete a half marathon by September", target_date=date(2026, 9, 15), progress=25, status="active", category="health"),
            Goal(title="Learn Piano — Intermediate Level", description="Complete intermediate piano curriculum", target_date=date(2026, 12, 31), progress=40, status="active", category="personal"),
            Goal(title="Ship Side Project MVP", description="Launch the MVP of the budgeting app", target_date=date(2026, 6, 1), progress=60, status="active", category="work"),
        ]

        db.add_all(events)
        db.add_all(tasks)
        db.add_all(goals)
        db.commit()

        # Add milestones (need goal IDs)
        goals_in_db = db.query(Goal).all()
        marathon_goal = goals_in_db[0]
        piano_goal = goals_in_db[1]
        project_goal = goals_in_db[2]

        milestones = [
            # Marathon
            Milestone(goal_id=marathon_goal.id, title="Run 5K without stopping", target_date=date(2026, 5, 1), is_completed=True, completed_at=datetime(2026, 3, 20)),
            Milestone(goal_id=marathon_goal.id, title="Run 10K", target_date=date(2026, 6, 15), is_completed=False),
            Milestone(goal_id=marathon_goal.id, title="Run 15K", target_date=date(2026, 7, 30), is_completed=False),
            Milestone(goal_id=marathon_goal.id, title="Complete half marathon", target_date=date(2026, 9, 15), is_completed=False),
            # Piano
            Milestone(goal_id=piano_goal.id, title="Complete scales in all major keys", target_date=date(2026, 5, 1), is_completed=True, completed_at=datetime(2026, 4, 1)),
            Milestone(goal_id=piano_goal.id, title="Learn 3 intermediate pieces", target_date=date(2026, 7, 1), is_completed=True, completed_at=datetime(2026, 4, 10)),
            Milestone(goal_id=piano_goal.id, title="Sight-read easy sheet music", target_date=date(2026, 9, 1), is_completed=False),
            Milestone(goal_id=piano_goal.id, title="Perform at open mic", target_date=date(2026, 11, 1), is_completed=False),
            Milestone(goal_id=piano_goal.id, title="Pass intermediate assessment", target_date=date(2026, 12, 31), is_completed=False),
            # Side project
            Milestone(goal_id=project_goal.id, title="Wireframe & design mockups", target_date=date(2026, 4, 1), is_completed=True, completed_at=datetime(2026, 3, 28)),
            Milestone(goal_id=project_goal.id, title="Backend API complete", target_date=date(2026, 4, 20), is_completed=True, completed_at=datetime(2026, 4, 12)),
            Milestone(goal_id=project_goal.id, title="Frontend UI complete", target_date=date(2026, 5, 10), is_completed=True, completed_at=datetime(2026, 5, 5)),
            Milestone(goal_id=project_goal.id, title="Testing & bug fixes", target_date=date(2026, 5, 20), is_completed=False),
            Milestone(goal_id=project_goal.id, title="Deploy MVP", target_date=date(2026, 6, 1), is_completed=False),
        ]

        db.add_all(milestones)
        db.commit()

        # Recalculate goal progress based on milestones
        for goal in goals_in_db:
            db.refresh(goal)
            total = len(goal.milestones)
            if total > 0:
                completed = sum(1 for m in goal.milestones if m.is_completed)
                goal.progress = int((completed / total) * 100)
        db.commit()

        print("✓ Database seeded with sample data")

    finally:
        db.close()
