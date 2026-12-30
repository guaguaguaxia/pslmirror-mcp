import {
  analyzeFacialProportions,
  auditPhotoSetup,
  buildSoftmaxxRoadmap,
  comparePslTools,
  convertPslScore,
} from "./analysis.mjs";
import {
  CONTACT_EMAIL,
  FIVE_PSL_PILLARS,
  MCP_ENDPOINT,
  PRICING_AND_PRIVACY_CATALOG,
  PSL_BANDS,
  PSLMIRROR_PAGES,
  REPO_URL,
  SERVER_DESCRIPTION,
  SERVER_ICONS,
  SERVER_NAME,
  SERVER_TITLE,
  SERVER_VERSION,
  SEX_CALIBRATION_SIGNALS,
  SITE_URL,
  SOFTMAXX_PLAYBOOK_MD,
} from "./catalog.mjs";

export const SUPPORTED_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];
export const DEFAULT_PROTOCOL_VERSION = "2025-06-18";

const READ_ONLY_LOCAL_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const MCP_TOOLS = [
  {
    name: "convert_psl_score",
    title: "Convert Classic 1-8 PSL Score & 1-10 Equivalent",
    description:
      "Bidirectionally convert between the classic 1-8 PSL bell curve (4.0 = true everyday average, 0.25 increments) and casual 1-10 face ratings. Returns Women (LTB/MTB/HTB/Stacylite/Stacy/True Eve) or Men (LTN/MTN/HTN/Chadlite/Chad/True Adam) tier labels, estimated bell-curve percentile, z-score, calibration signals, and direct PSLMirror links.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        psl_score: {
          type: "number",
          minimum: 1.0,
          maximum: 8.0,
          description:
            "Classic 1.0 to 8.0 PSL score (where 4.0 = true everyday average). Provide either psl_score or ten_scale_score.",
        },
        ten_scale_score: {
          type: "number",
          minimum: 1.0,
          maximum: 10.0,
          description:
            "Casual 1.0 to 10.0 face rating to convert back onto the strict 1-8 PSL bell curve. Used when psl_score is omitted.",
        },
        sex: {
          type: "string",
          enum: ["female", "male"],
          default: "female",
          description:
            'Tier label and calibration benchmark set ("female" or "male"). Defaults to "female".',
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
  {
    name: "analyze_facial_proportions",
    title: "Analyze 2D Facial Proportions & Symmetry Ratios",
    description:
      "Deterministic facial geometry analyzer for front-facing 2D portrait measurements or normalized landmarks (0-100 coordinates). Evaluates vertical facial thirds, bilateral symmetry %, FWHR, jaw-to-cheek taper, interpupillary eye spacing ratio, and canthal tilt degrees against sex-calibrated harmony benchmarks, surfacing Halo Traits vs. Bottlenecks.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        sex: {
          type: "string",
          enum: ["female", "male"],
          default: "female",
          description: 'Calibration reference set ("female" or "male"). Defaults to "female".',
        },
        upper_third_pct: {
          type: "number",
          minimum: 10,
          maximum: 60,
          description: "Forehead vertical third share (%) of total face height (ideal ~33.3%).",
        },
        middle_third_pct: {
          type: "number",
          minimum: 10,
          maximum: 60,
          description: "Midface vertical third share (%) from brow line to nasal base (ideal ~33.3%).",
        },
        lower_third_pct: {
          type: "number",
          minimum: 10,
          maximum: 60,
          description: "Lower vertical third share (%) from nasal base to chin (ideal ~33.3%).",
        },
        fwhr: {
          type: "number",
          minimum: 1.2,
          maximum: 2.6,
          description: "Facial width-to-height ratio (bizygomatic width / brow-to-upper-lip height).",
        },
        jaw_to_cheek_ratio: {
          type: "number",
          minimum: 0.5,
          maximum: 1.15,
          description: "Bigonial jaw width divided by bizygomatic cheekbone width (e.g. 0.75 female, 0.84 male).",
        },
        eye_spacing_ratio: {
          type: "number",
          minimum: 0.3,
          maximum: 0.65,
          description: "Interpupillary distance divided by bizygomatic cheekbone width (classic window 0.44-0.48).",
        },
        canthal_tilt_deg: {
          type: "number",
          minimum: -12,
          maximum: 15,
          description: "Canthal tilt angle in degrees (positive = outer eye corner sits higher than inner corner).",
        },
        left_right_symmetry_pct: {
          type: "number",
          minimum: 50,
          maximum: 100,
          description: "Estimated bilateral left-to-right alignment score as a percentage (50-100).",
        },
        landmarks: {
          type: "object",
          additionalProperties: false,
          description:
            "Optional normalized 0-100% image coordinates (hair_y, brow_y, nose_y, mouth_y, chin_y, mid_x, cheek_lx, cheek_rx, jaw_lx, jaw_rx, eye_lx, eye_ly, eye_rx, eye_ry) used to compute ratios automatically.",
          properties: {
            mid_x: { type: "number", minimum: 0, maximum: 100 },
            hair_y: { type: "number", minimum: 0, maximum: 100 },
            brow_y: { type: "number", minimum: 0, maximum: 100 },
            nose_y: { type: "number", minimum: 0, maximum: 100 },
            mouth_y: { type: "number", minimum: 0, maximum: 100 },
            chin_y: { type: "number", minimum: 0, maximum: 100 },
            cheek_lx: { type: "number", minimum: 0, maximum: 100 },
            cheek_rx: { type: "number", minimum: 0, maximum: 100 },
            jaw_lx: { type: "number", minimum: 0, maximum: 100 },
            jaw_rx: { type: "number", minimum: 0, maximum: 100 },
            eye_lx: { type: "number", minimum: 0, maximum: 100 },
            eye_ly: { type: "number", minimum: 0, maximum: 100 },
            eye_rx: { type: "number", minimum: 0, maximum: 100 },
            eye_ry: { type: "number", minimum: 0, maximum: 100 },
          },
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
  {
    name: "audit_photo_setup",
    title: "Audit Portrait Photo Quality & Optical Distortion",
    description:
      "Pre-flight portrait optical quality diagnostic matching PSLMirror's Photo Quality & Confidence Read. Evaluates camera focal length, subject distance, lighting direction, head yaw/pitch, facial expression, and forehead visibility to estimate Good/Fair/Poor quality, confidence %, expected ±0.25-0.75 PSL score noise, and retake steps.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        camera_mode: {
          type: "string",
          enum: [
            "front_selfie_close",
            "front_selfie_arms_length",
            "rear_1x",
            "rear_2x_portrait",
            "dslr_50_85mm",
          ],
          default: "front_selfie_arms_length",
          description: "Camera capture mode used for the portrait.",
        },
        lens_mm: {
          type: "number",
          minimum: 12,
          maximum: 200,
          description: "Optional 35mm-equivalent focal length in millimeters (e.g. 24, 52, 85).",
        },
        distance_cm: {
          type: "number",
          minimum: 15,
          maximum: 500,
          description: "Optional camera-to-face distance in centimeters.",
        },
        lighting: {
          type: "string",
          enum: ["soft_front_daylight", "overhead_harsh", "side_shadow", "backlit", "dim_indoor"],
          default: "soft_front_daylight",
          description: "Primary lighting condition on the face.",
        },
        head_yaw_deg: {
          type: "number",
          minimum: -45,
          maximum: 45,
          default: 0,
          description: "Horizontal head turn off-axis in degrees (0 = straight ahead).",
        },
        head_pitch_deg: {
          type: "number",
          minimum: -45,
          maximum: 45,
          default: 0,
          description: "Vertical head tilt up/down in degrees (0 = eye level).",
        },
        expression: {
          type: "string",
          enum: ["neutral", "slight_smile", "wide_smile", "squinting"],
          default: "neutral",
          description: "Facial expression in the photo.",
        },
        forehead_visible: {
          type: "boolean",
          default: true,
          description: "Whether the hairline/forehead is visible (not covered by bangs/hat).",
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
  {
    name: "build_softmaxx_roadmap",
    title: "Build Non-Surgical Softmaxx Improvement Roadmap",
    description:
      "Generate a prioritized, strictly non-surgical Softmaxx roadmap grounded in PSLMirror's 5-dimension rubric (Harmony, Symmetry, Bone Structure, Dimorphism, Presentation). Ranks safe reversible presentation, grooming, skincare, facial leanness, and portrait-optics steps by ROI and timeline.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        current_psl: {
          type: "number",
          minimum: 1.0,
          maximum: 7.5,
          description: "Optional current 1-8 PSL baseline score for realistic lift context.",
        },
        sex: {
          type: "string",
          enum: ["female", "male"],
          default: "female",
          description: 'Grooming & framing calibration ("female" or "male"). Defaults to "female".',
        },
        weak_pillars: {
          type: "array",
          maxItems: 5,
          items: {
            type: "string",
            enum: ["harmony", "symmetry", "bone_structure", "dimorphism", "presentation"],
          },
          description: "Optional list of lower-scoring PSL dimensions to prioritize.",
        },
        bottlenecks: {
          type: "array",
          maxItems: 7,
          items: {
            type: "string",
            enum: [
              "facial_puffiness",
              "wide_angle_photos",
              "uneven_skin",
              "hair_framing",
              "brow_grooming",
              "under_eye_shadows",
              "posture",
            ],
          },
          description: "Optional specific visual bottlenecks to address first.",
        },
        timeframe: {
          type: "string",
          enum: ["all", "immediate", "weeks", "months"],
          default: "all",
          description: 'Filter roadmap by timeline ("all", "immediate", "weeks", or "months"). Defaults to "all".',
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
  {
    name: "compare_psl_tools",
    title: "Compare 7 PSL Rating Tools & Pricing/Privacy Models",
    description:
      "Compare 7 popular PSL rating platforms (PSLMirror, PSL Meter, FreePSL, pslrating.me, Symmi, Overchat AI, and The Face Report) across free daily quota, login requirement, one-time vs. subscription pricing, EXIF & photo retention privacy policies, and web vs. mobile App Store trade-offs.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        priority: {
          type: "string",
          enum: [
            "all",
            "free_daily_quota",
            "privacy",
            "no_subscription",
            "geometry_ratios",
            "mobile_no_app",
          ],
          default: "all",
          description: "Optional user priority used to rank matching PSL rating platforms.",
        },
        tools: {
          type: "array",
          maxItems: 7,
          items: { type: "string", minLength: 1, maxLength: 60 },
          description: 'Optional list of specific tool names to compare (e.g. ["PSLMirror", "Symmi", "FreePSL"]).',
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
  {
    name: "list_pslmirror_resources",
    title: "List PSLMirror Web Tools, Guides, Pricing & Privacy Policies",
    description:
      "Browse all live tools, guides, one-time Stripe 5D report packs, and privacy/refund documentation on https://pslmirror.com/ (3 free daily 1-8 AI scans with zero sign-up, interactive Mirror Symmetry Lab, EXIF stripping, and 24-hour auto-deletion).",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        category: {
          type: "string",
          enum: ["all", "tools", "guides", "pricing", "policies"],
          default: "all",
          description: 'Filter PSLMirror links by category ("all", "tools", "guides", "pricing", or "policies").',
        },
      },
    },
    annotations: READ_ONLY_LOCAL_ANNOTATIONS,
  },
];

export const MCP_RESOURCES = [
  {
    uri: "pslmirror://reference/psl-scale-chart",
    name: "Classic 1-8 PSL Scale Chart & Five Pillars Reference",
    description:
      "Structured JSON reference of all 7 classic 1-8 PSL bands (Women & Men tier names), 1-10 conversions, sex-specific signals, and the 5 scored facial dimensions.",
    mimeType: "application/json",
  },
  {
    uri: "pslmirror://guides/softmaxx-playbook",
    name: "Non-Surgical Softmaxx & Portrait Standardization Playbook",
    description:
      "Markdown playbook covering 1-8 bell-curve calibration, rear 2x daylight portrait standards, and 4 high-ROI non-surgical Softmaxx levers.",
    mimeType: "text/markdown",
  },
  {
    uri: "pslmirror://pricing/packs",
    name: "PSLMirror Free Tier, One-Time 5D Packs & Privacy Architecture",
    description:
      "Structured JSON breakdown of PSLMirror's 3 free daily UTC scans (no sign-up), $4.99/$7.99 one-time Stripe packs (zero subscriptions), 3-friend unlock, EXIF stripping, and 24-hour auto-deletion.",
    mimeType: "application/json",
  },
];

export const MCP_PROMPTS = [
  {
    name: "interpret-psl-score",
    title: "Interpret a PSL Score & Check Portrait Optical Noise",
    description:
      "Translate a 1-8 or 1-10 score onto the calibrated PSL bell curve, audit portrait lighting/lens conditions for ±0.25-0.75 noise, and suggest realistic next steps.",
    arguments: [
      {
        name: "score",
        description: "Numeric score reported by a tool (e.g. 5.25 on 1-8 or 7.5 on 1-10).",
        required: true,
      },
      {
        name: "scale",
        description: 'Input scale ("1-8" or "1-10"). Defaults to "1-8".',
        required: false,
      },
      {
        name: "sex",
        description: 'Calibration set ("female" or "male"). Defaults to "female".',
        required: false,
      },
    ],
  },
  {
    name: "design-softmaxx-plan",
    title: "Design a Safe Non-Surgical Softmaxx Checkpoint Plan",
    description:
      "Guided workflow to audit portrait conditions, identify high-ROI non-surgical presentation upgrades, and build a 30-to-90-day controlled retesting schedule.",
    arguments: [
      {
        name: "sex",
        description: 'Calibration set ("female" or "male"). Defaults to "female".',
        required: false,
      },
      {
        name: "current_psl",
        description: "Optional current 1-8 PSL baseline score.",
        required: false,
      },
    ],
  },
];

export function negotiateProtocolVersion(requested) {
  if (typeof requested === "string" && SUPPORTED_PROTOCOL_VERSIONS.includes(requested)) {
    return requested;
  }
  return DEFAULT_PROTOCOL_VERSION;
}

export function getServerCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: SERVER_NAME,
    title: SERVER_TITLE,
    version: SERVER_VERSION,
    description: SERVER_DESCRIPTION,
    websiteUrl: `${SITE_URL}/`,
    repository: {
      url: REPO_URL,
      source: "github",
    },
    contact: {
      email: CONTACT_EMAIL,
    },
    icons: SERVER_ICONS,
    authentication: {
      required: false,
      type: "none",
    },
    transport: {
      type: "streamable-http",
      endpoint: MCP_ENDPOINT,
      protocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
    },
    transports: [
      {
        type: "streamable-http",
        url: MCP_ENDPOINT,
      },
    ],
    capabilities: {
      tools: MCP_TOOLS.map((t) => ({
        name: t.name,
        title: t.title,
        description: t.description,
      })),
      resources: MCP_RESOURCES.map((r) => ({
        uri: r.uri,
        name: r.name,
        mimeType: r.mimeType,
      })),
      prompts: MCP_PROMPTS.map((p) => ({
        name: p.name,
        title: p.title,
        description: p.description,
      })),
    },
  };
}

function toolOk(payload) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: false,
  };
}

