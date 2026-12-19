"""Package only the distributable application and documentation."""

from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "output"
FILES = [
    "README.md",
    "AGENTS.md",
    "ARCHITECTURE.md",
    "PLANS.md",
    "STYLE_GUIDE.md",
    "REFERENCES.md",
    "IMPLEMENTATION_STATUS.md",
    ".gitattributes",
    ".gitignore",
    "requirements.txt",
    "requirements-dev.txt",
    "Start Aura Handout Maker.cmd",
    "start.py",
    "references/evan.sty",
    "references/REFERENCE_BRIEF.md",
    "frontend/package.json",
    "frontend/package-lock.json",
    "frontend/tsconfig.json",
    "frontend/index.html",
    "frontend/vite.config.ts",
]
DIRS = [
    "aura",
    "fixtures",
    "notices",
    "frontend/public",
    "frontend/src",
    "tests",
    "scripts",
]


def release():
    DIST.mkdir(exist_ok=True)
    assert (ROOT / "aura/static/index.html").exists()
    style = (ROOT / "references/evan.sty").read_bytes()
    for source in (ROOT / "fixtures").glob("*.tex"):
        pdf = source.with_suffix(".pdf").read_bytes()
        digest = sha256(source.read_bytes() + style + pdf).hexdigest()
        if source.with_suffix(".sha256").read_text().strip() != digest:
            raise ValueError(
                f"Rebuild and verify the fixture {source.name} before packaging."
            )
    files = [ROOT / f for f in FILES]
    for directory in DIRS:
        files.extend(
            p
            for p in sorted((ROOT / directory).rglob("*"))
            if p.is_file() and "__pycache__" not in p.parts and p.suffix != ".pyc"
        )
    target = DIST / "Aura-Handout-Maker.zip"
    with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=9) as z:
        for p in files:
            z.write(p, "Aura Handout Maker/" + p.relative_to(ROOT).as_posix())
    with ZipFile(target) as z:
        assert z.testzip() is None
    (DIST / "Counting-in-Two-Directions.pdf").write_bytes(
        (ROOT / "fixtures/showcase.pdf").read_bytes()
    )
    print(f"{target.name} contains {len(files)} files.")


if __name__ == "__main__":
    release()
