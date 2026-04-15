# 📅 My Calendar

A local-first personal calendar application for managing events, schedules, tasks, goals, and more — all from your browser with zero cloud dependencies.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-Unlicensed-lightgrey)

---

## ✨ Features

| Feature | Description |
|---|---|
| **Weekly View** | 7-day calendar grid with color-coded events, a live current-time indicator, and click-to-create |
| **Agenda View** | Scrollable list of upcoming events & tasks grouped by date, with category filters |
| **Task Management** | Create tasks with priority levels (low / medium / high), status cycling, due dates, and overdue warnings |
| **Goals & Milestones** | Track long-term goals with progress bars that auto-update as milestones are completed |
| **Recurring Routines** | Set daily, weekly, monthly, or weekday recurrence patterns for any event |
| **Dark / Light Mode** | One-click toggle with a persistent preference |
| **Browser Notifications** | Get reminded about events starting within 15 minutes |
| **Category Color-Coding** | Visual organization across all views |
| **Responsive Design** | Works seamlessly on desktop and mobile |

---

## 🛠️ Tech Stack

- **Backend:** [FastAPI](https://fastapi.tiangolo.com/) + [SQLAlchemy](https://www.sqlalchemy.org/) + SQLite
- **Frontend:** HTML + Vanilla JavaScript + [Tailwind CSS](https://tailwindcss.com/) (CDN)
- **Templating:** Jinja2
- **Server:** Uvicorn (with hot-reload)
- **No build step required** — just install and run

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+** installed on your system

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/ManuArgut/My-Calendar.git
cd My-Calendar/MyCalendar

# 2. (Optional) Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # macOS / Linux
venv\Scripts\activate           # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python run.py
```

Then open **http://localhost:8000** in your browser. 🎉

On first launch the database is automatically created and seeded with sample data so you can explore right away.

---

## 📁 Project Structure

```
My-Calendar/
└── MyCalendar/
    ├── run.py                # Application entry point
    ├── requirements.txt      # Python dependencies
    ├── calendar.db           # SQLite database (auto-generated)
    ├── app/
    │   ├── main.py           # FastAPI app, page routes, static/template mounting
    │   ├── models.py         # SQLAlchemy models (Event, Task, Goal, Milestone)
    │   ├── schemas.py        # Pydantic request/response schemas
    │   ├── database.py       # Database engine & session setup
    │   ├── seed.py           # Sample data seeder
    │   └── routers/          # API route modules (events, tasks, goals)
    ├── templates/            # Jinja2 HTML templates
    │   ├── base.html         # Shared layout (nav, dark-mode, notifications)
    │   ├── weekly.html       # Weekly calendar view
    │   ├── agenda.html       # Agenda list view
    │   ├── tasks.html        # Task management view
    │   └── goals.html        # Goals & milestones view
    └── static/
        ├── css/              # Custom stylesheets
        └── js/               # Client-side JavaScript
```

---

## 📖 API Documentation

FastAPI auto-generates interactive API docs:

| Interface | URL |
|---|---|
| **Swagger UI** | [http://localhost:8000/docs](http://localhost:8000/docs) |
| **ReDoc** | [http://localhost:8000/redoc](http://localhost:8000/redoc) |

### Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Weekly calendar view (home) |
| `GET` | `/agenda` | Agenda view |
| `GET` | `/tasks` | Tasks view |
| `GET` | `/goals` | Goals view |
| `CRUD` | `/api/events/` | Manage events & routines |
| `CRUD` | `/api/tasks/` | Manage tasks |
| `CRUD` | `/api/goals/` | Manage goals & milestones |

---

## 💾 Data Storage

All data is stored **locally** in a single `calendar.db` SQLite file.

- **Backup:** Simply copy the `calendar.db` file.
- **Reset:** Delete `calendar.db` and restart the app — it will be re-created with sample data.

### Data Models

- **Event** — Title, description, start/end datetime, category, color, location, recurrence rules
- **Task** — Title, description, due date, priority (low/medium/high), status (pending/in-progress/done)
- **Goal** — Title, description, target date, progress (0–100%), status (active/completed/paused)
- **Milestone** — Linked to a goal, with completion tracking

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📬 Contact

**ManuArgut** — [GitHub Profile](https://github.com/ManuArgut)

Project Link: [https://github.com/ManuArgut/My-Calendar](https://github.com/ManuArgut/My-Calendar)