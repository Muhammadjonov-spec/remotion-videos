/**
 * Stdio MCP smoke test verifying initialize -> tools/list -> list_animation_styles
 * against compiled dist/mcp/server.js.
 */

import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const serverEntry = path.join(rootDir, "dist", "src", "mcp", "server.js");

const child = spawn(process.execPath, [serverEntry], {
  cwd: rootDir,
  stdio: ["pipe", "pipe", "pipe"],
});

let stderrLog = "";
child.stderr.on("data", (d) => {
  stderrLog += d.toString("utf-8");
});

let buffer = "";
const responses = new Map();

child.stdout.on("data", (chunk) => {
  buffer += chunk.toString("utf-8");
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop() ?? "";
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const msg = JSON.parse(line);
      if (msg.id !== undefined) responses.set(msg.id, msg);
    } catch {
      // ignore non-JSON debug output
    }
  }
});

function send(msg) {
  child.stdin.write(JSON.stringify(msg) + "\n");
}

async function waitForId(id, timeoutMs = 6000) {
  const start = Date.now();
  while (!responses.has(id)) {
    if (Date.now() - start > timeoutMs) {
      throw new Error(`Timed out waiting for MCP response id=${id}. stderr=${stderrLog}`);
    }
    await new Promise((r) => setTimeout(r, 40));
  }
  return responses.get(id);
}

try {
  send({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "mcp-smoke-test", version: "1.0.0" },
    },
  });
  const initRes = await waitForId(1);
  assert.equal(initRes.result?.serverInfo?.name, "remotion-videos");

  send({ jsonrpc: "2.0", method: "notifications/initialized" });
  send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  const listRes = await waitForId(2);
  const toolNames = (listRes.result?.tools || []).map((t) => t.name);
  for (const reqTool of [
    "list_animation_styles",
    "master_voice_audio",
    "create_episode_manifest",
    "render_verification_stills",
    "render_final_reel",
  ]) {
    assert.ok(toolNames.includes(reqTool), `Missing expected MCP tool: ${reqTool}`);
  }

  send({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "list_animation_styles", arguments: {} },
  });
  const callRes = await waitForId(3);
  const payload = JSON.parse(callRes.result.content[0].text);
  assert.equal(payload.success, true);
  assert.equal(payload.count, 10);

  console.log(`MCP SMOKE PASSED: ${toolNames.length} tools, ${payload.count} animation styles verified.`);
} finally {
  child.kill();
}
