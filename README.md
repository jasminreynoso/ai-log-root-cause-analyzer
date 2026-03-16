# AI Log Root Cause Analyzer

A FastAPI service that ingests system logs, detects error patterns, clusters incidents, and generates likely root causes.

## Features

- Log ingestion for text or JSON lines
- SQLite storage with indices by timestamp and service
- Pattern detection for repeated errors and frequency spikes
- TF-IDF + KMeans clustering for incident grouping
- OpenAI-powered root cause summaries

## Quick Start

```bash
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --reload
```

## API Endpoints

- `POST /upload_logs` upload a log file
- `GET /incidents` list clustered incidents
- `GET /root_cause/{incident_id}` generate root cause summary
- `GET /health` health check

## Example

Upload the sample log file:

```bash
curl -F "file=@data/sample.log" http://localhost:8000/upload_logs
```

Get incidents:

```bash
curl http://localhost:8000/incidents
```

Generate a root cause summary:

```bash
curl http://localhost:8000/root_cause/0
```

## OpenAI API

Set the `OPENAI_API_KEY` environment variable to enable AI root cause summaries.
Without a key, a heuristic fallback summary is returned.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Configure the backend base URL with `VITE_API_BASE_URL` in `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```
