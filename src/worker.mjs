import {
  MCP_ENDPOINT,
  REPO_URL,
  SERVER_CARD_URL,
  SERVER_DESCRIPTION,
  SERVER_NAME,
  SERVER_TITLE,
  SITE_URL,
} from "./catalog.mjs";
import {
  DEFAULT_PROTOCOL_VERSION,
  MCP_TOOLS,
  getServerCard,
  handleJsonRpcItem,
  negotiateProtocolVersion,
} from "./core.mjs";

const MAX_BODY_BYTES = 65_536;
const MAX_BATCH_SIZE = 20;
const DEFAULT_RATE_LIMIT_PER_MIN = 120;
const RATE_WINDOW_MS = 60_000;

const MCP_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "MCP-Protocol-Version, Mcp-Session-Id",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "X-Robots-Tag": "noindex",
};

const ipRateBuckets = new Map();

export function __resetRateLimitStateForTests() {
  ipRateBuckets.clear();
}

function parsePositiveInt(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

function checkRateLimit(request, env, now = Date.now()) {
  const limit = parsePositiveInt(env?.MCP_RATE_LIMIT_PER_MIN, DEFAULT_RATE_LIMIT_PER_MIN);
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "anonymous";

  if (ipRateBuckets.size > 4096) {
    for (const [key, entry] of ipRateBuckets) {
      if (now >= entry.resetAt) ipRateBuckets.delete(key);
    }
  }

  const existing = ipRateBuckets.get(ip);
  if (!existing || now >= existing.resetAt) {
    const entry = { count: 1, resetAt: now + RATE_WINDOW_MS };
    ipRateBuckets.set(ip, entry);
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetSec: Math.ceil(RATE_WINDOW_MS / 1000),
    };
  }

  existing.count += 1;
  const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  if (existing.count > limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetSec: retryAfterSec,
    };
  }

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - existing.count),
    resetSec: retryAfterSec,
  };
}

