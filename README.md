# PSLMirror MCP Server (`com.pslmirror/psl-rating-lab`)

[![License: MIT](https://img.shields.io/badge/License-MIT-6d28d9.svg)](./LICENSE)
[![MCP Protocol](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%26%20stdio-181424.svg)](https://pslmirror.com/api/mcp)

Official **zero-dependency** Model Context Protocol (MCP) server for [PSLMirror](https://pslmirror.com/) — calibrated **1–8 PSL bell-curve** score conversion (4.0 = true everyday average), deterministic 2D facial proportion & symmetry analysis, portrait photo optical QA audits, strictly non-surgical Softmaxx roadmap planning, and a transparent 7-tool PSL rating alternatives comparison.

- **Website:** [https://pslmirror.com/](https://pslmirror.com/)
- **Remote Endpoint (Streamable HTTP, Zero Auth):** `https://pslmirror.com/api/mcp`
- **SEP-2127 Discovery Card:** [https://pslmirror.com/.well-known/mcp/server-card.json](https://pslmirror.com/.well-known/mcp/server-card.json)
- **Server Name:** `com.pslmirror/psl-rating-lab` (see [`server.json`](./server.json))
- **Authentication:** None required (free, stateless, deterministic, read-only, rate-limited at 120 req/min per IP)
- **Runtime:** Zero external npm dependencies (runs on Cloudflare Workers, Node.js >= 18 `stdio`, or Docker)

---

## Quick Connect (Remote Streamable HTTP)

### Claude Code

```bash
claude mcp add --transport http pslmirror https://pslmirror.com/api/mcp
```

### Cursor / Windsurf (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "pslmirror": {
      "url": "https://pslmirror.com/api/mcp"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "pslmirror": {
      "type": "http",
      "url": "https://pslmirror.com/api/mcp"
    }
  }
}
```

### Claude Desktop / Claude.ai

- **Claude.ai / Claude Desktop Custom Connector:** paste `https://pslmirror.com/api/mcp` directly (no API key or OAuth required).
- **Or via `claude_desktop_config.json`:**

```json
{
  "mcpServers": {
    "pslmirror": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://pslmirror.com/api/mcp"]
    }
  }
}
```

### Verify Live Endpoint with `curl`

```bash
curl -sS -X POST https://pslmirror.com/api/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "convert_psl_score",
      "arguments": {
        "psl_score": 5.25,
        "sex": "female"
      }
    }
  }'
```

---

## Run Locally (`stdio` or Docker)

### Node.js (`stdio`, zero `npm install` needed)

```bash
git clone https://github.com/guaguaguaxia/pslmirror-mcp.git
cd pslmirror-mcp
node src/stdio.mjs
```

Configure in any local stdio MCP client:

```json
{
  "mcpServers": {
    "pslmirror-local": {
      "command": "node",
      "args": ["/path/to/pslmirror-mcp/src/stdio.mjs"]
    }
  }
}
```

### Docker (`stdio`)

```bash
docker build -t pslmirror-mcp .
docker run --rm -i pslmirror-mcp
```

---

## Capabilities

### Tools (6, all read-only, deterministic & idempotent)

| Tool | Purpose |
| :--- | :--- |
| `convert_psl_score` | Bidirectionally convert between the classic 1–8 PSL bell curve (`4.0 = true everyday average`) and casual 1–10 ratings, returning Women (`Sub3`, `LTB`, `MTB`, `HTB`, `Stacylite`, `Stacy`, `True Eve`) or Men (`Sub3`, `LTN`, `MTN`, `HTN`, `Chadlite`, `Chad`, `True Adam`) tier labels, estimated percentile, z-score, and calibration signals. |
| `analyze_facial_proportions` | Analyze 2D front-facing ratios or normalized `0–100` landmark coordinates (vertical facial thirds, bilateral symmetry %, FWHR, jaw-to-cheek taper, interpupillary eye spacing ratio, and canthal tilt degrees) against sex-calibrated harmony benchmarks, identifying Halo Traits vs. Bottlenecks. |
| `audit_photo_setup` | Pre-flight portrait optical QA matching PSLMirror's Photo Quality & Confidence Read — evaluates focal length/camera mode, distance, lighting direction, head yaw/pitch, expression, and forehead visibility to estimate `good`/`fair`/`poor` quality, confidence %, expected `±0.25–0.75` PSL noise, and retake steps. |
| `build_softmaxx_roadmap` | Generate an ROI-ranked, strictly non-surgical Softmaxx improvement plan (portrait optics, face-proportioned haircut & brow framing, skincare/SPF, facial leanness/de-bloating, and posture) tailored to weak pillars, bottlenecks, and timeframe. |
| `compare_psl_tools` | Transparent side-by-side matrix of 7 popular PSL rating platforms (`PSLMirror`, `PSL Meter`, `FreePSL`, `pslrating.me`, `Symmi`, `Overchat AI`, `The Face Report`) ranked by free daily quota, photo privacy, zero-subscription pricing, or geometry focus. |
| `list_pslmirror_resources` | Browse PSLMirror's web tools, calibration methodology guides, one-time Stripe 5D report packs, and privacy/refund policies. |

### Resources (3)

- `pslmirror://reference/psl-scale-chart` — Structured JSON reference of all 7 classic 1–8 PSL bands (Women & Men tier labels), 1–10 equivalents, and the 5 scored facial dimensions.
- `pslmirror://guides/softmaxx-playbook` — Non-surgical Softmaxx & portrait photography standardization playbook in Markdown.
- `pslmirror://pricing/packs` — Structured JSON reference for PSLMirror's 3 free daily UTC scans (no sign-up), one-time Stripe 5D report packs ($4.99 / $7.99), 3-friend unlock, EXIF stripping, and 24-hour auto-deletion.

### Prompts (2)

- `interpret-psl-score` — Translate a 1–8 or 1–10 rating onto the calibrated bell curve, check portrait optics for score noise, and explain realistic next steps.
- `design-softmaxx-plan` — Audit baseline portrait setup and assemble a safe, strictly non-surgical 30/60/90-day Softmaxx checkpoint plan.

---

## About PSLMirror

[PSLMirror](https://pslmirror.com/) is a privacy-first online AI **psl rating** lab calibrated strictly to the classic 1–8 bell curve (`4.0 = true everyday average`):

- **Free AI Photo Test & Mirror Symmetry Lab:** Run 3 free basic [psl rating](https://pslmirror.com/) scans per UTC day (no sign-up or credit card required) with tier labels, Photo Quality & Confidence Read, interactive browser-local Left/Right Mirror Symmetry Lab, and Guess-My-Score friend challenges.
- **Interactive Scale & Methodology Guides:** Explore every Women and Men tier cutoff on the [psl scale](https://pslmirror.com/tools/psl-scale) chart, learn non-surgical habits in our [psl looksmaxxing](https://pslmirror.com/tools/psl-looksmaxxing) guide, review peer-reviewed AI calibration evidence in [is psl rating accurate](https://pslmirror.com/tools/psl-rating-accuracy), and compare platforms in our 7-tool [psl rating alternatives](https://pslmirror.com/tools/psl-rating-alternatives) guide.
- **Transparent One-Time Pricing & Photo Privacy:** View optional one-time Stripe 5-Dimension report packs ($4.99 single / $7.99 3-pack, zero subscriptions, never-expiring credits, auto-refunds on failed scans) on [psl rating report pricing](https://pslmirror.com/pricing). Before upload, browser HTML5 `<canvas>` automatically strips EXIF GPS/device metadata and servers auto-delete uploaded photos within 24 hours — see our [Privacy Policy](https://pslmirror.com/privacy) and [Refund Policy](https://pslmirror.com/refund).

---

## Development & Testing

```bash
npm run build
npm test
```

## Security & Privacy

- 100% deterministic, read-only, and stateless: accepts no user photos, stores no personal data, and makes no outbound network requests.
- Strictly 18+ adult scope and strictly non-surgical presentation guidance.
- Bounded JSON-RPC 2.0 request bodies (64 KB max, max batch size 20) and per-IP rate limiting (120 req/min).

## Support & Links

- **Homepage:** [https://pslmirror.com/](https://pslmirror.com/)
- **Pricing:** [https://pslmirror.com/pricing](https://pslmirror.com/pricing)
- **Contact:** support@pslmirror.com ([https://pslmirror.com/contact](https://pslmirror.com/contact))
