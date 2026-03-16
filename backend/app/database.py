"""SQLite database helpers."""
from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from typing import Iterable, List, Dict, Any

DB_PATH = os.getenv("LOG_DB_PATH", os.path.join(os.path.dirname(__file__), "..", "..", "data", "logs.db"))


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@contextmanager
def get_db() -> Iterable[sqlite3.Connection]:
    conn = _connect()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                service TEXT NOT NULL,
                level TEXT NOT NULL,
                message TEXT NOT NULL,
                raw TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON logs(timestamp);
            CREATE INDEX IF NOT EXISTS idx_logs_service ON logs(service);

            CREATE TABLE IF NOT EXISTS incident_clusters (
                incident_id INTEGER NOT NULL,
                log_id INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_incident_id ON incident_clusters(incident_id);
            """
        )


def insert_logs(entries: List[Dict[str, Any]]) -> int:
    if not entries:
        return 0
    with get_db() as conn:
        conn.executemany(
            """
            INSERT INTO logs (timestamp, service, level, message, raw)
            VALUES (:timestamp, :service, :level, :message, :raw)
            """,
            entries,
        )
        return len(entries)


def fetch_logs() -> List[Dict[str, Any]]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, timestamp, service, level, message, raw FROM logs ORDER BY timestamp"
        ).fetchall()
    return [dict(row) for row in rows]


def write_clusters(cluster_map: Dict[int, List[int]]) -> None:
    with get_db() as conn:
        conn.execute("DELETE FROM incident_clusters")
        rows = [(incident_id, log_id) for incident_id, log_ids in cluster_map.items() for log_id in log_ids]
        conn.executemany(
            "INSERT INTO incident_clusters (incident_id, log_id) VALUES (?, ?)",
            rows,
        )


def fetch_logs_by_incident(incident_id: int) -> List[Dict[str, Any]]:
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT l.id, l.timestamp, l.service, l.level, l.message, l.raw
            FROM logs l
            JOIN incident_clusters ic ON ic.log_id = l.id
            WHERE ic.incident_id = ?
            ORDER BY l.timestamp
            """,
            (incident_id,),
        ).fetchall()
    return [dict(row) for row in rows]