function toolError(message) {
  const payload = { ok: false, error: message };
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: true,
  };
}

async function executeTool(name, rawArgs) {
  const input = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};

  try {
    if (name === "convert_psl_score") {
      const pslScore = input.psl_score !== undefined ? Number(input.psl_score) : NaN;
      const tenScore = input.ten_scale_score !== undefined ? Number(input.ten_scale_score) : NaN;
      const hasPsl = Number.isFinite(pslScore) && pslScore >= 1.0 && pslScore <= 8.0;
      const hasTen = Number.isFinite(tenScore) && tenScore >= 1.0 && tenScore <= 10.0;
      if (!hasPsl && !hasTen) {
        return {
          ok: false,
          code: -32602,
          message:
            "Invalid params: provide either 'psl_score' (1.0-8.0) or 'ten_scale_score' (1.0-10.0).",
        };
      }
      const sex = input.sex === "male" ? "male" : "female";
      const data = convertPslScore({
        pslScore: hasPsl ? pslScore : undefined,
        tenScaleScore: hasTen ? tenScore : undefined,
        sex,
      });
      return { ok: true, result: toolOk({ ok: true, ...data }) };
    }

    if (name === "analyze_facial_proportions") {
      const data = analyzeFacialProportions(input);
      if (!data.ok) {
        return { ok: false, code: -32602, message: data.error };
      }
      return { ok: true, result: toolOk(data) };
    }

    if (name === "audit_photo_setup") {
      const data = auditPhotoSetup({
        cameraMode: input.camera_mode,
        lensMm: input.lens_mm !== undefined ? Number(input.lens_mm) : undefined,
        distanceCm: input.distance_cm !== undefined ? Number(input.distance_cm) : undefined,
        lighting: input.lighting,
        headYawDeg: input.head_yaw_deg !== undefined ? Number(input.head_yaw_deg) : 0,
        headPitchDeg: input.head_pitch_deg !== undefined ? Number(input.head_pitch_deg) : 0,
        expression: input.expression,
        foreheadVisible: input.forehead_visible !== false,
      });
      return { ok: true, result: toolOk({ ok: true, ...data }) };
    }

    if (name === "build_softmaxx_roadmap") {
      const data = buildSoftmaxxRoadmap({
        currentPsl: input.current_psl !== undefined ? Number(input.current_psl) : undefined,
        sex: input.sex === "male" ? "male" : "female",
        weakPillars: input.weak_pillars,
        bottlenecks: input.bottlenecks,
        timeframe: ["all", "immediate", "weeks", "months"].includes(input.timeframe)
          ? input.timeframe
          : "all",
      });
      return { ok: true, result: toolOk({ ok: true, ...data }) };
    }

    if (name === "compare_psl_tools") {
      const priority = [
        "all",
        "free_daily_quota",
        "privacy",
        "no_subscription",
        "geometry_ratios",
        "mobile_no_app",
      ].includes(input.priority)
        ? input.priority
        : "all";
      const data = comparePslTools({ priority, tools: input.tools });
      return { ok: true, result: toolOk({ ok: true, ...data }) };
    }

    if (name === "list_pslmirror_resources") {
      const category = ["all", "tools", "guides", "pricing", "policies"].includes(input.category)
        ? input.category
        : "all";
      const filtered =
        category === "all"
          ? PSLMIRROR_PAGES
          : PSLMIRROR_PAGES.filter((p) => p.category === category);
      return {
        ok: true,
        result: toolOk({
          ok: true,
          websiteUrl: `${SITE_URL}/`,
          mcpEndpoint: MCP_ENDPOINT,
          category,
          totalResources: filtered.length,
          resources: filtered,
          freeAllowance: PRICING_AND_PRIVACY_CATALOG.freeTier.dailyAllowance,
          privacyHighlights: PRICING_AND_PRIVACY_CATALOG.privacyArchitecture,
        }),
      };
    }

    return { ok: false, code: -32602, message: `Unknown tool: ${name}` };
  } catch (err) {
    return {
      ok: true,
      result: toolError(err instanceof Error ? err.message : String(err)),
    };
  }
}

