#!/usr/bin/env node
/**
 * Cross-platform Python runner for Windows, macOS, and Linux.
 * Automatically resolves local virtualenv Python (`venv/Scripts/python.exe` vs `venv/bin/python`)
 * and falls back cleanly to system `python3` or `python` on PATH.
 */

import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function resolvePythonBin() {
  const envPy = process.env.FLOW_REELS_PYTHON;
  if (envPy && existsSync(envPy)) return envPy;

  const candidates =
    process.platform === "win32"
      ? [
          path.join(rootDir, "venv", "Scripts", "python.exe"),
          path.join(rootDir, ".venv", "Scripts", "python.exe"),
          "python",
          "py",
        ]
      : [
          path.join(rootDir, "venv", "bin", "python"),
          path.join(rootDir, ".venv", "bin", "python"),
          "python3",
          "python",
        ];

  for (const cand of candidates) {
    if (cand.includes(path.sep)) {
      if (existsSync(cand)) return cand;
    } else {
      const check = spawnSync(cand, ["--version"], { stdio: "ignore" });
      if (check.status === 0) return cand;
    }
  }

  console.error(
    "Error: Python interpreter not found. Run `npm run setup` (or install.sh / install.ps1) first."
  );
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: node scripts/run-py.mjs <script.py> [args...]");
  process.exit(1);
}

const pyBin = resolvePythonBin();
const res = spawnSync(pyBin, args, {
  cwd: rootDir,
  stdio: "inherit",
  env: process.env,
});

if (res.error) {
  console.error(res.error.message);
  process.exit(1);
}
process.exit(res.status ?? 0);
