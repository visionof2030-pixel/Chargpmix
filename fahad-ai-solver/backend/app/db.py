"""SQLite storage. One short-lived connection per operation (safe across threads)."""
from __future__ import annotations

import json
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

SCHEMA = """
CREATE TABLE IF NOT EXISTS documents(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, course TEXT NOT NULL DEFAULT '',
  sha256 TEXT NOT NULL, pages INTEGER NOT NULL, ocr_pages INTEGER NOT NULL DEFAULT 0,
  created REAL NOT NULL, UNIQUE(sha256, course));
CREATE TABLE IF NOT EXISTS chunks(
  id INTEGER PRIMARY KEY, document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page INTEGER NOT NULL, text TEXT NOT NULL);
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(norm, tokenize='unicode61');
CREATE TABLE IF NOT EXISTS solutions(
  id INTEGER PRIMARY KEY, created REAL NOT NULL, source TEXT NOT NULL, question TEXT NOT NULL,
  result TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS usage(
  id INTEGER PRIMARY KEY, created REAL NOT NULL, purpose TEXT NOT NULL, model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL, cost_usd REAL NOT NULL);
"""


class Database:
    def __init__(self, path: Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect() as con:
            con.executescript(SCHEMA)

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        con = sqlite3.connect(self.path, timeout=30)
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA foreign_keys = ON")
        try:
            with con:
                yield con
        finally:
            con.close()

    def save_solution(self, source: str, question: str, result: dict[str, Any]) -> int:
        with self.connect() as con:
            cur = con.execute(
                "INSERT INTO solutions(created, source, question, result) VALUES (?,?,?,?)",
                (time.time(), source, question, json.dumps(result, ensure_ascii=False)),
            )
            return int(cur.lastrowid)

    def history(self, limit: int = 50) -> list[dict[str, Any]]:
        with self.connect() as con:
            rows = con.execute("SELECT * FROM solutions ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        return [{**dict(r), "result": json.loads(r["result"])} for r in rows]

    def record_usage(self, purpose: str, model: str, input_tokens: int, output_tokens: int, cost: float) -> None:
        with self.connect() as con:
            con.execute(
                "INSERT INTO usage(created, purpose, model, input_tokens, output_tokens, cost_usd) VALUES (?,?,?,?,?,?)",
                (time.time(), purpose, model, input_tokens, output_tokens, cost),
            )

    def usage_summary(self) -> dict[str, Any]:
        with self.connect() as con:
            row = con.execute(
                "SELECT COUNT(*) calls, COALESCE(SUM(input_tokens),0) input_tokens,"
                " COALESCE(SUM(output_tokens),0) output_tokens, COALESCE(SUM(cost_usd),0) cost_usd FROM usage"
            ).fetchone()
        return dict(row)