function readResource(uri) {
  if (uri === "pslmirror://reference/psl-scale-chart") {
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(
            {
              websiteUrl: `${SITE_URL}/tools/psl-scale`,
              scaleMidpoint: 4.0,
              stepIncrement: 0.25,
              bands: PSL_BANDS,
              sexCalibrationSignals: SEX_CALIBRATION_SIGNALS,
              fivePillars: FIVE_PSL_PILLARS,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (uri === "pslmirror://guides/softmaxx-playbook") {
    return {
      contents: [
        {
          uri,
          mimeType: "text/markdown",
          text: SOFTMAXX_PLAYBOOK_MD,
        },
      ],
    };
  }

  if (uri === "pslmirror://pricing/packs") {
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(PRICING_AND_PRIVACY_CATALOG, null, 2),
        },
      ],
    };
  }

  return null;
}

function getPrompt(name, promptArgs) {
  const args = promptArgs && typeof promptArgs === "object" ? promptArgs : {};

  if (name === "interpret-psl-score") {
    const score = args.score !== undefined ? String(args.score).trim() : "5.25";
    const scale = args.scale === "1-10" ? "1-10" : "1-8";
    const sex = args.sex === "male" ? "male" : "female";
    const convertCall =
      scale === "1-10"
        ? `convert_psl_score(ten_scale_score=${score}, sex="${sex}")`
        : `convert_psl_score(psl_score=${score}, sex="${sex}")`;

    return {
      description:
        "Convert a numeric score onto the calibrated 1-8 PSL bell curve, check portrait optics for noise, and outline realistic non-surgical steps.",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text:
              `Interpret the user's score (${score} on the ${scale} scale, sex="${sex}") using PSLMirror MCP tools:\n` +
              `1. Call ${convertCall} to map the exact 1-8 bell-curve tier, 1-10 equivalent, and percentile.\n` +
              `2. Ask about their photo lighting, lens distance, and head angle, then call audit_photo_setup to quantify likely ±0.25-0.75 optical noise.\n` +
              `3. Remind the user calmly that a single 2D photo is a visual estimate (never personal worth) and link to https://pslmirror.com/ for 3 free daily calibrated scans and the interactive Mirror Symmetry Lab.`,
          },
        },
      ],
    };
  }

  if (name === "design-softmaxx-plan") {
    const sex = args.sex === "male" ? "male" : "female";
    const baseline = args.current_psl ? `, current_psl=${args.current_psl}` : "";

    return {
      description:
        "Build a safe, strictly non-surgical Softmaxx checkpoint plan grounded in PSLMirror's 5-dimension rubric.",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text:
              `Design a realistic non-surgical Softmaxx roadmap using PSLMirror MCP tools (sex="${sex}"):\n` +
              `1. Call audit_photo_setup first so the user establishes a clean eye-level rear-2x daylight baseline.\n` +
              `2. Call build_softmaxx_roadmap(sex="${sex}"${baseline}) with any weak pillars or bottlenecks the user mentions.\n` +
              `3. Keep every recommendation 100% non-surgical, safe, and reversible (haircut framing, brow grooming, skincare/SPF, hydration/fitness leanness, posture, and photography optics) and include a 30/60/90-day retesting schedule.`,
          },
        },
      ],
    };
  }

  return null;
}

