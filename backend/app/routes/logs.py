"""Routes for log ingestion."""
from __future__ import annotations

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.database import insert_logs
from app.log_parser import parse_log_content
from app.models import UploadResponse

router = APIRouter()


@router.post("/upload_logs", response_model=UploadResponse)
async def upload_logs(file: UploadFile = File(...)) -> UploadResponse:
    """Upload a log file and store parsed entries."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")
    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = content.decode("latin-1")
    entries = parse_log_content(text)
    if not entries:
        raise HTTPException(status_code=400, detail="No parsable log entries found")
    ingested = insert_logs(entries)
    return UploadResponse(ingested=ingested)
