from __future__ import annotations

import os
import shutil
import threading
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .compiler import ROOT, STYLE, Job
from .library import Library, data_folder


class Document(BaseModel):
    name: str = Field(min_length=1, max_length=160, pattern=r"\S")
    source: str
    engine: Literal["pdflatex", "lualatex"]


class Edit(Document):
    rev: int


class Snapshot(BaseModel):
    rev: int


def make_app(directory: Path | None = None):
    app = FastAPI(
        title="Aura Handout Maker", docs_url=None, redoc_url=None, openapi_url=None
    )
    library = Library(directory or data_folder())
    jobs: dict[str, Job] = {}
    lock = threading.Lock()

    @app.middleware("http")
    async def local_only(request: Request, call_next):
        host = request.headers.get("host", "")
        hostname = (urlsplit("//" + host).hostname or "").lower()
        origin = request.headers.get("origin")
        # The Codespaces script sets this to the exact forwarded host for port
        # 8000. No wildcard host or public-deployment mode is supported.
        codespaces_host = os.environ.get("AURA_ALLOWED_HOST", "").strip().lower()
        is_loopback = hostname in ("127.0.0.1", "localhost")
        is_codespaces = bool(codespaces_host) and hostname == codespaces_host
        expected_origin = ("https://" if is_codespaces else "http://") + host
        if (
            not (is_loopback or is_codespaces)
            or (origin and origin != expected_origin)
            or (is_codespaces and request.method != "GET" and origin != expected_origin)
            or request.headers.get("sec-fetch-site") == "cross-site"
            or (
                request.method != "GET"
                and request.headers.get("x-aura-request") != "editor"
            )
        ):
            return JSONResponse({"detail": "Local or authorized Codespaces requests only."}, 403)
        response = await call_next(request)
        response.headers.update(
            {
                "Cache-Control": "no-store"
                if not request.url.path.startswith("/assets/")
                else "private, max-age=86400",
                "X-Content-Type-Options": "nosniff",
                "X-Frame-Options": "DENY",
                "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data: blob:; "
                "style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'; "
                "object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
            }
        )
        return response

    @app.get("/api/info")
    def info():
        return {
            "tools": {
                tool: shutil.which(tool)
                for tool in ("latexmk", "lualatex", "pdflatex", "asy")
            },
            "database": str(library.path),
            "style": STYLE.read_text("utf-8") if STYLE.is_file() else "",
            "template": (ROOT / "fixtures" / "number-theory.tex").read_text("utf-8"),
        }

    @app.get("/api/documents")
    def documents():
        return library.projects()

    @app.post("/api/documents")
    def create(doc: Document):
        return library.create(**doc.model_dump())

    @app.get("/api/documents/{uid}")
    def read(uid: str):
        return library.read(uid)

    @app.put("/api/documents/{uid}")
    def save(uid: str, doc: Edit):
        return library.save(uid, **doc.model_dump())

    @app.post("/api/documents/{uid}/compile")
    def compile_document(uid: str, request: Snapshot):
        with lock:
            if uid in jobs:
                raise HTTPException(409, "This document is already compiling.")
            doc = library.read(uid)
            if request.rev != doc["rev"]:
                raise HTTPException(409, "Source changed. Save and compile again.")
            job = jobs[uid] = Job()
        try:
            result = job.compile(doc["source"], doc["engine"])
            return library.finish(uid, request.rev, result)
        finally:
            with lock:
                jobs.pop(uid, None)

    @app.post("/api/documents/{uid}/cancel")
    def cancel(uid: str):
        with lock:
            if uid in jobs:
                jobs[uid].cancel()
        return {"ok": True}

    @app.get("/api/documents/{uid}/pdf/{rev}")
    def preview(uid: str, rev: int):
        return Response(library.pdf(uid, rev), media_type="application/pdf")

    app.mount(
        "/", StaticFiles(directory=ROOT / "aura" / "static", html=True), name="editor"
    )
    return app
