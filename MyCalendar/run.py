"""Entry point — run with: python run.py"""
import os
import sys

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import init_db
from app.seed import seed_db


def main():
    print("🗄  Initializing database...")
    init_db()
    seed_db()
    print("🚀 Starting My Calendar at http://localhost:8000")
    print("   Press Ctrl+C to stop\n")

    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)


if __name__ == "__main__":
    main()
