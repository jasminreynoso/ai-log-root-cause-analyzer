"""Log parsing utilities for text and JSON logs."""
from __future__ import annotations

import json
import re
from typing import List, Dict, Any

TEXT_LOG_RE = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\s+"
    r"service=(?P<service>[^\s]+)\s+"
    r"level=(?P<level>[^\s]+)\s+"
    r"message=\"?(?P<message>.+?)\"?$"
)


def _parse_text_line(line: str) -> Dict[str, Any] | None:
    match = TEXT_LOG_RE.match(line.strip())
    if not match:
        return None
    return {
        "timestamp": match.group("timestamp"),
        "service": match.group("service"),
        "level": match.group("level"),
        "message": match.group("message"),
        "raw": line.strip(),
    }


def _parse_json_line(line: str) -> Dict[str, Any] | None:
    try:
        payload = json.loads(line)
    except json.JSONDecodeError:
        return None
    if not isinstance(payload, dict):
        return None
    if not all(key in payload for key in ("timestamp", "service", "level", "message")):
        return None
    return {
        "timestamp": str(payload["timestamp"]),
        "service": str(payload["service"]),
        "level": str(payload["level"]),
        "message": str(payload["message"]),
        "raw": line.strip(),
    }


def parse_log_content(content: str) -> List[Dict[str, Any]]:
    """Parse raw log content into structured entries."""
    entries: List[Dict[str, Any]] = []
    for line in content.splitlines():
        if not line.strip():
            continue
        parsed = _parse_json_line(line)
        if parsed is None:
            parsed = _parse_text_line(line)
        if parsed is not None:
            entries.append(parsed)
    return entries
