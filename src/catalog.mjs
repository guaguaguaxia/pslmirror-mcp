export const SITE_URL = "https://pslmirror.com";
export const MCP_ENDPOINT = `${SITE_URL}/api/mcp`;
export const MCP_ALT_ENDPOINT = `${SITE_URL}/mcp`;
export const SERVER_CARD_URL = `${SITE_URL}/.well-known/mcp/server-card.json`;
export const REPO_URL = "https://github.com/guaguaguaxia/pslmirror-mcp";
export const CONTACT_EMAIL = "support@pslmirror.com";

export const SERVER_NAME = "com.pslmirror/psl-rating-lab";
export const SERVER_TITLE = "PSLMirror";
export const SERVER_VERSION = "1.0.0";

export const SERVER_DESCRIPTION =
  "Classic 1-8 PSL bell-curve converter (4.0 = true average), 2D facial proportion analyzer, portrait optical QA audit, non-surgical Softmaxx roadmap planner, and 7-tool PSL alternatives comparison for PSLMirror (pslmirror.com).";

export const SERVER_ICONS = [
  {
    src: "https://pslmirror.com/q7vk0/icon-512.5a4e5972f7.png",
    mimeType: "image/png",
    sizes: ["512x512"],
  },
  {
    src: "https://pslmirror.com/q7vk0/icon.eb38043138.svg",
    mimeType: "image/svg+xml",
    sizes: ["any"],
  },
];

export const PSL_BANDS = [
  {
    id: "ceiling",
    min: 7.75,
    max: 8.0,
    rangeText: "7.75 - 8.00",
    tenRange: "9.8 - 10.0 / 10",
    maleCode: "True Adam",
    maleLabel: "True Adam · Ceiling",
    femaleCode: "True Eve",
    femaleLabel: "True Eve · Ceiling",
    bellPosition: "Theoretical Ceiling",
    description:
      "Reserved in classic forum lore as a theoretical upper bound anchored to a few iconic editorial models. Real-world scans almost never land here.",
  },
  {
    id: "elite",
    min: 7.0,
    max: 7.5,
    rangeText: "7.00 - 7.50",
    tenRange: "9.1 - 9.7 / 10",
    maleCode: "Chad",
    maleLabel: "Chad",
    femaleCode: "Stacy",
    femaleLabel: "Stacy",
    bellPosition: "Elite Outlier",
    description:
      "Rare model-caliber harmony across all five PSL dimensions simultaneously: balanced thirds, sharp bone structure, strong dimorphism, and clean eye-area framing.",
  },
  {
    id: "high",
    min: 6.0,
    max: 6.75,
    rangeText: "6.00 - 6.75",
    tenRange: "8.1 - 9.0 / 10",
    maleCode: "Chadlite",
    maleLabel: "Chadlite",
    femaleCode: "Stacylite",
    femaleLabel: "Stacylite",
    bellPosition: "Top Tier",
    description:
      "Immediately striking in photos and in person. Well-defined angularity, high facial symmetry, and cohesive proportions with very few limiting traits.",
  },
  {
    id: "htn",
    min: 5.0,
    max: 5.75,
    rangeText: "5.00 - 5.75",
    tenRange: "7.0 - 8.0 / 10",
    maleCode: "HTN",
    maleLabel: "HTN · High-Tier Normie",
    femaleCode: "HTB",
    femaleLabel: "HTB · High-Tier Normie",
    bellPosition: "Above Midpoint",
    description:
      "Clearly above the 4.0 bell-curve midpoint. Strong visual harmony, clean grooming, and above-average bone structure make the face stand out in daily life.",
  },
  {
    id: "mtn",
    min: 3.75,
    max: 4.75,
    rangeText: "3.75 - 4.75",
    tenRange: "5.0 - 6.9 / 10",
    maleCode: "MTN",
    maleLabel: "MTN · Mid-Tier Normie",
    femaleCode: "MTB",
    femaleLabel: "MTB · Mid-Tier Normie",
    bellPosition: "Bell-Curve Center",
    description:
      "The center of the authentic PSL bell curve (4.0 = average). Most everyday adults land here, and targeted softmaxx upgrades often create the biggest jump.",
  },
  {
    id: "ltn",
    min: 3.0,
    max: 3.5,
    rangeText: "3.00 - 3.50",
    tenRange: "3.5 - 4.9 / 10",
    maleCode: "LTN",
    maleLabel: "LTN · Low-Tier Normie",
    femaleCode: "LTB",
    femaleLabel: "LTB · Low-Tier Normie",
    bellPosition: "Below Midpoint",
    description:
      "Slightly below the 4.0 midpoint due to one or more noticeable proportion, facial-fat, or lighting/presentation bottlenecks that can often be improved.",
  },
  {
    id: "low",
    min: 1.0,
    max: 2.75,
    rangeText: "1.00 - 2.75",
    tenRange: "1.0 - 3.4 / 10",
    maleCode: "Sub3",
    maleLabel: "Lower Range (Sub3)",
    femaleCode: "Sub3",
    femaleLabel: "Lower Range (Sub3)",
    bellPosition: "Lower Tail",
    description:
      "Noticeable disharmony or heavy lens/lighting distortion in the tested photo. Always retest in even eye-level lighting before drawing conclusions.",
  },
];

