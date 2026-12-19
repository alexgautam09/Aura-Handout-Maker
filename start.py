"""Launch Aura Handout Maker on this computer only."""

import argparse
import os
import shutil
import socket
import threading
import webbrowser
from pathlib import Path


def find_windows_tools():
    if os.name != "nt":
        return
    program = Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
    local = Path(os.getenv("LOCALAPPDATA", str(Path.home()))) / "Programs"
    texlive = Path(os.environ.get("SystemDrive", "C:") + "/texlive")
    candidates = [
        *sorted(texlive.glob("*/bin/windows"), reverse=True),
        program / "MiKTeX" / "miktex" / "bin" / "x64",
        local / "MiKTeX" / "miktex" / "bin" / "x64",
        program / "Asymptote",
        local / "Asymptote",
        texlive.parent / "Strawberry" / "perl" / "bin",
    ]
    os.environ["PATH"] += "".join(os.pathsep + str(p) for p in candidates if p.is_dir())


def main():
    import uvicorn

    from aura.server import make_app

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument(
        "--host", default="127.0.0.1",
        help="Bind address (use 0.0.0.0 only in a private, authenticated Codespace).",
    )
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Compile both diagnostic handouts without opening the library.",
    )
    options = parser.parse_args()
    find_windows_tools()
    for tool in ["latexmk", "lualatex", "pdflatex", "asy"]:
        print(tool, shutil.which(tool) or "not found")
    if options.check:
        from aura.compiler import ROOT, Job

        failed = False
        for name, engine in (("number-theory", "pdflatex"), ("showcase", "lualatex")):
            print(f"Checking {name}.tex with {engine}...", flush=True)
            sample = (ROOT / "fixtures" / (name + ".tex")).read_text("utf-8")
            result = Job().compile(sample, engine)
            print(result.summary, f"({result.elapsed} s)")
            if not result.pdf:
                failed = True
                print(result.log[-3000:])
        raise SystemExit(1 if failed else 0)
    app = make_app()
    with socket.socket() as sock:
        sock.bind((options.host, options.port))
        sock.listen()
        display_host = "127.0.0.1" if options.host == "0.0.0.0" else options.host
        url = f"http://{display_host}:{sock.getsockname()[1]}"
        print("Aura Handout Maker", url, flush=True)
        if not options.no_browser:
            threading.Timer(0.6, webbrowser.open, args=(url,)).start()
        uvicorn.Server(uvicorn.Config(app, log_level="warning", access_log=False)).run(
            sockets=[sock]
        )


if __name__ == "__main__":
    main()
