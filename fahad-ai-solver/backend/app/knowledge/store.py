"""Course documents: ingest, chunk, full-text search (FTS5 over normalised text)."""
from __future__ import annotations

import hashlib
import time
from typing import Any

from ..db import Database
from ..textnorm import normalize, tokens
from . import pdf

CHUNK_CHARS = 1200
OVERLAP = 200
STOPWORDS = {normalize(w) for w in (
    "من في على الى عن ما هي هو ان أن او أو ثم لا هل كل مع هذا هذه التي الذي ماذا كيف متى اين كم أي اي "
    "يلي مما التالي التالية الآتي الآتية اختر الإجابة الصحيحة صح خطأ "
    "the a an of to in on is are was be and or not which what following choose correct answer true false").split()}


def chunk(text: str, size: int = CHUNK_CHARS, overlap: int = OVERLAP) -> list[str]:
    text = text.strip()
    out, start = [], 0
    while start < len(text):
        end = min(start + size, len(text))
        if end < len(text):
            cut = max(text.rfind("\n", start + size // 2, end), text.rfind(" ", start + size // 2, end))
            if cut > start:
                end = cut
        out.append(text[start:end].strip())
        if end >= len(text):
            break
        start = max(end - overlap, start + 1)
    return [c for c in out if c]


def _index_form(text: str) -> str:
    return " ".join(tokens(text))


class KnowledgeStore:
    def __init__(self, db: Database, ocr_langs: str = "ara+eng"):
        self.db = db
        self.ocr_langs = ocr_langs

    def add(self, name: str, data: bytes, course: str = "", force_ocr: bool = False) -> dict[str, Any]:
        course = course.strip()
        digest = hashlib.sha256(data).hexdigest()
        with self.db.connect() as con:
            row = con.execute("SELECT id FROM documents WHERE sha256=? AND course=?", (digest, course)).fetchone()
        if row:
            if not force_ocr:
                return {**self.get(row["id"]), "duplicate": True, "warnings": []}
            self.delete(row["id"])

        if data[:5] == b"%PDF-":
            extraction = pdf.extract(data, self.ocr_langs, force_ocr)
        elif name.lower().endswith((".txt", ".md")):
            extraction = pdf.Extraction(pages=[data.decode("utf-8-sig", errors="replace")])
        else:
            raise ValueError("الصيغ المدعومة: PDF و TXT و MD")

        pieces = [(n, c) for n, page in enumerate(extraction.pages, 1) for c in chunk(page)]
        if not pieces:
            raise ValueError("لم يُستخرج أي نص من الملف. " + " ".join(extraction.warnings))
        with self.db.connect() as con:
            doc_id = con.execute(
                "INSERT INTO documents(name, course, sha256, pages, ocr_pages, created) VALUES (?,?,?,?,?,?)",
                (name, course, digest, len(extraction.pages), extraction.ocr_pages, time.time()),
            ).lastrowid
            for page_no, text in pieces:
                chunk_id = con.execute(
                    "INSERT INTO chunks(document_id, page, text) VALUES (?,?,?)", (doc_id, page_no, text)
                ).lastrowid
                con.execute("INSERT INTO chunks_fts(rowid, norm) VALUES (?,?)", (chunk_id, _index_form(text)))
        return {**self.get(doc_id), "duplicate": False, "warnings": extraction.warnings}

    def get(self, doc_id: int) -> dict[str, Any]:
        with self.db.connect() as con:
            row = con.execute(
                "SELECT d.id, d.name, d.course, d.pages, d.ocr_pages, d.created,"
                " (SELECT COUNT(*) FROM chunks c WHERE c.document_id=d.id) chunks FROM documents d WHERE d.id=?",
                (doc_id,),
            ).fetchone()
        if not row:
            raise KeyError(doc_id)
        return dict(row)

    def list(self) -> list[dict[str, Any]]:
        with self.db.connect() as con:
            ids = [r["id"] for r in con.execute("SELECT id FROM documents ORDER BY id DESC")]
        return [self.get(i) for i in ids]

    def delete(self, doc_id: int) -> bool:
        with self.db.connect() as con:
            con.execute("DELETE FROM chunks_fts WHERE rowid IN (SELECT id FROM chunks WHERE document_id=?)", (doc_id,))
            return con.execute("DELETE FROM documents WHERE id=?", (doc_id,)).rowcount > 0

    def search(self, query: str, course: str = "", limit: int = 5) -> list[dict[str, Any]]:
        terms = list(dict.fromkeys(t for t in tokens(query) if len(t) > 1 and t not in STOPWORDS))[:40]
        if not terms:
            return []
        match = " OR ".join(f'"{t}"' for t in terms)
        sql = (
            "SELECT c.id chunk_id, c.page, c.text, d.name document, d.course, bm25(chunks_fts) score"
            " FROM chunks_fts JOIN chunks c ON c.id=chunks_fts.rowid JOIN documents d ON d.id=c.document_id"
            " WHERE chunks_fts MATCH ?"
        )
        args: list[Any] = [match]
        if course.strip():
            sql += " AND d.course=?"
            args.append(course.strip())
        sql += " ORDER BY score LIMIT ?"
        args.append(limit)
        with self.db.connect() as con:
            return [dict(r) for r in con.execute(sql, args)]
