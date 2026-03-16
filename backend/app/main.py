"""FastAPI app entrypoint."""
from fastapi import FastAPI

from app.database import init_db
from app.routes.logs import router as logs_router
from app.routes.incidents import router as incidents_router

app = FastAPI(title="AI Log Root Cause Analyzer", version="0.1.0")


@app.on_event("startup")
def on_startup() -> None:
    """Initialize the SQLite database."""
    init_db()


@app.get("/health")
def health() -> dict:
    """Service health check."""
    return {"status": "ok"}


app.include_router(logs_router)
app.include_router(incidents_router)
