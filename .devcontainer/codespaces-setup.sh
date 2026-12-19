#!/usr/bin/env bash
set -euo pipefail

# Always work from the repository root, regardless of where Codespaces calls us.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is missing from the Codespaces image." >&2
  exit 1
fi

if [[ ! -x ".venv/bin/python" ]]; then
  echo "Creating Aura's Python environment..."
  python3 -m venv .venv
fi

if ! .venv/bin/python -c 'import fastapi, uvicorn, pypdf' >/dev/null 2>&1; then
  echo "Installing Aura's Python packages..."
  .venv/bin/python -m pip install --disable-pip-version-check -r requirements.txt
fi

echo "Aura Handout Maker setup is complete."
