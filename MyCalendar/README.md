# My Calendar

A local-first personal calendar app with event management, recurring routines, tasks, goals, and milestones.

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Run the app
python run.py
```

Then open **http://localhost:8000** in your browser.

## Features

- **Weekly View** — 7-day calendar grid with color-coded events, current time indicator, click-to-create
- **Agenda View** — Scrollable upcoming events and tasks grouped by date, with filters
- **Tasks** — Full task management with priority, status cycling, due dates, and overdue warnings
- **Goals & Milestones** — Track long-term goals with progress bars that auto-update from milestones
- **Recurring Routines** — Daily, weekly, monthly, or weekday recurrence patterns
- **Dark/Light Mode** — Toggle with persistent preference
- **Browser Notifications** — Reminders for events starting within 15 minutes
- **Category Color-coding** — Visual organization across all views
- **Responsive Design** — Works on desktop and mobile

## Tech Stack

- **Backend**: FastAPI + SQLAlchemy + SQLite
- **Frontend**: HTML + Vanilla JS + Tailwind CSS (CDN)
- **No build step required**

## API Docs

FastAPI auto-generates interactive API documentation at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Data

All data is stored locally in `calendar.db` (SQLite). Back it up by copying this file. Delete it to reset to sample data on next launch.
