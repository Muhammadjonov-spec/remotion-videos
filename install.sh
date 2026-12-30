#!/usr/bin/env bash
set -euo pipefail

echo "[remotion-videos] Installing Node & Python dependencies for $(uname -s)..."

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js (>= 18) is required. Install from https://nodejs.org/"
  exit 1
fi

PY_BIN=""
for cand in python3 python; do
  if command -v "$cand" >/dev/null 2>&1; then
    PY_BIN="$cand"
    break
  fi
done

if [ -z "$PY_BIN" ]; then
  echo "Error: Python 3.10+ is required."
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Notice: system ffmpeg not found on PATH; Remotion compositor bundled ffmpeg will be used where available."
fi

npm install
if [ ! -d "venv" ]; then
  "$PY_BIN" -m venv venv
fi

./venv/bin/python -m pip install --upgrade pip
./venv/bin/python -m pip install -r requirements.txt
node scripts/generate_minimal_sfx.js
npm run build

echo "[remotion-videos] Setup complete! Run: npm run workflow:styles"
