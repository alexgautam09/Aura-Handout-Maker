#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ -z "${CODESPACE_NAME:-}" ]]; then
  echo "This launcher is intended for GitHub Codespaces."
  exit 1
fi

port=8000
domain="${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
export AURA_ALLOWED_HOST="${CODESPACE_NAME}-${port}.${domain}"

# The Codespace home directory persists independently of the Git checkout.
export AURA_DATA_DIR="${AURA_DATA_DIR:-${HOME}/.local/share/Aura Handout Maker}"
mkdir -p "$AURA_DATA_DIR"

# Recover automatically if postCreateCommand did not finish or the venv is stale.
if [[ ! -x ".venv/bin/python" ]] || ! .venv/bin/python -c 'import fastapi, uvicorn, pypdf' >/dev/null 2>&1; then
  bash .devcontainer/codespaces-setup.sh
fi

# Do not launch a second copy when Codespaces retries on attach.
if curl --silent --fail "http://127.0.0.1:${port}/api/info" >/dev/null; then
  echo "Aura Handout Maker is already running on port ${port}."
  exit 0
fi

nohup .venv/bin/python start.py --host 0.0.0.0 --port "$port" --no-browser \
  >/tmp/aura-handout-maker.log 2>&1 </dev/null &

for _ in $(seq 1 90); do
  if curl --silent --fail "http://127.0.0.1:${port}/api/info" >/dev/null; then
    echo "Aura Handout Maker is ready. Port ${port} will open in your browser."
    exit 0
  fi
  sleep 1
done

echo "Aura Handout Maker did not start. Recent log output:" >&2
tail -100 /tmp/aura-handout-maker.log >&2 || true
exit 1