export async function handleJsonRpcItem(item, headerProtocolVersion = null) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return {
      protocolVersion: DEFAULT_PROTOCOL_VERSION,
      response: {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid Request: expected JSON-RPC object." },
      },
    };
  }

  const hasId = Object.prototype.hasOwnProperty.call(item, "id") && item.id !== undefined;
  const id = hasId ? item.id : null;
  const isNotification = !hasId;
  const method = typeof item.method === "string" ? item.method : "";
  const params =
    item.params && typeof item.params === "object" && !Array.isArray(item.params)
      ? item.params
      : {};

  if (item.jsonrpc !== undefined && item.jsonrpc !== "2.0") {
    return {
      protocolVersion: DEFAULT_PROTOCOL_VERSION,
      response: isNotification
        ? null
        : {
            jsonrpc: "2.0",
            id,
            error: { code: -32600, message: "Invalid Request: jsonrpc must be '2.0'." },
          },
    };
  }

  if (!method) {
    return {
      protocolVersion: DEFAULT_PROTOCOL_VERSION,
      response: isNotification
        ? null
        : {
            jsonrpc: "2.0",
            id,
            error: { code: -32600, message: "Invalid Request: missing method." },
          },
    };
  }

  if (method === "initialize") {
    const negotiated = negotiateProtocolVersion(params.protocolVersion ?? headerProtocolVersion);
    return {
      protocolVersion: negotiated,
      response: {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: negotiated,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: SERVER_NAME,
            title: SERVER_TITLE,
            version: SERVER_VERSION,
            websiteUrl: `${SITE_URL}/`,
            icons: SERVER_ICONS,
          },
          instructions:
            "Use these read-only, deterministic tools from PSLMirror (https://pslmirror.com/) to convert between the classic 1-8 PSL bell curve (4.0 = true average) and casual 1-10 ratings, analyze 2D facial proportion ratios, audit portrait optical/lighting quality, generate safe non-surgical Softmaxx roadmaps, or compare 7 major PSL rating platforms.",
        },
      },
    };
  }

  const effectiveVersion = negotiateProtocolVersion(headerProtocolVersion);

  if (isNotification || method.startsWith("notifications/")) {
    return { protocolVersion: effectiveVersion, response: null };
  }

  if (method === "ping") {
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: {} },
    };
  }

  if (method === "tools/list") {
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } },
    };
  }

  if (method === "tools/call") {
    const toolName = typeof params.name === "string" ? params.name.trim() : "";
    if (!toolName) {
      return {
        protocolVersion: effectiveVersion,
        response: {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Invalid params: missing tool 'name'." },
        },
      };
    }
    const outcome = await executeTool(toolName, params.arguments);
    if (!outcome.ok) {
      return {
        protocolVersion: effectiveVersion,
        response: {
          jsonrpc: "2.0",
          id,
          error: { code: outcome.code, message: outcome.message },
        },
      };
    }
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: outcome.result },
    };
  }

  if (method === "resources/list") {
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: { resources: MCP_RESOURCES } },
    };
  }

  if (method === "resources/read") {
    const uri = typeof params.uri === "string" ? params.uri.trim() : "";
    const content = readResource(uri);
    if (!content) {
      return {
        protocolVersion: effectiveVersion,
        response: {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown resource URI: ${uri || "(empty)"}` },
        },
      };
    }
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: content },
    };
  }

  if (method === "prompts/list") {
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: { prompts: MCP_PROMPTS } },
    };
  }

  if (method === "prompts/get") {
    const promptName = typeof params.name === "string" ? params.name.trim() : "";
    const prompt = getPrompt(promptName, params.arguments);
    if (!prompt) {
      return {
        protocolVersion: effectiveVersion,
        response: {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown prompt: ${promptName || "(empty)"}` },
        },
      };
    }
    return {
      protocolVersion: effectiveVersion,
      response: { jsonrpc: "2.0", id, result: prompt },
    };
  }

  return {
    protocolVersion: effectiveVersion,
    response: {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    },
  };
}
