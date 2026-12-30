import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  analyzeFacialProportions,
  auditPhotoSetup,
  buildSoftmaxxRoadmap,
  comparePslTools,
  convertPslScore,
  pslToTen,
  tenToPsl,
} from "../src/analysis.mjs";
import { MCP_TOOLS, handleJsonRpcItem } from "../src/core.mjs";
import worker, { __resetRateLimitStateForTests, handleMcpRequest } from "../src/worker.mjs";

const STDIO_PATH = fileURLToPath(new URL("../src/stdio.mjs", import.meta.url));

function makeRpcRequest(body, headers = {}, path = "/api/mcp") {
  return new Request(`https://pslmirror.com${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("PSLMirror calibration & analysis helpers", () => {
  it("maps classic 1-8 PSL scores accurately to 1-10 equivalents and back", () => {
    assert.equal(pslToTen(4.0), 5.5);
    assert.equal(pslToTen(8.0), 10.0);
    assert.equal(pslToTen(1.0), 1.0);

    const inv = tenToPsl(5.5);
    assert.equal(inv.quarterStepPsl, 4.0);

    const female = convertPslScore({ pslScore: 5.25, sex: "female" });
    assert.equal(female.tier.code, "HTB");
    assert.equal(female.tenScaleEquivalent, 6.9);
    assert.ok(female.bellCurveModel.estimatedPercentile > 85);

    const male = convertPslScore({ tenScaleScore: 8.5, sex: "male" });
    assert.equal(male.sourceScale, "casual_1_to_10");
    assert.equal(male.tier.code, "Chadlite");
  });

  it("analyzes facial proportions from ratios and landmarks", () => {
    const res = analyzeFacialProportions({
      sex: "female",
      upper_third_pct: 33,
      middle_third_pct: 34,
      lower_third_pct: 33,
      fwhr: 1.82,
      jaw_to_cheek_ratio: 0.75,
      eye_spacing_ratio: 0.46,
      canthal_tilt_deg: 5,
      left_right_symmetry_pct: 94,
    });
    assert.equal(res.ok, true);
    assert.equal(res.metricsAnalyzed, 6);
    assert.ok(res.haloTraits.length >= 4);
    assert.ok(res.estimatedGeometryBaselinePsl >= 5.5);

    const fromLm = analyzeFacialProportions({
      sex: "male",
      landmarks: {
        mid_x: 50,
        hair_y: 10,
        brow_y: 35,
        nose_y: 62,
        mouth_y: 74,
        chin_y: 90,
        cheek_lx: 20,
        cheek_rx: 80,
        jaw_lx: 25,
        jaw_rx: 75,
        eye_lx: 36,
        eye_ly: 40,
        eye_rx: 64,
        eye_ry: 40,
      },
    });
    assert.equal(fromLm.ok, true);
    assert.ok(fromLm.metricsAnalyzed >= 3);
  });

  it("audits portrait optical quality accurately", () => {
    const good = auditPhotoSetup({
      cameraMode: "rear_2x_portrait",
      lighting: "soft_front_daylight",
      headYawDeg: 1,
      headPitchDeg: 0,
      expression: "neutral",
      foreheadVisible: true,
    });
    assert.equal(good.photoQuality, "good");
    assert.equal(good.safeAsBaseline, true);

    const poor = auditPhotoSetup({
      cameraMode: "front_selfie_close",
      lighting: "overhead_harsh",
      headYawDeg: 12,
      expression: "wide_smile",
      foreheadVisible: false,
    });
    assert.equal(poor.photoQuality, "poor");
    assert.equal(poor.safeAsBaseline, false);
    assert.ok(poor.detectedIssues.length >= 4);
  });

  it("builds prioritized non-surgical Softmaxx roadmaps and compares 7 tools", () => {
    const plan = buildSoftmaxxRoadmap({
      currentPsl: 4.5,
      sex: "male",
      weakPillars: ["bone_structure", "presentation"],
      bottlenecks: ["facial_puffiness", "wide_angle_photos"],
    });
    assert.ok(plan.roadmap.length >= 4);
    assert.match(plan.scope, /non-surgical/i);

    const cmp = comparePslTools({ priority: "free_daily_quota" });
    assert.equal(cmp.totalCompared, 7);
    assert.equal(cmp.tools[0].name, "PSLMirror");
  });
});

describe("MCP JSON-RPC 2.0 core protocol", () => {
  it("handles initialize, ping, tools/list, tools/call, resources/read, and prompts/get", async () => {
    const init = await handleJsonRpcItem({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-11-25" },
    });
    assert.equal(init.protocolVersion, "2025-11-25");
    assert.equal(init.response.result.serverInfo.name, "com.pslmirror/psl-rating-lab");

    const toolsList = await handleJsonRpcItem({ jsonrpc: "2.0", id: 2, method: "tools/list" });
    assert.equal(toolsList.response.result.tools.length, MCP_TOOLS.length);

    const callRes = await handleJsonRpcItem({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "list_pslmirror_resources", arguments: { category: "all" } },
    });
    assert.equal(callRes.response.result.isError, false);
    assert.ok(callRes.response.result.structuredContent.totalResources >= 8);

    const readRes = await handleJsonRpcItem({
      jsonrpc: "2.0",
      id: 4,
      method: "resources/read",
      params: { uri: "pslmirror://reference/psl-scale-chart" },
    });
    assert.equal(readRes.response.result.contents[0].mimeType, "application/json");

    const promptRes = await handleJsonRpcItem({
      jsonrpc: "2.0",
      id: 5,
      method: "prompts/get",
      params: { name: "interpret-psl-score", arguments: { score: "5.25", scale: "1-8", sex: "female" } },
    });
    assert.ok(promptRes.response.result.messages[0].content.text.includes("convert_psl_score"));
  });
});

describe("Cloudflare Worker Streamable HTTP transport", () => {
  it("serves SEP-2127 server card, human HTML, 405 for SSE GET, and Glama claim endpoint", async () => {
    __resetRateLimitStateForTests();

    const cardRes = await handleMcpRequest(
      new Request("https://pslmirror.com/.well-known/mcp/server-card.json")
    );
    assert.equal(cardRes.status, 200);
    const card = await cardRes.json();
    assert.equal(card.name, "com.pslmirror/psl-rating-lab");
    assert.equal(card.capabilities.tools.length, 6);

    const htmlRes = await handleMcpRequest(
      new Request("https://pslmirror.com/api/mcp", {
        headers: { Accept: "text/html" },
      })
    );
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /PSLMirror Remote MCP Server/);

    const sseRes = await handleMcpRequest(
      new Request("https://pslmirror.com/api/mcp", {
        headers: { Accept: "text/event-stream" },
      })
    );
    assert.equal(sseRes.status, 405);

    const glamaMissing = await handleMcpRequest(
      new Request("https://pslmirror.com/.well-known/glama.json")
    );
    assert.equal(glamaMissing.status, 404);

    const glamaPresent = await handleMcpRequest(
      new Request("https://pslmirror.com/mcp/.well-known/glama.json"),
      { GLAMA_CLAIM_TOKEN: "glama_claim_test_token" }
    );
    assert.equal(glamaPresent.status, 200);
    const glamaJson = await glamaPresent.json();
    assert.equal(glamaJson.claim, "glama_claim_test_token");
  });

  it("handles POST JSON-RPC calls, notifications (202), and rate limiting (429)", async () => {
    __resetRateLimitStateForTests();

    const postRes = await worker.fetch(
      makeRpcRequest({
        jsonrpc: "2.0",
        id: 10,
        method: "tools/call",
        params: { name: "convert_psl_score", arguments: { psl_score: 5.5, sex: "male" } },
      }),
      { MCP_RATE_LIMIT_PER_MIN: "2" }
    );
    assert.equal(postRes.status, 200);
    const body = await postRes.json();
    assert.equal(body.result.structuredContent.tier.code, "HTN");

    const notifRes = await worker.fetch(
      makeRpcRequest({ jsonrpc: "2.0", method: "notifications/initialized" }),
      { MCP_RATE_LIMIT_PER_MIN: "2" }
    );
    assert.equal(notifRes.status, 202);

    const limitedRes = await worker.fetch(
      makeRpcRequest({ jsonrpc: "2.0", id: 11, method: "ping" }),
      { MCP_RATE_LIMIT_PER_MIN: "2" }
    );
    assert.equal(limitedRes.status, 429);
  });
});

describe("Local stdio MCP transport", () => {
  it("responds to initialize and tools/list over stdin/stdout", async () => {
    const child = spawn(process.execPath, [STDIO_PATH], { stdio: ["pipe", "pipe", "pipe"] });
    const lines = [];
    let buffer = "";
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const parts = buffer.split("\n");
      buffer = parts.pop() || "";
      for (const line of parts) {
        if (line.trim()) lines.push(JSON.parse(line));
      }
    });

    child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }) +
        "\n"
    );
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }) + "\n");
    child.stdin.end();

    await new Promise((resolve, reject) => {
      child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
      child.on("error", reject);
    });

    assert.equal(lines.length, 2);
    assert.equal(lines[0].result.serverInfo.name, "com.pslmirror/psl-rating-lab");
    assert.equal(lines[1].result.tools.length, 6);
  });
});
