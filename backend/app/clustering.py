"""Log clustering and anomaly detection helpers."""
from __future__ import annotations

from collections import Counter
from typing import List, Dict, Any, Tuple

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans


def detect_repeated_errors(logs: List[Dict[str, Any]], min_count: int = 3) -> List[str]:
    """Return error messages that appear at least min_count times."""
    errors = [log["message"] for log in logs if log["level"].upper() == "ERROR"]
    counts = Counter(errors)
    return [msg for msg, count in counts.items() if count >= min_count]


def detect_frequency_spikes(logs: List[Dict[str, Any]], z_threshold: float = 2.5) -> List[str]:
    """Detect frequency spikes for ERROR logs per service per minute."""
    if not logs:
        return []
    df = pd.DataFrame(logs)
    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df = df.dropna(subset=["timestamp"])
    if df.empty:
        return []
    df = df[df["level"].str.upper() == "ERROR"]
    if df.empty:
        return []
    df.set_index("timestamp", inplace=True)
    grouped = df.groupby("service").resample("1min").size().rename("count").reset_index()
    spikes: List[str] = []
    for service, group in grouped.groupby("service"):
        if len(group) < 3:
            continue
        mean = group["count"].mean()
        std = group["count"].std(ddof=0)
        if std == 0:
            continue
        group["z"] = (group["count"] - mean) / std
        for _, row in group[group["z"] >= z_threshold].iterrows():
            spikes.append(f"{service} spike at {row['timestamp']} count={int(row['count'])}")
    return spikes


def _choose_clusters(n_samples: int) -> int:
    if n_samples <= 1:
        return 1
    return min(5, max(2, int(n_samples ** 0.5)))


def cluster_logs(logs: List[Dict[str, Any]]) -> Tuple[List[int], Dict[int, List[Dict[str, Any]]]]:
    """Cluster logs by message similarity. Returns labels and cluster mapping."""
    if not logs:
        return [], {}
    messages = [log["message"] for log in logs]
    if len(logs) == 1:
        return [0], {0: logs}
    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf = vectorizer.fit_transform(messages)
    n_clusters = _choose_clusters(len(logs))
    model = KMeans(n_clusters=n_clusters, n_init=10, random_state=42)
    labels = model.fit_predict(tfidf).tolist()
    clusters: Dict[int, List[Dict[str, Any]]] = {}
    for label, log in zip(labels, logs):
        clusters.setdefault(label, []).append(log)
    return labels, clusters