export const SEX_CALIBRATION_SIGNALS = {
  female: [
    "Balanced vertical facial thirds (forehead, midface, lower third near 1:1:1)",
    "Open eye-to-brow spacing with clean brow arch alignment",
    "Lifted cheekbone contour and balanced bizygomatic framing",
    "Smooth tapered lower third and proportional chin width",
    "Clear even skin tone and face-framing hair volume",
  ],
  male: [
    "Strong bizygomatic cheekbone width relative to midface height",
    "Compact eye area with lower, straighter brow framing",
    "Crisp mandibular jawline contour and balanced chin width",
    "Low lower-face puffiness for sharper bone contrast",
    "Clean haircut silhouette and facial-hair neatness reinforcing symmetry",
  ],
};

export const FIVE_PSL_PILLARS = [
  {
    key: "harmony",
    name: "Facial Harmony",
    modifiability: "Low-Moderate (framing & hair optics shift visual balance)",
    description:
      "How seamlessly eyes, nose, lips, and jaw work together as a unified whole, driven heavily by vertical facial thirds and horizontal fifths.",
  },
  {
    key: "symmetry",
    name: "Bilateral Symmetry",
    modifiability: "Moderate on camera (head alignment, posture, brow/hair balance)",
    description:
      "Left-to-right alignment of eye height, brow arch, cheekbones, nasal midline, and jaw contour. Minor natural asymmetry is universal.",
  },
  {
    key: "bone_structure",
    name: "Bone Structure & Angularity",
    modifiability: "Moderate visual gain via facial leanness, hydration, and lighting",
    description:
      "Cheekbone projection, jawline definition, chin balance, and clean jaw-to-neck separation.",
  },
  {
    key: "dimorphism",
    name: "Sexual Dimorphism",
    modifiability: "Moderate via brow framing, facial leanness, hair silhouette, and grooming",
    description:
      "Alignment with masculine or feminine structural reference aesthetics rather than a single one-size-fits-all template.",
  },
  {
    key: "presentation",
    name: "Skin, Hair & Presentation",
    modifiability: "High (100% changeable — fastest Softmaxx lever)",
    description:
      "Skin clarity, under-eye tone, eyebrow grooming, hairline/haircut framing, facial hair neatness, and portrait lighting.",
  },
];

