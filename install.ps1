$ErrorActionPreference = "Stop"

Write-Host "[remotion-videos] Installing Node & Python dependencies for Windows..."

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js (>= 18) is required. Install from https://nodejs.org/"
}

$pyCmd = $null
foreach ($cand in @("python", "py")) {
    if (Get-Command $cand -ErrorAction SilentlyContinue) {
        $pyCmd = $cand
        break
    }
}
if (-not $pyCmd) {
    throw "Python 3.10+ is required. Install via winget install Python.Python.3.11"
}

npm install
if (-not (Test-Path "venv")) {
    & $pyCmd -m venv venv
}

.\venv\Scripts\python.exe -m pip install --upgrade pip
.\venv\Scripts\python.exe -m pip install -r requirements.txt
node scripts\generate_minimal_sfx.js
npm run build

Write-Host "[remotion-videos] Setup complete! Run: npm run workflow:styles"
