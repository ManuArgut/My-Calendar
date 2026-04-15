import os
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.routers import events, tasks, goals

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

app = FastAPI(title="My Calendar", version="1.0.0")

# Mount static files and templates
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# Include API routers
app.include_router(events.router)
app.include_router(tasks.router)
app.include_router(goals.router)


# ── Page Routes ─────────────────────────────────────────

@app.get("/")
async def index(request: Request):
    return templates.TemplateResponse("weekly.html", {"request": request, "page": "weekly"})


@app.get("/weekly")
async def weekly_page(request: Request):
    return templates.TemplateResponse("weekly.html", {"request": request, "page": "weekly"})


@app.get("/agenda")
async def agenda_page(request: Request):
    return templates.TemplateResponse("agenda.html", {"request": request, "page": "agenda"})


@app.get("/tasks")
async def tasks_page(request: Request):
    return templates.TemplateResponse("tasks.html", {"request": request, "page": "tasks"})


@app.get("/goals")
async def goals_page(request: Request):
    return templates.TemplateResponse("goals.html", {"request": request, "page": "goals"})