export const PSL_ALTERNATIVES = [
  {
    name: "PSLMirror",
    domain: "pslmirror.com",
    url: `${SITE_URL}/`,
    freeTier: "3 free basic 1-8 scans per UTC day (resets 00:00 UTC)",
    dailyFreeReset: true,
    loginRequired: false,
    pricingModel: "one_time",
    pricingSummary:
      "One-time Stripe packs ($4.99 single 5D report / $7.99 3-report retest bundle, credits never expire) or unlock 1 free 5D report via 3 unique Guess-My-Score friend reveals (1/7d); zero subscriptions.",
    privacySummary:
      "Browser HTML5 <canvas> strips EXIF GPS/device metadata before HTTPS upload; Mirror Symmetry Lab renders locally; server uploads auto-deleted within 24h; never used for AI training.",
    scoredDimensions: [
      "Classic 1-8 bell curve (4.0 = true average)",
      "Photo Quality & Confidence Read",
      "Interactive Left/Right Mirror Symmetry Lab",
      "5D Clinical Report (Harmony, Symmetry, Bone Structure, Dimorphism, Presentation)",
    ],
    bestFor:
      "Honest 1-8 bell-curve calibration, daily no-signup retesting, interactive mirror symmetry, and zero-subscription 5D Softmaxx reports",
    pros: [
      "3 free basic scans every UTC day with no login or credit card",
      "Strict 1-8 bell curve (4.0 midpoint) avoids 1-10 politeness inflation",
      "Client-side canvas EXIF stripping + 24h server auto-deletion",
      "One-time Stripe credit packs with failed-scan auto-refund & 7-day unused refund",
    ],
    cons: [
      "Browser-only web app (no native App Store / Play Store download)",
      "Front-facing 2D portrait analysis & non-surgical Softmaxx only (no 3D side-profile scans)",
    ],
  },
  {
    name: "PSL Meter",
    domain: "pslmeter.com",
    url: "https://pslmeter.com/",
    freeTier: "Free basic PSL score & tier",
    dailyFreeReset: true,
    loginRequired: false,
    pricingModel: "one_time",
    pricingSummary: "Optional one-time paid detailed report",
    privacySummary: "Claims browser-side facial landmark processing for basic test",
    scoredDimensions: ["PSL score & tier", "Symmetry", "Proportions (478 landmarks)"],
    bestFor: "Quick no-login baseline check & fast web landmark read",
    pros: [
      "Zero login friction for basic score",
      "Fast 478-landmark proportion readout",
      "Optional one-time report instead of mandatory subscription",
    ],
    cons: [
      "No interactive Left/Right mirror comparison lab",
      "Less structured multi-retest credit workflow for grooming comparisons",
    ],
  },
  {
    name: "FreePSL",
    domain: "freepsl.com",
    url: "https://freepsl.com/",
    freeTier: "Free basic PSL score",
    dailyFreeReset: true,
    loginRequired: false,
    pricingModel: "one_time",
    pricingSummary: "Optional paid full report (one-time)",
    privacySummary: "States guest photos are not stored; signed-in accounts store history",
    scoredDimensions: ["PSL score", "Harmony", "Dimorphism", "Angularity", "Category sub-scores"],
    bestFor: "Minimalist free browser score with fast layout",
    pros: [
      "Lightweight browser UX with no account needed for guest testing",
      "Covers core looksmaxxing pillar previews",
    ],
    cons: [
      "Scale conventions can blend 1-8 and 1-10 displays across outputs",
      "Fewer interactive visual overlays on the free result screen",
    ],
  },
  {
    name: "pslrating.me",
    domain: "pslrating.me",
    url: "https://pslrating.me/",
    freeTier: "1 free AI rating ever (lifetime cap, not daily); free basic geometry",
    dailyFreeReset: false,
    loginRequired: false,
    pricingModel: "one_time",
    pricingSummary: "One-time credit packs (5 credits per extra AI rating)",
    privacySummary: "Sends photos to Google Gemini via server; states files are not retained",
    scoredDimensions: ["PSL score", "Basic geometry", "AI feature breakdown"],
    bestFor: "Single one-off check if you do not plan to retest lighting or haircuts",
    pros: [
      "Straightforward one-time credits without forced monthly subscription",
      "Clear non-retention privacy statement",
    ],
    cons: [
      "Free AI rating capped at 1 scan per person ever (no daily reset)",
      "Hard to retest lighting/lens variance without paying immediately",
    ],
  },
  {
    name: "Symmi",
    domain: "symmiapp.com",
    url: "https://symmiapp.com/",
    freeTier: "Free tier available",
    dailyFreeReset: true,
    loginRequired: false,
    pricingModel: "freemium",
    pricingSummary: "Freemium with paid upgrades",
    privacySummary: "Cloud analysis — review active privacy policy before upload",
    scoredDimensions: [
      "468 facial landmarks",
      "Eye spacing",
      "Canthal tilt",
      "Facial symmetry & proportions",
    ],
    bestFor: "Pure geometric ratios & eye-area proportion cross-checking",
    pros: [
      "Strong focus on objective landmark geometry and canthal tilt",
      "Useful second opinion alongside a bell-curve PSL rater",
    ],
    cons: [
      "Clinical geometry numbers lack prioritized everyday grooming/Softmaxx guidance",
    ],
  },
  {
    name: "Overchat AI",
    domain: "overchat.ai",
    url: "https://overchat.ai/",
    freeTier: "Limited free tier",
    dailyFreeReset: false,
    loginRequired: true,
    pricingModel: "subscription",
    pricingSummary: "Freemium / paid multi-tool AI plan",
    privacySummary: "Cloud AI processing under multi-tool platform policy",
    scoredDimensions: [
      "478 landmarks",
      "~20 facial measurements",
      "Harmony, symmetry, angularity, dimorphism",
    ],
    bestFor: "Long-form multi-metric text writeups inside a broader AI suite",
    pros: [
      "Detailed written breakdowns across traditional looksmaxxing pillars",
    ],
    cons: [
      "Tighter free limits and login friction inside a multi-product AI platform",
    ],
  },
  {
    name: "The Face Report",
    domain: "thefacereport.com",
    url: "https://thefacereport.com/",
    freeTier: "Free web score & methodology tools",
    dailyFreeReset: true,
    loginRequired: false,
    pricingModel: "one_time",
    pricingSummary: "Optional paid detailed facial report",
    privacySummary: "Web processing — review policy for paid report uploads",
    scoredDimensions: [
      "Vertical facial thirds",
      "Horizontal fifths",
      "Symmetry",
      "FWHR & published proportion criteria",
    ],
    bestFor: "Transparent ratio methodology & proportion cross-verification",
    pros: [
      "Clear educational documentation of proportion formulas",
      "Great companion reference for verifying geometric ratio claims",
    ],
    cons: [
      "Less optimized for quick mobile selfie iteration or interactive mirror toggling",
    ],
  },
];

