"""Use the real engines. Run from the project root with python -m unittest discover -s tests -v."""

import hashlib
import io
import os
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from pypdf import PdfReader

from aura.compiler import ROOT, STYLE, Job
from aura.server import make_app


def read_pdf(data):
    return PdfReader(io.BytesIO(data))


class PublishingTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix="Aura Handout Maker tests ")
        self.addCleanup(temp.cleanup)
        self.data = Path(temp.name)
        self.client = TestClient(
            make_app(self.data),
            base_url="http://127.0.0.1",
            headers={"X-Aura-Request": "editor"},
        )
        self.addCleanup(self.client.close)
        self.url = "/api/documents/" + self.client.get("/api/documents").json()[0]["id"]
        self.doc = self.client.get(self.url).json()

    def test_style_and_examples(self):
        self.assertEqual(
            hashlib.sha256(STYLE.read_bytes()).hexdigest(),
            "8925d26a7577e2add096903364ea9d805e2409cdaa5cdda2804674ca7fb55930",
        )
        self.assertEqual(self.doc["built"], 1)
        self.assertEqual(
            self.client.get(self.url + "/pdf/1").content,
            (ROOT / "fixtures/starter.pdf").read_bytes(),
        )
        self.assertIn("Aura Handout Maker", self.client.get("/").text)

    def test_guard_and_engine(self):
        self.assertEqual(
            self.client.get(self.url, headers={"Host": "example.org"}).status_code, 403
        )
        self.assertEqual(
            self.client.post(
                self.url + "/compile",
                headers={"Origin": "https://example.org"},
                json={"rev": 1},
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.put(
                self.url, json={**self.doc, "engine": "unsupported"}
            ).status_code,
            422,
        )
        with patch("aura.compiler.shutil.which", return_value=None):
            self.assertIn("Missing latexmk", Job().compile("text", "pdflatex").summary)

    def test_codespaces_host_is_exact_and_origin_checked(self):
        host = "test-codespace-8000.app.github.dev"
        folder = self.data / "codespaces"
        with patch.dict(os.environ, {"AURA_ALLOWED_HOST": host}):
            with TestClient(
                make_app(folder),
                base_url=f"https://{host}",
                headers={"X-Aura-Request": "editor"},
            ) as remote:
                self.assertEqual(remote.get("/api/documents").status_code, 200)
                created = remote.post(
                    "/api/documents",
                    headers={"Origin": f"https://{host}"},
                    json={"name": "Cloud", "source": "x", "engine": "pdflatex"},
                )
                self.assertEqual(created.status_code, 200, created.text)
                self.assertEqual(
                    remote.get(
                        "/api/documents", headers={"Host": "other.app.github.dev"}
                    ).status_code,
                    403,
                )
                self.assertEqual(
                    remote.post(
                        "/api/documents",
                        headers={"Origin": "https://other.app.github.dev"},
                        json={"name": "Rejected", "source": "x", "engine": "pdflatex"},
                    ).status_code,
                    403,
                )

    def test_source_and_conflict(self):
        exact = "% preserve\r\n\\[ \\forall x\\in\\RR,\\ x^2\\ge 0 \\]\r\n% α ≠ β\n"
        saved = self.client.put(self.url, json={**self.doc, "source": exact}).json()
        self.assertEqual(saved["source"], exact)
        self.assertEqual(saved["rev"], 2)
        self.assertEqual(saved["built"], 1)
        self.assertEqual(self.client.put(self.url, json=self.doc).status_code, 409)
        self.assertEqual(
            self.client.post(self.url + "/compile", json={"rev": 1}).status_code, 409
        )
        self.assertEqual(self.client.get(self.url + "/pdf/2").status_code, 404)
        with TestClient(make_app(self.data), base_url="http://localhost") as other:
            self.assertEqual(other.get(self.url).json()["source"], exact)
            self.assertEqual(
                other.post(self.url + "/compile", json={"rev": 2}).status_code, 403
            )

    def test_missing_style(self):
        folder = self.data / "missing"
        missing = folder / "evan.sty"
        with (
            patch("aura.library.STYLE", missing),
            patch("aura.compiler.STYLE", missing),
            TestClient(make_app(folder), base_url="http://localhost") as client,
        ):
            self.assertIsNone(client.get("/api/documents").json()[0]["built"])
            result = Job().compile(self.doc["source"], "pdflatex")
            self.assertIsNone(result.pdf)
            self.assertIn("Restore references/evan.sty", result.summary)

    def test_save_during_compile(self):
        # Pause after a real compile, before the API can commit its result.
        source = r"\documentclass{article}\begin{document}First\end{document}"
        first = self.client.post(
            "/api/documents",
            json={"name": "Concurrent", "engine": "pdflatex", "source": source},
        ).json()
        url = "/api/documents/" + first["id"]
        new = source.replace("First", "Second")
        ready, resume = threading.Event(), threading.Event()
        compile_source = Job.compile

        def hold_result(job, text, engine):
            result = compile_source(job, text, engine)
            ready.set()
            resume.wait(30)
            return result

        with (
            patch.object(Job, "compile", hold_result),
            ThreadPoolExecutor(max_workers=1) as pool,
        ):
            pending = pool.submit(self.client.post, url + "/compile", json={"rev": 1})
            try:
                self.assertTrue(ready.wait(120))
                edited = self.client.put(url, json={**first, "source": new})
                self.assertEqual(edited.json()["rev"], 2)
            finally:
                resume.set()
            self.assertTrue(pending.result().json()["ok"])
        current = self.client.get(url).json()
        self.assertEqual((current["rev"], current["built"]), (2, 1))
        self.assertEqual(current["source"], new)
        self.assertEqual(self.client.get(url + "/pdf/2").status_code, 404)
        pdf = read_pdf(self.client.get(url + "/pdf/1").content)
        self.assertIn("First", pdf.pages[0].extract_text())

    def test_compile_and_export(self):
        sample = (ROOT / "fixtures/number-theory.tex").read_text("utf-8")
        made = self.client.post(
            "/api/documents",
            json={"name": "A & B", "engine": "pdflatex", "source": sample},
        ).json()
        url = "/api/documents/" + made["id"]
        report = self.client.post(url + "/compile", json={"rev": 1}).json()
        self.assertTrue(report["ok"], report["summary"])
        data = self.client.get(url + "/pdf/1").content
        for i in range(5):
            self.assertEqual(self.client.get(url + "/pdf/1").content, data)
        pdf = read_pdf(data)
        self.assertEqual(len(pdf.pages), 1)
        text = pdf.pages[0].extract_text().replace("ﬁ", "fi")
        self.assertIn("Theorem 1.1", text)
        self.assertIn("infinitely many primes", text)
        self.assertIn("evan.sty", report["log"])
        self.assertEqual(self.client.get(url).json()["source"], sample)

    def test_invalid_preserves_last_good_pdf(self):
        broken = "\\documentclass{article}\n\\begin{document}\n\\BadMathCommand\n\\end{document}"
        before = self.client.get(self.url + "/pdf/1").content
        self.client.put(
            self.url, json={**self.doc, "source": broken, "engine": "pdflatex"}
        )
        report = self.client.post(self.url + "/compile", json={"rev": 2}).json()
        self.assertFalse(report["ok"])
        self.assertEqual(report["line"], 3, report["summary"])
        self.assertEqual(before, self.client.get(self.url + "/pdf/1").content)
        self.assertEqual(self.client.get(self.url + "/pdf/2").status_code, 404)

    def test_unresolved_reference(self):
        result = Job().compile(
            r"\documentclass{article}\begin{document}\ref{missing}\end{document}",
            "pdflatex",
        )
        self.assertIsNone(result.pdf)
        self.assertIn("Unresolved", result.summary)

    def test_native_diagrams_and_references(self):
        sample = (ROOT / "fixtures/showcase.tex").read_text("utf-8")
        result = Job().compile(sample, "lualatex")
        self.assertIsNotNone(result.pdf, result.summary)
        self.assertIn("$ asy -safe", result.log)
        self.assertIn("main-1.pdf", result.log)
        self.assertEqual(result.warnings, ())
        pdf = read_pdf(result.pdf)
        self.assertEqual(len(pdf.pages), 2)
        first, second = pdf.pages
        self.assertGreater(len(first.get_contents().get_data()), 5000)
        self.assertIn("/XObject", second["/Resources"])
        self.assertTrue(second.get("/Annots"))
        text = second.extract_text()
        self.assertIn("Theorem 1.2", text)
        self.assertIn("Lemma 2.1", text)
        self.assertIn("Solution 1.3", text)
        self.assertNotIn("??", text)
        self.assertAlmostEqual(float(first.mediabox.width), 595.276, places=1)


if __name__ == "__main__":
    unittest.main()
