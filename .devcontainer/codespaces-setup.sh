#!/usr/bin/env bash
set -euo pipefail

# Always work from the repository root, regardless of where Codespaces calls us.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is missing from the Codespaces image." >&2
  exit 1
fi

# evan.sty registers these system fonts as LuaLaTeX fallbacks. Refresh both
# Fontconfig and Luaotfload after the container image has installed them.
echo "Refreshing LuaLaTeX font database..."
fc-cache -f
if ! command -v luaotfload-tool >/dev/null 2>&1; then
  echo "luaotfload-tool is missing from the TeX Live image." >&2
  exit 1
fi
luaotfload-tool --update --force

# Compile the actual style file once during Codespaces setup. This catches
# missing fonts/packages before the user tries to compile a handout.
FONT_TEST_DIR="$(mktemp -d)"
trap 'rm -rf "$FONT_TEST_DIR"' EXIT
cat > "$FONT_TEST_DIR/font-check.tex" <<'TEX'
\documentclass{scrartcl}
\usepackage[sexy]{evan}
\begin{document}
LuaLaTeX font fallback check: mathematics $a^2+b^2=c^2$; CJK: 中文測試.
\end{document}
TEX
if ! TEXINPUTS="$ROOT/references//:${TEXINPUTS:-}" \
  lualatex -no-shell-escape -interaction=nonstopmode -halt-on-error \
    -file-line-error -output-directory="$FONT_TEST_DIR" \
    "$FONT_TEST_DIR/font-check.tex" >"$FONT_TEST_DIR/font-check.log" 2>&1; then
  echo "LuaLaTeX could not load references/evan.sty. Diagnostic output:" >&2
  tail -100 "$FONT_TEST_DIR/font-check.log" >&2 || true
  exit 1
fi
echo "LuaLaTeX and evan.sty font checks passed."

if [[ ! -x ".venv/bin/python" ]]; then
  echo "Creating Aura's Python environment..."
  python3 -m venv .venv
fi

if ! .venv/bin/python -c 'import fastapi, uvicorn, pypdf' >/dev/null 2>&1; then
  echo "Installing Aura's Python packages..."
  .venv/bin/python -m pip install --disable-pip-version-check -r requirements.txt
fi

echo "Aura Handout Maker setup is complete."