export const PSLMIRROR_PAGES = [
  {
    key: "psl-rating-test",
    category: "tools",
    title: "PSL Rating Test — Free AI PSL Score (1-8)",
    anchor: "psl rating",
    url: `${SITE_URL}/`,
    summary:
      "Upload one front-facing adult photo (3 free scans/UTC day, no sign-up) for a calibrated 1-8 bell-curve PSL score, tier label, 1-10 equivalent, Photo Quality & Confidence Read, interactive Left/Right Mirror Symmetry Lab, and Guess-My-Score friend challenges.",
  },
  {
    key: "psl-scale-chart",
    category: "tools",
    title: "PSL Scale Chart (1-8) — Tiers, Meaning & 1-10 Converter",
    anchor: "psl scale",
    url: `${SITE_URL}/tools/psl-scale`,
    summary:
      "Interactive 1-8 PSL scale chart and 1-10 converter covering Women (Sub3, LTB, MTB, HTB, Stacylite, Stacy, True Eve) and Men (Sub3, LTN, MTN, HTN, Chadlite, Chad, True Adam) tiers and all 5 scored pillars.",
  },
  {
    key: "psl-looksmaxxing-guide",
    category: "guides",
    title: "PSL Looksmaxxing — 1-8 Scale & Softmaxx Guide",
    anchor: "psl looksmaxxing",
    url: `${SITE_URL}/tools/psl-looksmaxxing`,
    summary:
      "Realistic non-surgical Softmaxx vs. Hardmaxxing guide detailing 4 high-ROI presentation levers (leanness/bloat, haircut & brow framing, skincare/SPF, camera optics) and controlled progress retesting.",
  },
  {
    key: "psl-rating-accuracy",
    category: "guides",
    title: "Is a PSL Rating Accurate? What AI Measures",
    anchor: "is psl rating accurate",
    url: `${SITE_URL}/tools/psl-rating-accuracy`,
    summary:
      "Evidence-backed methodology breakdown citing 2024 peer-reviewed research (r = 0.84 rank correlation vs. 6.9/10 AI inflation), single-photo ±0.25-0.50 optical noise causes, and PSLMirror's Photo Quality & Confidence Read.",
  },
  {
    key: "psl-rating-alternatives",
    category: "guides",
    title: "PSL Rating Alternatives (2026): Best 7 Tools",
    anchor: "psl rating alternatives",
    url: `${SITE_URL}/tools/psl-rating-alternatives`,
    summary:
      "Side-by-side comparison of PSLMirror, PSL Meter, FreePSL, pslrating.me, Symmi, Overchat AI, and The Face Report across free daily quota, login friction, pricing model, privacy, and web vs. mobile apps.",
  },
  {
    key: "pricing",
    category: "pricing",
    title: "Pricing — Full 5-Dimension PSL Report Packs",
    anchor: "psl rating report pricing",
    url: `${SITE_URL}/pricing`,
    summary:
      "Free Forever (3 daily basic 1-8 scans, no sign-up) plus optional one-time Stripe packs ($4.99 Single 5D Report or $7.99 3-Report Retest Bundle, 47% off, never-expiring credits, zero subscriptions).",
  },
  {
    key: "privacy",
    category: "policies",
    title: "Privacy Policy (EXIF Stripping & 24h Auto-Deletion)",
    anchor: "privacy policy",
    url: `${SITE_URL}/privacy`,
    summary:
      "Client-side HTML5 canvas EXIF stripping, local Mirror Symmetry Lab rendering, automated adult-safety moderation, zero AI training, and 24-hour server auto-deletion.",
  },
  {
    key: "refund",
    category: "policies",
    title: "Refund Policy (Failed-Scan Auto-Refund & 7-Day Unused Packs)",
    anchor: "refund policy",
    url: `${SITE_URL}/refund`,
    summary:
      "Automatic credit return whenever an AI scan fails or cannot detect a face, plus 7-day refunds on unused credit packs.",
  },
  {
    key: "contact",
    category: "policies",
    title: "Contact & Support",
    anchor: "contact support",
    url: `${SITE_URL}/contact`,
    summary:
      "Direct support channel (support@pslmirror.com) for scan questions, credit restoration, privacy inquiries, or takedown requests.",
  },
];

