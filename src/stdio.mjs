#!/usr/bin/env node
import readline from "node:readline";
import { handleJsonRpcItem } from "./core.mjs";

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function writeJson(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

let queue = Promise.resolve();

async function processLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    writeJson({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error: invalid JSON input." },
    });
    return;
  }

  if (Array.isArray(parsed)) {
    const responses = [];
    for (const item of parsed) {
      const outcome = await handleJsonRpcItem(item, null);
      if (outcome.response !== null) responses.push(outcome.response);
    }
    if (responses.length > 0) writeJson(responses);
    return;
  }

  const outcome = await handleJsonRpcItem(parsed, null);
  if (outcome.response !== null) {
    writeJson(outcome.response);
  }
}

rl.on("line", (line) => {
  queue = queue.then(() => processLine(line)).catch((err) => {
    writeJson({
      jsonrpc: "2.0",
      id: null,
      error: {
        code: -32603,
        message: err instanceof Error ? err.message : "Internal MCP server error.",
      },
    });
  });
});

rl.on("close", () => {
  queue.finally(() => {
    process.exit(0);
  });
});
