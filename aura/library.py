from __future__ import annotations

import hashlib
import json
import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from pathlib import Path

from fastapi import HTTPException

from .compiler import ROOT, STYLE, Result


def data_folder():
    if "AURA_DATA_DIR" in os.environ:
        return Path(os.environ["AURA_DATA_DIR"])
    base = Path(
        os.getenv("LOCALAPPDATA")
        or os.getenv("XDG_DATA_HOME")
        or Path.home() / ".local" / "share"
    )
    return base / "Aura Handout Maker"


class Library:
    def __init__(self, directory: Path):
        directory.mkdir(parents=True, exist_ok=True)
        self.path = directory / "handouts.sqlite3"
        with self.connect() as db:
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("""CREATE TABLE IF NOT EXISTS projects(
                id TEXT PRIMARY KEY, name TEXT NOT NULL, source TEXT NOT NULL,
                engine TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1,
                updated INTEGER NOT NULL, pdf BLOB, built INTEGER, report TEXT)""")
            if not db.execute("SELECT 1 FROM projects LIMIT 1").fetchone():
                for filename, name in [
                    ("showcase", "Counting in Two Directions"),
                    ("starter", "Number Theory"),
                ]:
                    base = ROOT / "fixtures" / filename
                    raw = base.with_suffix(".tex").read_bytes()
                    pdf = (
                        base.with_suffix(".pdf").read_bytes()
                        if base.with_suffix(".pdf").exists()
                        else None
                    )
                    manifest = base.with_suffix(".sha256")
                    if (
                        not manifest.exists()
                        or not pdf
                        or not STYLE.is_file()
                        or manifest.read_text().strip()
                        != hashlib.sha256(raw + STYLE.read_bytes() + pdf).hexdigest()
                    ):
                        pdf = None
                    db.execute(
                        """INSERT INTO projects(id,name,source,engine,updated,pdf,built)
                                  VALUES(?,?,?,'lualatex',?,?,?)""",
                        (
                            uuid.uuid4().hex,
                            name,
                            raw.decode(),
                            time.time_ns(),
                            pdf,
                            1 if pdf else None,
                        ),
                    )

    @contextmanager
    def connect(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    def projects(self):
        with self.connect() as db:
            return [
                dict(r)
                for r in db.execute(
                    "SELECT id,name,rev,built FROM projects ORDER BY updated DESC"
                )
            ]

    @staticmethod
    def _read(db, uid):
        row = db.execute(
            "SELECT id,name,source,engine,rev,built,report FROM projects WHERE id=?",
            (uid,),
        ).fetchone()
        if not row:
            raise HTTPException(404, "Document not found.")
        return {**row, "report": json.loads(row["report"] or "null")}

    def read(self, uid):
        with self.connect() as db:
            return self._read(db, uid)

    def create(self, name, source, engine):
        with self.connect() as db:
            uid = uuid.uuid4().hex
            db.execute(
                "INSERT INTO projects(id,name,source,engine,updated) VALUES(?,?,?,?,?)",
                (uid, name, source, engine, time.time_ns()),
            )
            return self._read(db, uid)

    def save(self, uid, rev, name, source, engine):
        with self.connect() as db:
            n = db.execute(
                """UPDATE projects SET name=?,source=?,engine=?,rev=rev+1,updated=?
                              WHERE id=? AND rev=?""",
                (name, source, engine, time.time_ns(), uid, rev),
            ).rowcount
            if n != 1:
                raise HTTPException(
                    409,
                    "The document changed in another tab. Download your source before reloading.",
                )
            return self._read(db, uid)

    def finish(self, uid: str, rev: int, result: Result):
        report = {
            "ok": result.pdf is not None,
            "line": result.line,
            "summary": result.summary,
            "elapsed": result.elapsed,
            "warnings": result.warnings,
            "log": result.log,
            "rev": rev,
        }
        with self.connect() as db:
            if result.pdf:
                db.execute(
                    "UPDATE projects SET pdf=?,built=?,report=? WHERE id=?",
                    (result.pdf, rev, json.dumps(report), uid),
                )
            else:
                db.execute(
                    "UPDATE projects SET report=? WHERE id=?", (json.dumps(report), uid)
                )
        return report

    def pdf(self, uid, rev):
        with self.connect() as db:
            row = db.execute(
                "SELECT pdf FROM projects WHERE id=? AND built=?", (uid, rev)
            ).fetchone()
            if not row or not row["pdf"]:
                raise HTTPException(
                    404, "This build is unavailable. Reload the document."
                )
            return row["pdf"]