export const PRICING_AND_PRIVACY_CATALOG = {
  currency: "USD",
  pricingUrl: `${SITE_URL}/pricing`,
  privacyUrl: `${SITE_URL}/privacy`,
  refundUrl: `${SITE_URL}/refund`,
  contactEmail: CONTACT_EMAIL,
  eligibility: "Strictly adults aged 18+",
  freeTier: {
    name: "Free Forever Basic PSL Score",
    priceUsd: 0,
    dailyAllowance: "3 free basic 1-8 AI PSL scans per UTC day (resets at 00:00 UTC)",
    signupRequired: false,
    creditCardRequired: false,
    includes: [
      "Calibrated classic 1-8 PSL bell-curve score (0.25 increments, 4.0 = true average)",
      "Women or Men tier label + 1-10 conversion + bell-curve position",
      "Photo Quality & Confidence Read (Good / Fair / Poor optical check)",
      "Interactive browser-local Left/Right Mirror Symmetry Lab & Harmony/Thirds overlays",
      "Privacy-safe Guess-My-Score friend challenge link & 9:16 Story card (photo hidden by default)",
    ],
  },
  oneTimePacks: [
    {
      key: "report-1",
      name: "Full 5-Dimension PSL Report (1 Credit)",
      priceUsd: 4.99,
      credits: 1,
      subscription: false,
      creditsExpire: false,
      guestCheckout: true,
      paymentMethods: ["Stripe", "Credit/Debit Cards", "Apple Pay", "Google Pay"],
      includes: [
        "All 5 individual 1-8 dimension scores & clinical notes (Harmony, Symmetry, Bone Structure, Dimorphism, Presentation)",
        "5-axis Geometry Balance Radar & 5 facial proportion reads",
        "3 Halo Traits vs. 3 Primary Bottlenecks",
        "4 prioritized non-surgical Softmaxx steps with ROI & timelines",
      ],
    },
    {
      key: "report-3",
      name: "3-Report Retest Bundle (3 Credits)",
      priceUsd: 7.99,
      originalPriceUsd: 14.97,
      savingsPct: 47,
      credits: 3,
      subscription: false,
      creditsExpire: false,
      guestCheckout: true,
      paymentMethods: ["Stripe", "Credit/Debit Cards", "Apple Pay", "Google Pay"],
      bestFor: "Comparing haircuts, skincare checkpoints, grooming changes, or camera focal lengths over time",
    },
  ],
  referralUnlock: {
    reward: "1 complimentary Full 5-Dimension Report",
    requirement: "3 unique friends open and reveal your Guess-My-Score challenge link",
    cooldown: "1 free referral unlock per 7 days",
  },
  guarantees: {
    failedScanProtection: "Failed scans or undetected faces automatically return the report credit immediately",
    unusedPackRefund: "7-day refund window on unused credit packs",
    sessionPersistence: "400-day guest browser session + email restore link if switching devices",
  },
  privacyArchitecture: {
    exifStripping: "HTML5 <canvas> resizes and re-encodes photo locally before upload, stripping EXIF GPS/camera metadata",
    localMirrorLab: "Left/Right Mirror Symmetry Lab and PNG share cards render locally in the browser",
    serverRetention: "Uploaded photos are used solely for adult-safety moderation and single-request AI analysis, and auto-deleted within 24 hours",
    aiTraining: false,
    faceDatabase: false,
  },
};

