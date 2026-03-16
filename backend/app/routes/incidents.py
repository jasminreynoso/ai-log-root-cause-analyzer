"""Routes for incident analysis and root cause generation."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.clustering import cluster_logs, detect_repeated_errors, detect_frequency_spikes
from app.database import fetch_logs, write_clusters, fetch_logs_by_incident
from app.models import IncidentsResponse, IncidentSummary, RootCauseResponse
from app.root_cause_ai import generate_root_cause

router = APIRouter()


def _summarize_cluster(incident_id: int, logs: list[dict]) -> IncidentSummary:
    services = sorted({log["service"] for log in logs})
    messages = [log["message"] for log in logs]
    top_error = max(set(messages), key=messages.count)
    timestamps = [log["timestamp"] for log in logs]
    return IncidentSummary(
        incident_id=incident_id,
        occurrence_count=len(logs),
        top_error=top_error,
        services=services,
        start_time=min(timestamps),
        end_time=max(timestamps),
    )


@router.get("/incidents", response_model=IncidentsResponse)
def get_incidents() -> IncidentsResponse:
    """Return grouped incidents and clusters."""
    logs = fetch_logs()
    if not logs:
        return IncidentsResponse(incidents=[], repeated_errors=[], frequency_spikes=[])

    labels, clusters = cluster_logs(logs)
    cluster_map = {}
    for label, log in zip(labels, logs):
        cluster_map.setdefault(int(label), []).append(log["id"])
    write_clusters(cluster_map)

    incidents = [_summarize_cluster(incident_id, cluster_logs) for incident_id, cluster_logs in clusters.items()]
    repeated = detect_repeated_errors(logs)
    spikes = detect_frequency_spikes(logs)
    return IncidentsResponse(incidents=incidents, repeated_errors=repeated, frequency_spikes=spikes)


@router.get("/root_cause/{incident_id}", response_model=RootCauseResponse)
def get_root_cause(incident_id: int) -> RootCauseResponse:
    """Generate AI root cause explanation for a given incident."""
    logs = fetch_logs_by_incident(incident_id)
    if not logs:
        raise HTTPException(status_code=404, detail="Incident not found")
    summary = generate_root_cause(logs)
    if "Recommendation:" in summary:
        parts = summary.split("Recommendation:", 1)
        likely = parts[0].strip()
        next_step = parts[1].strip()
    else:
        lines = summary.split(".")
        likely = lines[0].strip() + "." if lines[0].strip() else summary
        next_step = "Review related service dependencies and recent deploys."
    return RootCauseResponse(
        incident_id=incident_id,
        likely_root_cause=likely,
        recommended_next_step=next_step,
    )