function jsonResponse(body, status = 200, protocolVersion = DEFAULT_PROTOCOL_VERSION, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "MCP-Protocol-Version": protocolVersion,
      ...MCP_CORS_HEADERS,
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHumanInfoHtml() {
  const toolRows = MCP_TOOLS.map(
    (t) =>
      `<tr><td><code>${escapeHtml(t.name)}</code></td><td>${escapeHtml(t.title)}</td></tr>`
  ).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${escapeHtml(SERVER_TITLE)} MCP Server — Streamable HTTP Endpoint</title>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #181424; background: #fbf9ff; }
    @media (prefers-color-scheme: dark) { body { color: #f4f4f5; background: #0f0b1a; } .card { background: #1a1428; border-color: #2f2547; } pre { background: #120d1d; border-color: #2f2547; } a { color: #c4b5fd; } }
    .card { background: #fff; border: 1px solid #e6defa; border-radius: 14px; padding: 24px; margin-bottom: 20px; }
    h1 { margin: 0 0 8px; font-size: 1.6rem; }
    h2 { margin: 20px 0 8px; font-size: 1.1rem; }
    p { margin: 0 0 12px; color: #5b556b; }
    @media (prefers-color-scheme: dark) { p { color: #b8b0cc; } }
    pre { background: #f3eeff; border: 1px solid #e6defa; border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.88rem; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e6defa; font-size: 0.92rem; }
    @media (prefers-color-scheme: dark) { th, td { border-color: #2f2547; } }
    .links { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
    .btn { display: inline-block; padding: 9px 15px; border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 0.92rem; border: 1px solid #6d28d9; color: #fff; background: #6d28d9; }
    .btn-alt { background: transparent; color: #6d28d9; border-color: #6d28d9; }
    @media (prefers-color-scheme: dark) { .btn { background: #8b5cf6; color: #0f0b1a; border-color: #8b5cf6; } .btn-alt { background: transparent; color: #c4b5fd; border-color: #c4b5fd; } }
  </style>
</head>
<body>
  <div class="card">
    <h1>${escapeHtml(SERVER_TITLE)} Remote MCP Server</h1>
    <p>${escapeHtml(SERVER_DESCRIPTION)}</p>
    <p><strong>Registry Name:</strong> <code>${escapeHtml(SERVER_NAME)}</code> · <strong>Auth:</strong> None required (zero-auth, read-only, deterministic)</p>
    <div class="links">
      <a class="btn" href="${escapeHtml(SITE_URL)}/">Open PSLMirror Free Test</a>
      <a class="btn btn-alt" href="${escapeHtml(SITE_URL)}/tools/psl-scale">1-8 PSL Scale Chart</a>
      <a class="btn btn-alt" href="${escapeHtml(REPO_URL)}">GitHub Repository</a>
      <a class="btn btn-alt" href="${escapeHtml(SERVER_CARD_URL)}">Server Card JSON</a>
    </div>
  </div>
  <div class="card">
    <h2>Quick Connect (Streamable HTTP)</h2>
    <pre><code>claude mcp add --transport http pslmirror ${escapeHtml(MCP_ENDPOINT)}</code></pre>
    <pre><code>{
  "mcpServers": {
    "pslmirror": {
      "url": "${escapeHtml(MCP_ENDPOINT)}"
    }
  }
}</code></pre>
    <h2>Exposed Tools (${MCP_TOOLS.length})</h2>
    <table>
      <thead><tr><th>Tool</th><th>Purpose</th></tr></thead>
      <tbody>${toolRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

function isMcpEndpointPath(pathname) {
  return (
    pathname === "/api/mcp" ||
    pathname === "/api/mcp/" ||
    pathname === "/mcp" ||
    pathname === "/mcp/"
  );
}

function isGlamaClaimPath(pathname) {
  return (
    pathname === "/.well-known/glama.json" ||
    pathname === "/mcp/.well-known/glama.json" ||
    pathname === "/api/mcp/.well-known/glama.json"
  );
}

export async function handleMcpRequest(request, env = {}) {
  const startedAt = Date.now();
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  if (isGlamaClaimPath(pathname)) {
    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...MCP_CORS_HEADERS, ...SECURITY_HEADERS } });
    }
    const claim = typeof env?.GLAMA_CLAIM_TOKEN === "string" ? env.GLAMA_CLAIM_TOKEN.trim() : "";
    if (!claim) {
      return new Response("Not Found", { status: 404, headers: SECURITY_HEADERS });
    }
    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD, OPTIONS", ...SECURITY_HEADERS },
      });
    }
    const body = JSON.stringify(
      {
        $schema: "https://glama.ai/mcp/schemas/connector.json",
        claim,
      },
      null,
      2
    );
    return new Response(method === "HEAD" ? null : `${body}\n`, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...MCP_CORS_HEADERS,
        ...SECURITY_HEADERS,
      },
    });
  }

  if (pathname === "/.well-known/mcp/server-card.json" || pathname === "/.well-known/mcp.json") {
    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...MCP_CORS_HEADERS, ...SECURITY_HEADERS } });
    }
    if (method !== "GET" && method !== "HEAD") {
      return jsonResponse({ error: "Method Not Allowed" }, 405, DEFAULT_PROTOCOL_VERSION, {
        Allow: "GET, HEAD, OPTIONS",
      });
    }
    return new Response(method === "HEAD" ? null : JSON.stringify(getServerCard(), null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...MCP_CORS_HEADERS,
        ...SECURITY_HEADERS,
      },
    });
  }

  if (pathname === "/.well-known/mcp-registry-auth") {
    const proof = typeof env?.MCP_REGISTRY_AUTH === "string" ? env.MCP_REGISTRY_AUTH.trim() : "";
    if (!proof) {
      return new Response("Not Found", { status: 404, headers: SECURITY_HEADERS });
    }
    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD", ...SECURITY_HEADERS },
      });
    }
    return new Response(method === "HEAD" ? null : `${proof}\n`, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        ...SECURITY_HEADERS,
      },
    });
  }

  if (!isMcpEndpointPath(pathname)) {
    return null;
  }

  const headerVersion = request.headers.get("MCP-Protocol-Version");
  const protocolVersion = negotiateProtocolVersion(headerVersion);

  if (method === "OPTIONS" || method === "DELETE") {
    return new Response(null, {
      status: 204,
      headers: {
        "MCP-Protocol-Version": protocolVersion,
        ...MCP_CORS_HEADERS,
        ...SECURITY_HEADERS,
      },
    });
  }

  if (method === "GET") {
    const accept = (request.headers.get("Accept") || "").toLowerCase();
    // Per MCP Streamable HTTP spec, stateless servers without server-initiated SSE return 405.
    if (accept.includes("text/event-stream") && !accept.includes("application/json")) {
      return new Response(null, {
        status: 405,
        headers: {
          Allow: "POST, OPTIONS, DELETE",
          "MCP-Protocol-Version": protocolVersion,
          ...MCP_CORS_HEADERS,
          ...SECURITY_HEADERS,
        },
      });
    }
    if (accept.includes("text/html") && !accept.includes("application/json")) {
      return new Response(renderHumanInfoHtml(), {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
          "MCP-Protocol-Version": protocolVersion,
          ...SECURITY_HEADERS,
        },
      });
    }
    return jsonResponse(getServerCard(), 200, protocolVersion);
  }

  if (method !== "POST") {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: `Unsupported HTTP method: ${method}` },
      },
      405,
      protocolVersion,
      { Allow: "GET, POST, DELETE, OPTIONS" }
    );
  }

  const rl = checkRateLimit(request, env);
  const rateHeaders = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(rl.resetSec),
  };

  if (!rl.allowed) {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32000,
          message: `Rate limit exceeded (${rl.limit} requests/minute). Please retry in ${rl.resetSec}s.`,
        },
      },
      429,
      protocolVersion,
      {
        ...rateHeaders,
        "Retry-After": String(rl.resetSec),
      }
    );
  }

  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: `Request body exceeds ${MAX_BODY_BYTES} byte limit.` },
      },
      413,
      protocolVersion,
      rateHeaders
    );
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: unable to read request body." },
      },
      400,
      protocolVersion,
      rateHeaders
    );
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: `Request body exceeds ${MAX_BODY_BYTES} byte limit.` },
      },
      413,
      protocolVersion,
      rateHeaders
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON payload." },
      },
      400,
      protocolVersion,
      rateHeaders
    );
  }

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return jsonResponse(
        {
          jsonrpc: "2.0",
          id: null,
          error: { code: -32600, message: "Invalid Request: empty JSON-RPC batch." },
        },
        400,
        protocolVersion,
        rateHeaders
      );
    }
    if (parsed.length > MAX_BATCH_SIZE) {
      return jsonResponse(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: `Invalid Request: batch size exceeds maximum of ${MAX_BATCH_SIZE}.`,
          },
        },
        400,
        protocolVersion,
        rateHeaders
      );
    }
    const responses = [];
    let activeVersion = protocolVersion;
    for (const item of parsed) {
      const outcome = await handleJsonRpcItem(item, headerVersion);
      activeVersion = outcome.protocolVersion;
      if (outcome.response !== null) {
        responses.push(outcome.response);
      }
    }
    console.log(
      JSON.stringify({
        event: "mcp_batch",
        path: pathname,
        batchSize: parsed.length,
        durationMs: Date.now() - startedAt,
      })
    );
    if (responses.length === 0) {
      return new Response(null, {
        status: 202,
        headers: {
          "MCP-Protocol-Version": activeVersion,
          ...MCP_CORS_HEADERS,
          ...SECURITY_HEADERS,
          ...rateHeaders,
        },
      });
    }
    return jsonResponse(responses, 200, activeVersion, rateHeaders);
  }

  const outcome = await handleJsonRpcItem(parsed, headerVersion);
  console.log(
    JSON.stringify({
      event: "mcp_request",
      path: pathname,
      rpcMethod: typeof parsed?.method === "string" ? parsed.method : "unknown",
      toolName:
        parsed?.method === "tools/call" && typeof parsed?.params?.name === "string"
          ? parsed.params.name
          : undefined,
      durationMs: Date.now() - startedAt,
    })
  );

  if (outcome.response === null) {
    return new Response(null, {
      status: 202,
      headers: {
        "MCP-Protocol-Version": outcome.protocolVersion,
        ...MCP_CORS_HEADERS,
        ...SECURITY_HEADERS,
        ...rateHeaders,
      },
    });
  }

  return jsonResponse(outcome.response, 200, outcome.protocolVersion, rateHeaders);
}

export default {
  async fetch(request, env) {
    const mcpRes = await handleMcpRequest(request, env);
    if (mcpRes) return mcpRes;
    return fetch(request);
  },
};
