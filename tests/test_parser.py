"""Basic parser tests."""
from backend.app.log_parser import parse_log_content


def test_parse_text_log():
    content = "2026-01-01 10:01:12 service=auth level=ERROR message=\"timeout\""
    entries = parse_log_content(content)
    assert len(entries) == 1
    assert entries[0]["service"] == "auth"
    assert entries[0]["level"] == "ERROR"
