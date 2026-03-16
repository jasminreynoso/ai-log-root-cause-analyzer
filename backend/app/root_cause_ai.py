"""OpenAI-powered root cause summarization."""
from __future__ import annotations

import os
from typing import List, Dict, Any

try:
    from openai import OpenAI
except ImportError:  # pragma: no cover - optional dependency during tests
    OpenAI = None


def _fallback_summary(logs: List[Dict[str, Any]]) -> str:
    if not logs:
        return "No logs available to analyze."
    services = sorted({log["service"] for log in logs})
    top_message = logs[0]["message"]
    return (
        f"Likely issue involves services {', '.join(services)} with recurring message "
        f"'{top_message}'. Check upstream dependencies and recent deploys."
    )


def generate_root_cause(logs: List[Dict[str, Any]]) -> str:
    """Generate a root cause summary for a cluster of logs."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or OpenAI is None:
        return _fallback_summary(logs)

    client = OpenAI(api_key=api_key)
    sample = "\n".join(
        f"{log['timestamp']} {log['service']} {log['level']} {log['message']}" for log in logs[:50]
    )
    prompt = (
        "You are a DevOps incident analyst. Review the following logs and infer the most likely root cause. "
        "Provide a concise explanation and a recommended next step.\n\n"
        f"Logs:\n{sample}\n\n"
        "Respond in 2 sentences: root cause then recommendation."
    )

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
    )
    return response.choices[0].message.content.strip()