export const SOFTMAXX_PLAYBOOK_MD = `# PSLMirror Non-Surgical Softmaxx & Portrait Calibration Playbook

Synced with [PSLMirror PSL Looksmaxxing Guide](${SITE_URL}/tools/psl-looksmaxxing) and [PSL Rating Accuracy Methodology](${SITE_URL}/tools/psl-rating-accuracy).

## 1. Strict 1–8 Bell-Curve Reality Check
- **4.00 = True Everyday Average (MTN / MTB)** — most everyday adults land between **3.75 and 4.75**.
- **5.00 – 5.75 (HTN / HTB)** — clearly above average in everyday life (~7.0–8.0/10 casual equivalent).
- **6.00 – 6.75 (Chadlite / Stacylite)** — standout model-adjacent balance (~8.1–9.0/10).
- **7.00 – 7.50 (Chad / Stacy)** — rare multi-pillar elite outlier (~9.1–9.7/10).
- **7.75 – 8.00 (True Adam / True Eve)** — theoretical ceiling; never a target for everyday scans.

## 2. Standardize Your Portrait First (Removes ±0.25–0.75 Optical Noise)
1. **Lens Distance:** Avoid close-up 24mm wide-angle front selfies (they enlarge nose width and shrink jaw taper). Shoot at arm's length or with a **rear 2x lens timer (50mm+ equivalent)**.
2. **Lighting:** Face soft, indirect natural window light. Avoid harsh overhead bathroom downlights that carve artificial under-eye hollows.
3. **Alignment:** Keep camera strictly at eye level, head yaw/pitch within ±3°, neutral relaxed expression, and hair tucked off forehead/cheekbones.
4. **Baseline Averaging:** Average **2–3 clean portraits** across different days using PSLMirror's [3 free daily scans](${SITE_URL}/) rather than reacting to one outlier selfie.

## 3. Four High-ROI Non-Surgical Softmaxx Levers
| Lever | Primary Pillars Lifted | Realistic Timeline | Typical Photo Impact |
| :--- | :--- | :--- | :--- |
| Eye-Level 2x Optics & Soft Daylight | Harmony, Symmetry, Bone Structure | Immediate | Removes ±0.25–0.75 lens distortion |
| Face-Proportioned Haircut & Brow Framing | Harmony, Dimorphism, Presentation | 1 Day – 2 Weeks | +0.25 to +0.50 visual lift |
| Consistent Skincare & Daily SPF 30+ | Skin & Presentation | 2 – 6 Weeks | Cleaner skin contrast & tone |
| Lean-Out, Hydration, Sleep & Posture | Bone Structure, Dimorphism | 1 – 3 Months | +0.25 to +0.75 structural clarity |

## 4. Safety & Privacy Principles
- Strictly non-surgical presentation guidance for adults 18+ — no surgery, drugs, or unsafe practices.
- Compare progress privately using [PSLMirror](${SITE_URL}/) (client-side EXIF stripping + 24-hour auto-deletion) instead of posting raw selfies to public forums.
`;
