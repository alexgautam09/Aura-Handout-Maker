"""Headless end-to-end check with an isolated library. Run python tests/browser.py."""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def check(url, directory):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=shutil.which("chromium"), headless=True
        )
        page = browser.new_page(viewport={"width": 1360, "height": 850})
        errors = []
        outside = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def offline(route):
            if not route.request.url.startswith((url + "/", "blob:", "data:")):
                outside.append(route.request.url)
                route.abort()
            else:
                route.continue_()

        page.route("**/*", offline)
        page.set_default_timeout(30000)

        def button(name):
            return page.get_by_role("button", name=name, exact=True).first

        def click(name):
            button(name).click()

        def canvas(n):
            page.locator(f'canvas[aria-label="Compiled PDF page {n}"]').wait_for()

        def menu():
            page.locator(".docname").click()

        page.goto(url)
        canvas(1)
        click("Next page")
        canvas(2)
        click("Zoom in")
        click("Expand preview")
        click("Restore split view")
        click("Previous page")
        canvas(1)
        click("evan.sty")
        page.get_by_text("Read only", exact=True).wait_for()
        click("main.tex")
        page.locator(".outline button").nth(2).click()
        section_line = (ROOT / "fixtures/starter.tex").read_text().splitlines().index(
            r"\section{Congruences}"
        ) + 1
        expect(page.locator("footer")).to_contain_text(
            "Ln " + str(section_line) + ", Col 1"
        )
        click("Find in source")
        page.locator(".find-widget.visible").wait_for()
        page.keyboard.press("Escape")
        print("Navigation, zoom, style and find passed", flush=True)
        click("Handout library")
        click("Counting in Two Directions")
        canvas(1)
        click("Next page")
        canvas(2)
        click("Follow cross-reference")
        canvas(1)
        menu()
        click("New handout")
        page.get_by_label("Handout name").fill("Test file")
        page.get_by_label("Starting point").select_option(label="Minimal example")
        click("Create handout")
        page.get_by_text("No PDF yet", exact=True).wait_for()
        click("Settings")
        page.get_by_label("Compiler for this handout").select_option("pdflatex")
        click("Done")
        editor = page.locator(".monaco-editor").first
        editor.click()
        page.keyboard.press("Control+End")
        page.keyboard.press("Enter")
        page.keyboard.insert_text("% mathematical text retained")
        page.keyboard.press("Control+s")
        expect(page.locator(".save")).to_have_text("Saved locally")
        page.reload()
        expect(page.locator(".docname")).to_have_text("Test file")
        menu()
        with page.expect_download() as dl:
            click("Download source")
        raw = dl.value.path().read_text(encoding="utf-8")
        assert raw.endswith("% mathematical text retained"), raw
        assert "There are infinitely many primes." in raw
        click("Compile")
        expect(button("Export PDF")).to_be_enabled(timeout=240000)
        canvas(1)
        data = []
        for _ in range(2):
            with page.expect_download() as dl:
                click("Export PDF")
            f = dl.value.path()
            data.append(f.read_bytes())
            assert "Theorem 1.1" in PdfReader(f).pages[0].extract_text()
        assert data[0] == data[1]
        print(
            "Creation, save/reload, source, actual compile and repeated PDF export passed",
            flush=True,
        )
        editor.click()
        page.keyboard.press("Control+End")
        page.keyboard.insert_text(" now changed")
        expect(button("Export PDF")).to_be_disabled()
        page.locator(".outdated").wait_for()
        click("Compile")
        click("Cancel")
        expect(page.locator(".modal.log h3")).to_contain_text(
            "cancelled", timeout=30000
        )
        click("Close")
        click("Insert")
        click("Lemma")
        click("Undo")
        click("Redo")
        menu()
        page.locator("input[type=file]").set_input_files(
            {
                "name": "broken.tex",
                "mimeType": "text/plain",
                "buffer": b"\\documentclass{article}\n\\begin{document}\n\\BrokenMacro\n\\end{document}",
            }
        )
        click("Import source")
        page.get_by_text("No PDF yet", exact=True).wait_for()
        click("Compile")
        button("Go to line 3").wait_for(timeout=120000)
        click("Go to line 3")
        expect(page.locator("footer")).to_contain_text("Ln 3, Col 1")
        expect(button("Export PDF")).to_be_disabled()
        print(
            "Stale PDF, cancel, insertion controls, import and line diagnostic passed",
            flush=True,
        )
        page.set_viewport_size({"width": 390, "height": 800})
        expect(page.locator("aside")).to_have_count(0)
        click("PDF Preview")
        page.get_by_text("No PDF yet", exact=True).wait_for()
        mobile = browser.new_page(viewport={"width": 390, "height": 800})
        mobile.on("pageerror", lambda error: errors.append(str(error)))
        mobile.route("**/*", offline)
        mobile.goto(url)
        mobile.locator(".docname").click()
        mobile.get_by_role("button", name="Open handout", exact=True).click()
        mobile.get_by_role("button", name="Number Theory", exact=True).click()
        mobile.get_by_role("button", name="PDF Preview", exact=True).click()
        mobile.locator(".paper canvas").wait_for(timeout=30000)
        assert mobile.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        assert not outside, outside
        print(
            "Mobile preview, desktop console and local-only browser requests passed",
            flush=True,
        )
        browser.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="Aura Handout Maker QA ") as tmp:
        process = subprocess.Popen(
            [
                os.environ.get("AURA_TEST_PYTHON", sys.executable),
                "-u",
                "start.py",
                "--no-browser",
            ],
            cwd=ROOT,
            env=dict(os.environ, AURA_DATA_DIR=tmp),
            stdout=subprocess.PIPE,
            text=True,
        )
        try:
            for line in process.stdout:
                if line.startswith("Aura Handout Maker http"):
                    check(line.split()[-1], Path(tmp))
                    break
            else:
                raise RuntimeError("Server did not start")
        finally:
            process.terminate()
            process.wait()
