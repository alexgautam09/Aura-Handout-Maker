"""Local compilation of trusted, single-file mathematical documents."""

from __future__ import annotations

import os
import re
import shutil
import signal
import subprocess
import tempfile
import threading
import time
from dataclasses import dataclass
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
STYLE = ROOT / "references" / "evan.sty"
ENGINES = {"lualatex": "-lualatex", "pdflatex": "-pdf"}
FLAGS = [
    "-no-shell-escape",
    "-interaction=nonstopmode",
    "-halt-on-error",
    "-file-line-error",
]
DIAGRAM = re.compile(r"main-[0-9]+\.asy")


class BuildError(Exception):
    pass


@dataclass
class Result:
    pdf: bytes | None
    log: str
    summary: str
    elapsed: float
    line: int | None = None
    warnings: tuple[str, ...] = ()


class Job:
    def __init__(self):
        self.lock = threading.Lock()
        self.process: subprocess.Popen | None = None
        self.cancelled = False
        self.messages: list[str] = []

    def cancel(self):
        with self.lock:
            self.cancelled = True
            proc = self.process
            if proc and proc.poll() is None:
                if os.name == "nt":
                    subprocess.run(
                        ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                        capture_output=True,
                        check=False,
                    )
                else:
                    try:
                        os.killpg(proc.pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass

    def _run(self, folder: Path, *args: str):
        exe = shutil.which(args[0])
        if not exe:
            raise BuildError(
                f"Missing {args[0]}. Check the installation and PATH in Settings."
            )
        env = dict(
            os.environ,
            openin_any="p",
            openout_any="p",
            shell_escape="f",
            max_print_line="1000",
        )
        self.messages.append("$ " + " ".join(args))
        with self.lock:
            if self.cancelled:
                raise BuildError("Build cancelled.")
            self.process = subprocess.Popen(
                [exe, *args[1:]],
                cwd=folder,
                env=env,
                stdin=subprocess.DEVNULL,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                start_new_session=os.name != "nt",
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
            )
        proc = self.process
        stdout, _ = proc.communicate()
        output = stdout.decode("utf-8", errors="replace")
        self.messages.append(output)
        if self.cancelled:
            raise BuildError("Build cancelled.")
        if proc.returncode:
            first = re.search(
                r"(?m)^(?:! |.*?\.(?:tex|sty|cls|asy):\d+: |.*?\.asy: \d+\.\d+: ).+",
                output,
            )
            raise BuildError(
                first[0]
                if first
                else f"{args[0]} exited with code {proc.returncode}. See the build log."
            )

    @staticmethod
    def _check_pdf(path: Path):
        if not path.is_file() or path.is_symlink():
            raise BuildError(f"No {path.name} was produced.")
        try:
            with path.open("rb") as stream:
                if len(PdfReader(stream).pages) < 1:
                    raise ValueError("Empty document")
        except Exception as exc:
            raise BuildError(f"Invalid {path.name}: {exc}") from exc

    def _typeset(self, folder: Path, source: str, engine: str):
        if engine not in ENGINES:
            raise BuildError("Unsupported engine.")
        if not STYLE.is_file():
            raise BuildError("Restore references/evan.sty before compiling.")
        (folder / "main.tex").write_bytes(source.encode("utf-8"))
        shutil.copyfile(STYLE, folder / "evan.sty")
        command = ("latexmk", "-norc", ENGINES[engine], *FLAGS, "main.tex")
        # latexmk handles references. A direct first pass avoids asking it to
        # resolve figures before their source has been generated.
        external = bool(re.search(r"\\begin\s*\{asy\}", source))
        if external:
            self._run(folder, engine, *FLAGS, "main.tex")
        else:
            self._run(folder, *command)
        figures = sorted(p for p in folder.iterdir() if DIAGRAM.fullmatch(p.name))
        for path in figures:
            self._run(
                folder, "asy", "-safe", "-noV", "-f", "pdf", "-o", path.stem, path.name
            )
            self._check_pdf(path.with_suffix(".pdf"))
        if figures or external:
            self._run(folder, *command[:2], "-g", *command[2:])
        final = (folder / "main.log").read_text("utf-8", errors="replace")
        missing = re.search(
            r"(?m)^(?:Missing character:|Package asymptote Warning:.*not found|.*occurred when .* was incomplete).*",
            final,
        )
        if missing:
            raise BuildError(missing[0])
        if re.search(
            r"There were (?:undefined references|multiply-defined labels)|Citation .*? undefined",
            final,
        ):
            raise BuildError(
                "Unresolved or duplicate references. Check labels and citations in the log."
            )
        for path in figures:
            if path.with_suffix(".pdf").name not in final:
                raise BuildError(f"Missing diagram in main document: {path.name}")
        pdf = folder / "main.pdf"
        self._check_pdf(pdf)
        warnings = tuple(
            re.findall(
                r"(?m)^(?:Overfull .+|LaTeX (?:Font )?Warning:.+|Package (?!epstopdf ).+? Warning:.+)",
                final,
            )
        )
        return pdf.read_bytes(), warnings

    def compile(self, source: str, engine: str) -> Result:
        started = time.monotonic()
        data, line, warnings = None, None, ()
        try:
            with tempfile.TemporaryDirectory(prefix="aura-handout-") as folder:
                data, warnings = self._typeset(Path(folder), source, engine)
            summary = "Compiled successfully" if not warnings else warnings[0]
        except (BuildError, OSError) as exc:
            summary = str(exc)
            data = None
            self.messages.append(summary)
            found = re.search(r"main\.tex:(\d+):", summary)
            if found:
                line = int(found[1])
        return Result(
            data,
            "\n".join(self.messages),
            summary,
            round(time.monotonic() - started, 2),
            line,
            warnings,
        )
