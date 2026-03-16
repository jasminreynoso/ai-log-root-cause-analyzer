"""Pydantic models for the API."""
from __future__ import annotations

from typing import List
from pydantic import BaseModel, Field


class LogEntry(BaseModel):
    timestamp: str
    service: str
    level: str
    message: str
    raw: str


class UploadResponse(BaseModel):
    ingested: int = Field(..., description="Number of log lines ingested")


class IncidentSummary(BaseModel):
    incident_id: int
    occurrence_count: int
    top_error: str
    services: List[str]
    start_time: str
    end_time: str


class IncidentsResponse(BaseModel):
    incidents: List[IncidentSummary]
    repeated_errors: List[str]
    frequency_spikes: List[str]


class RootCauseResponse(BaseModel):
    incident_id: int
    likely_root_cause: str
    recommended_next_step: str
