import {
  FIVE_PSL_PILLARS,
  PSL_ALTERNATIVES,
  PSL_BANDS,
  SEX_CALIBRATION_SIGNALS,
  SITE_URL,
} from "./catalog.mjs";

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function erfApprox(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z) {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

/**
 * Exact piecewise bell-calibrated mapping synced with pslmirror.com/tools/psl-scale:
 * 4.0 PSL -> 5.5/10, 5.25 -> 6.9/10 (piecewise: 5.5 + (val-4)/4 * 4.5), 6.0 -> 7.8/10, 8.0 -> 10.0/10
 */
export function pslToTen(val) {
  const clamped = clamp(Number(val), 1.0, 8.0);
  const ten =
    clamped >= 4.0
      ? 5.5 + ((clamped - 4.0) / 4.0) * 4.5
      : 1.0 + ((clamped - 1.0) / 3.0) * 4.5;
  return round1(clamp(ten, 1.0, 10.0));
}

/**
 * Exact inverse of pslToTen, rounded to nearest 0.25 classic PSL increment.
 */
export function tenToPsl(tenVal) {
  const clamped = clamp(Number(tenVal), 1.0, 10.0);
  const rawPsl =
    clamped >= 5.5
      ? 4.0 + ((clamped - 5.5) / 4.5) * 4.0
      : 1.0 + ((clamped - 1.0) / 4.5) * 3.0;
  const quarterStep = Math.round(rawPsl * 4) / 4;
  return {
    exactPsl: round2(clamp(rawPsl, 1.0, 8.0)),
    quarterStepPsl: round2(clamp(quarterStep, 1.0, 8.0)),
  };
}

export function getPslBand(pslScore) {
  const val = clamp(Number(pslScore), 1.0, 8.0);
  for (const band of PSL_BANDS) {
    if (val >= band.min) return band;
  }
  return PSL_BANDS[PSL_BANDS.length - 1];
}

export function convertPslScore({ pslScore, tenScaleScore, sex = "female" }) {
  const normalizedSex = sex === "male" ? "male" : "female";
  let sourceScale;
  let score;
  let exactPsl;
  let tenEquiv;

  if (Number.isFinite(pslScore)) {
    sourceScale = "psl_1_to_8";
    exactPsl = round2(clamp(pslScore, 1.0, 8.0));
    score = round2(Math.round(exactPsl * 4) / 4);
    tenEquiv = pslToTen(exactPsl);
  } else {
    sourceScale = "casual_1_to_10";
    tenEquiv = round1(clamp(tenScaleScore, 1.0, 10.0));
    const converted = tenToPsl(tenEquiv);
    exactPsl = converted.exactPsl;
    score = converted.quarterStepPsl;
  }

  const band = getPslBand(score);
  // Classic bell-curve anchor: mean = 4.0, practical SD ≈ 0.90
  const zScore = round2((exactPsl - 4.0) / 0.9);
  const percentile = round1(clamp(normalCdf(zScore) * 100, 0.1, 99.9));
  const topPercent = round1(Math.max(0.1, 100 - percentile));

  return {
    sourceScale,
    sex: normalizedSex,
    pslScore: score,
    exactPslScore: exactPsl,
    tenScaleEquivalent: tenEquiv,
    tier: {
      id: band.id,
      code: normalizedSex === "female" ? band.femaleCode : band.maleCode,
      label: normalizedSex === "female" ? band.femaleLabel : band.maleLabel,
      bandRange: band.rangeText,
      bandTenRange: band.tenRange,
      bellPosition: band.bellPosition,
      description: band.description,
    },
    bellCurveModel: {
      midpoint: 4.0,
      standardDeviation: 0.9,
      zScore,
      estimatedPercentile: percentile,
      approximateTopPercent: topPercent,
      note:
        "Approximate bell-curve position anchored at 4.0 = true everyday average. Single-photo AI estimates naturally vary by ±0.25 to ±0.50 points depending on lighting and focal length.",
    },
    sexCalibrationSignals: SEX_CALIBRATION_SIGNALS[normalizedSex],
    scaleChartUrl: `${SITE_URL}/tools/psl-scale`,
    freeTestUrl: `${SITE_URL}/`,
  };
}

export function analyzeFacialProportions(input = {}) {
  const sex = input.sex === "male" ? "male" : "female";
  const lm = input.landmarks && typeof input.landmarks === "object" ? input.landmarks : null;

  // Derive ratios either from explicit measurements or normalized landmark coordinates (0-100).
  let upperThird = Number(input.upper_third_pct);
  let middleThird = Number(input.middle_third_pct);
  let lowerThird = Number(input.lower_third_pct);

  if (
    lm &&
    Number.isFinite(lm.hair_y) &&
    Number.isFinite(lm.brow_y) &&
    Number.isFinite(lm.nose_y) &&
    Number.isFinite(lm.chin_y) &&
    lm.chin_y > lm.hair_y
  ) {
    const total = lm.chin_y - lm.hair_y;
    upperThird = ((lm.brow_y - lm.hair_y) / total) * 100;
    middleThird = ((lm.nose_y - lm.brow_y) / total) * 100;
    lowerThird = ((lm.chin_y - lm.nose_y) / total) * 100;
  }

  let fwhr = Number(input.fwhr);
  if (
    !Number.isFinite(fwhr) &&
    lm &&
    Number.isFinite(lm.cheek_lx) &&
    Number.isFinite(lm.cheek_rx) &&
    Number.isFinite(lm.brow_y) &&
    Number.isFinite(lm.mouth_y) &&
    lm.mouth_y > lm.brow_y
  ) {
    fwhr = Math.abs(lm.cheek_rx - lm.cheek_lx) / (lm.mouth_y - lm.brow_y);
  }

  let jawToCheek = Number(input.jaw_to_cheek_ratio);
  if (
    !Number.isFinite(jawToCheek) &&
    lm &&
    Number.isFinite(lm.jaw_lx) &&
    Number.isFinite(lm.jaw_rx) &&
    Number.isFinite(lm.cheek_lx) &&
    Number.isFinite(lm.cheek_rx) &&
    Math.abs(lm.cheek_rx - lm.cheek_lx) > 0
  ) {
    jawToCheek = Math.abs(lm.jaw_rx - lm.jaw_lx) / Math.abs(lm.cheek_rx - lm.cheek_lx);
  }

  let symmetryPct = Number(input.left_right_symmetry_pct);
  if (
    !Number.isFinite(symmetryPct) &&
    lm &&
    Number.isFinite(lm.mid_x) &&
    Number.isFinite(lm.eye_lx) &&
    Number.isFinite(lm.eye_rx) &&
    Number.isFinite(lm.eye_ly) &&
    Number.isFinite(lm.eye_ry)
  ) {
    const dLeft = Math.abs(lm.mid_x - lm.eye_lx);
    const dRight = Math.abs(lm.eye_rx - lm.mid_x);
    const horizDiff = Math.abs(dLeft - dRight) / Math.max(1, (dLeft + dRight) / 2);
    const vertDiff = Math.abs(lm.eye_ly - lm.eye_ry) / 100;
    symmetryPct = clamp(100 - (horizDiff * 35 + vertDiff * 120), 65, 99.5);
  }

  const eyeSpacingRatio = Number(input.eye_spacing_ratio);
  const canthalTiltDeg = Number(input.canthal_tilt_deg);

  const metrics = [];
  const haloTraits = [];
  const bottlenecks = [];

  // 1. Facial Thirds (ideal ~33.3% / 33.3% / 33.3%)
  let harmonyScore = 4.5;
  if (Number.isFinite(upperThird) && Number.isFinite(middleThird) && Number.isFinite(lowerThird)) {
    const sum = upperThird + middleThird + lowerThird;
    if (sum > 0) {
      const u = round1((upperThird / sum) * 100);
      const m = round1((middleThird / sum) * 100);
      const l = round1((lowerThird / sum) * 100);
      const maxDev = round1(Math.max(Math.abs(u - 33.3), Math.abs(m - 33.3), Math.abs(l - 33.3)));
      let status = "balanced";
      if (maxDev <= 2.5) {
        status = "strong";
        harmonyScore = 5.75;
        haloTraits.push(`Balanced vertical facial thirds (${u}% / ${m}% / ${l}%, within 2.5% of 1:1:1)`);
      } else if (maxDev <= 5.0) {
        status = "balanced";
        harmonyScore = 4.75;
      } else {
        status = "imbalanced";
        harmonyScore = 3.75;
        const dominant = u >= m && u >= l ? "upper third (forehead)" : m >= l ? "midface" : "lower third";
        bottlenecks.push(
          `Vertical thirds variance (${u}% / ${m}% / ${l}%) — ${dominant} reads longer; hairstyle framing can rebalance visual thirds.`
        );
      }
      metrics.push({
        metric: "vertical_facial_thirds",
        values: { upperPct: u, middlePct: m, lowerPct: l },
        reference: "33.3% / 33.3% / 33.3% (±2.5% ideal)",
        maxDeviationPct: maxDev,
        status,
      });
    }
  }

  // 2. Bilateral Symmetry
  let symmetryScore = 4.5;
  if (Number.isFinite(symmetryPct)) {
    const sym = round1(clamp(symmetryPct, 50, 100));
    let status = "balanced";
    if (sym >= 93) {
      status = "strong";
      symmetryScore = 6.0;
      haloTraits.push(`High bilateral facial symmetry (${sym}%)`);
    } else if (sym >= 88) {
      status = "balanced";
      symmetryScore = 5.0;
    } else if (sym >= 83) {
      status = "moderate";
      symmetryScore = 4.25;
      bottlenecks.push(
        `Mild bilateral asymmetry (${sym}%) — verify head yaw/pitch was straight before concluding; part-line & brow grooming help balance left/right reads.`
      );
    } else {
      status = "skewed";
      symmetryScore = 3.5;
      bottlenecks.push(
        `Noticeable bilateral asymmetry (${sym}%) — frequently exaggerated by 5°+ head turn or side shadows; recheck in straight eye-level daylight.`
      );
    }
    metrics.push({
      metric: "bilateral_symmetry",
      valuePct: sym,
      reference: ">= 90% clean alignment on straight eye-level portrait",
      status,
    });
  }

  // 3. FWHR (Facial Width-to-Height Ratio)
  let boneScore = 4.5;
  if (Number.isFinite(fwhr)) {
    const val = round2(clamp(fwhr, 1.2, 2.6));
    const idealMin = sex === "male" ? 1.85 : 1.72;
    const idealMax = sex === "male" ? 2.05 : 1.92;
    let status = "balanced";
    if (val >= idealMin && val <= idealMax) {
      status = "strong";
      boneScore = 5.75;
      haloTraits.push(`Balanced ${sex} FWHR (${val} within ${idealMin}-${idealMax} reference band)`);
    } else if (val >= idealMin - 0.12 && val <= idealMax + 0.12) {
      status = "balanced";
      boneScore = 4.75;
    } else {
      status = val < idealMin ? "narrow" : "wide";
      boneScore = 4.0;
      bottlenecks.push(
        val < idealMin
          ? `Longer/narrower midface FWHR (${val}) — side hair volume and rear 2x camera distance (avoiding close-up selfie elongation) improve balance.`
          : `Wider FWHR (${val}) — facial leanness/de-bloating and vertical crown hair volume help elongate silhouette.`
      );
    }
    metrics.push({
      metric: "fwhr",
      value: val,
      reference: `${idealMin}-${idealMax} (${sex} reference band)`,
      status,
    });
  }

  // 4. Jaw-to-Cheek Width Ratio
  let dimorphismScore = 4.5;
  if (Number.isFinite(jawToCheek)) {
    const ratio = round2(clamp(jawToCheek, 0.5, 1.15));
    const idealMin = sex === "male" ? 0.78 : 0.70;
    const idealMax = sex === "male" ? 0.90 : 0.80;
    let status = "balanced";
    if (ratio >= idealMin && ratio <= idealMax) {
      status = "strong";
      dimorphismScore = 5.75;
      haloTraits.push(
        sex === "male"
          ? `Strong masculine jaw-to-cheek ratio (${ratio} in ${idealMin}-${idealMax} band)`
          : `Clean feminine lower-third taper (jaw-to-cheek ${ratio} in ${idealMin}-${idealMax} band)`
      );
    } else if (ratio >= idealMin - 0.06 && ratio <= idealMax + 0.06) {
      status = "balanced";
      dimorphismScore = 4.75;
    } else {
      status = ratio < idealMin ? "tapered" : "broad";
      dimorphismScore = 4.0;
      bottlenecks.push(
        `Jaw-to-cheek ratio (${ratio}) sits outside the typical ${sex} ${idealMin}-${idealMax} range — check lens distortion and facial water retention.`
      );
    }
    metrics.push({
      metric: "jaw_to_cheek_ratio",
      value: ratio,
      reference: `${idealMin}-${idealMax} (${sex} reference band)`,
      status,
    });
  }

  // 5. Eye Spacing Ratio (IPD / Bizygomatic width, ideal ~0.45-0.47)
  if (Number.isFinite(eyeSpacingRatio)) {
    const esr = round2(clamp(eyeSpacingRatio, 0.3, 0.65));
    const ideal = esr >= 0.44 && esr <= 0.48;
    if (ideal) {
      haloTraits.push(`Ideal eye spacing ratio (${esr} in 0.44-0.48 harmony window)`);
      harmonyScore = Math.min(6.75, harmonyScore + 0.25);
    } else {
      bottlenecks.push(
        `Eye spacing ratio (${esr}) is slightly ${esr < 0.44 ? "close-set" : "wide-set"} relative to the 0.44-0.48 classic window.`
      );
    }
    metrics.push({
      metric: "eye_spacing_ratio",
      value: esr,
      reference: "0.44-0.48 (interpupillary / cheekbone width)",
      status: ideal ? "strong" : esr < 0.44 ? "close_set" : "wide_set",
    });
  }

  // 6. Canthal Tilt (degrees)
  if (Number.isFinite(canthalTiltDeg)) {
    const tilt = round1(clamp(canthalTiltDeg, -12, 15));
    const idealMin = sex === "male" ? 1.5 : 3.0;
    const idealMax = sex === "male" ? 6.0 : 8.0;
    let status = "neutral";
    if (tilt >= idealMin && tilt <= idealMax) {
      status = "positive_ideal";
      haloTraits.push(`Positive canthal tilt (+${tilt}°, strong eye-area framing)`);
      dimorphismScore = Math.min(6.75, dimorphismScore + 0.25);
    } else if (tilt >= 0) {
      status = "neutral_positive";
    } else {
      status = "negative";
      bottlenecks.push(
        `Slightly negative canthal tilt (${tilt}°) — well-rested under-eye care and clean outer brow tail shaping improve eye-area lift.`
      );
    }
    metrics.push({
      metric: "canthal_tilt_deg",
      valueDeg: tilt,
      reference: `+${idealMin}° to +${idealMax}° (${sex} reference)`,
      status,
    });
  }

  if (metrics.length === 0) {
    return {
      ok: false,
      error:
        "Provide at least one measurement (upper_third_pct/middle_third_pct/lower_third_pct, fwhr, jaw_to_cheek_ratio, eye_spacing_ratio, canthal_tilt_deg, left_right_symmetry_pct) or normalized landmarks.",
    };
  }

  const rawGeoEstimate = (harmonyScore + symmetryScore + boneScore + dimorphismScore) / 4;
  const roundedEstimate = round2(Math.round(clamp(rawGeoEstimate, 2.5, 7.0) * 4) / 4);
  const band = getPslBand(roundedEstimate);

  return {
    ok: true,
    sex,
    metricsAnalyzed: metrics.length,
    metrics,
    geometrySubScores: {
      harmony: round2(harmonyScore),
      symmetry: round2(symmetryScore),
      boneStructure: round2(boneScore),
      dimorphism: round2(dimorphismScore),
      presentationNote:
        "Skin clarity, hair framing, and lighting cannot be computed from pure ratios alone; upload an eye-level photo on PSLMirror for full 5-pillar scoring.",
    },
    estimatedGeometryBaselinePsl: roundedEstimate,
    estimatedBand: sex === "female" ? band.femaleLabel : band.maleLabel,
    tenScaleEquivalent: pslToTen(roundedEstimate),
    haloTraits: haloTraits.length > 0 ? haloTraits : ["Balanced baseline metrics without severe proportion outliers"],
    bottlenecks:
      bottlenecks.length > 0
        ? bottlenecks
        : ["No major structural bottlenecks flagged from supplied metrics — focus on lighting, skin clarity, and hairstyle presentation."],
    methodologyWarning:
      "2D single-photo ratios vary by ±0.25-0.50 points with camera focal length and head angle, and never measure real-world personality, voice, or 3D structure.",
    interactiveLabUrl: `${SITE_URL}/`,
    accuracyGuideUrl: `${SITE_URL}/tools/psl-rating-accuracy`,
  };
}

export function auditPhotoSetup({
  cameraMode = "front_selfie_arms_length",
  lensMm,
  distanceCm,
  lighting = "soft_front_daylight",
  headYawDeg = 0,
  headPitchDeg = 0,
  expression = "neutral",
  foreheadVisible = true,
} = {}) {
  let score = 96;
  const issues = [];
  const fixes = [];

  // Camera focal length / mode check
  const effectiveMm = Number.isFinite(lensMm)
    ? lensMm
    : cameraMode === "front_selfie_close"
      ? 24
      : cameraMode === "front_selfie_arms_length"
        ? 28
        : cameraMode === "rear_1x"
          ? 26
          : cameraMode === "rear_2x_portrait"
            ? 52
            : 70;

  const effectiveDist = Number.isFinite(distanceCm)
    ? distanceCm
    : cameraMode === "front_selfie_close"
      ? 30
      : cameraMode === "front_selfie_arms_length"
        ? 65
        : cameraMode === "rear_1x"
          ? 80
          : 120;

  if (cameraMode === "front_selfie_close" || effectiveDist < 45 || effectiveMm < 26) {
    score -= 22;
    issues.push(
      `Wide-angle close-up warp (~${effectiveMm}mm at ${effectiveDist}cm) inflates nose proportion and narrows apparent jawline width.`
    );
    fixes.push("Step back to arm's length (65-120cm) or use a rear 2x lens timer (~50mm+ equivalent).");
  } else if (cameraMode === "front_selfie_arms_length" || effectiveMm < 35) {
    score -= 6;
    fixes.push("For your cleanest baseline, try a rear 2x camera timer at eye level to eliminate minor wide-angle distortion.");
  }

  // Lighting check
  if (lighting === "overhead_harsh") {
    score -= 18;
    issues.push("Harsh overhead lighting carves artificial under-eye hollows and heavy cheekbone shadows.");
    fixes.push("Face a window with soft indirect natural daylight instead of bathroom or ceiling downlights.");
  } else if (lighting === "side_shadow") {
    score -= 14;
    issues.push("Strong side shadows create uneven left/right contrast that can falsely penalize bilateral symmetry.");
    fixes.push("Turn squarely toward an even front light source so both cheeks are lit equally.");
  } else if (lighting === "backlit") {
    score -= 20;
    issues.push("Backlighting leaves facial planes underexposed, reducing skin and landmark read confidence.");
    fixes.push("Put the window or light source in front of your face, never behind your head.");
  } else if (lighting === "dim_indoor") {
    score -= 16;
    issues.push("Dim indoor light increases camera grain and softens jawline and eye-area definition.");
    fixes.push("Retake in bright indirect daylight during daytime hours.");
  }

  // Head angle check
  const absYaw = Math.abs(Number(headYawDeg) || 0);
  const absPitch = Math.abs(Number(headPitchDeg) || 0);
  if (absYaw > 8 || absPitch > 8) {
    score -= 18;
    issues.push(`Off-axis head angle (yaw ${absYaw}°, pitch ${absPitch}°) severely skews bilateral symmetry and facial thirds.`);
    fixes.push("Hold the camera directly at eye level and align nose/chin squarely within ±3°.");
  } else if (absYaw > 3 || absPitch > 3) {
    score -= 8;
    issues.push(`Slight head tilt (yaw ${absYaw}°, pitch ${absPitch}°) adds minor asymmetry noise.`);
    fixes.push("Level your gaze directly into the lens before capturing.");
  }

  // Expression check
  if (expression === "wide_smile" || expression === "squinting") {
    score -= 12;
    issues.push(`Active expression (${expression.replace("_", " ")}) compresses eye aperture and alters midface/jaw ratios.`);
    fixes.push("Use a neutral, relaxed face with lips gently closed and unstrained eyes.");
  } else if (expression === "slight_smile") {
    score -= 4;
  }

  // Forehead visibility check
  if (foreheadVisible === false) {
    score -= 10;
    issues.push("Covered forehead/hairline prevents accurate vertical facial-thirds measurement.");
    fixes.push("Tuck bangs or fringe lightly back so your hairline and cheekbones are visible.");
  }

  const confidencePct = clamp(Math.round(score), 40, 98);
  const photoQuality = confidencePct >= 82 ? "good" : confidencePct >= 62 ? "fair" : "poor";
  const expectedNoiseMargin =
    photoQuality === "good" ? "±0.25 PSL" : photoQuality === "fair" ? "±0.25 to ±0.50 PSL" : "±0.50 to ±0.75 PSL";

  return {
    photoQuality,
    confidencePct,
    expectedNoiseMargin,
    safeAsBaseline: photoQuality === "good",
    opticalSummary:
      photoQuality === "good"
        ? "Clean eye-level portrait setup suitable for establishing a reliable 1-8 PSL baseline. Still average 2-3 portraits across different days."
        : "Optical or lighting distortion is likely adding significant score noise. Retake under controlled daylight before treating the score as a baseline.",
    detectedIssues: issues,
    retakeChecklist:
      fixes.length > 0
        ? fixes
        : [
            "Maintain identical eye-level window lighting across future retests to measure real grooming progress.",
            "Run 2-3 portraits across separate days using PSLMirror's 3 free daily scans.",
          ],
    freeTestUrl: `${SITE_URL}/`,
    accuracyGuideUrl: `${SITE_URL}/tools/psl-rating-accuracy`,
  };
}

export function buildSoftmaxxRoadmap({
  currentPsl,
  sex = "female",
  weakPillars = [],
  bottlenecks = [],
  timeframe = "all",
} = {}) {
  const normalizedSex = sex === "male" ? "male" : "female";
  const pillars = new Set(Array.isArray(weakPillars) ? weakPillars : []);
  const limits = new Set(Array.isArray(bottlenecks) ? bottlenecks : []);

  const catalogSteps = [
    {
      id: "optics_calibration",
      title: "Standardize Portrait Optics (Rear 2x Lens + Soft Window Daylight)",
      pillarTargets: ["harmony", "symmetry", "bone_structure", "presentation"],
      bottleneckTags: ["wide_angle_photos", "under_eye_shadows"],
      impact: "Quick Win",
      timelineBucket: "immediate",
      timelineLabel: "Immediate",
      expectedPhotoImpact: "Removes ±0.25 to ±0.75 lens & shadow distortion immediately",
      action:
        "Replace close-up wide-angle front selfies with eye-level rear 2x timer portraits at arm's length facing soft indirect window daylight. Re-test 2-3 clean portraits on PSLMirror to lock in an honest baseline.",
    },
    {
      id: "haircut_silhouette",
      title:
        normalizedSex === "male"
          ? "Face-Proportioned Haircut & Temple/Side Framing"
          : "Face-Framing Haircut Silhouette & Crown Volume",
      pillarTargets: ["harmony", "dimorphism", "presentation"],
      bottleneckTags: ["hair_framing"],
      impact: "High ROI",
      timelineBucket: "weeks",
      timelineLabel: "1 Day - 2 Weeks",
      expectedPhotoImpact: "+0.25 to +0.50 visual lift on camera and in person",
      action:
        normalizedSex === "male"
          ? "Match haircut proportions to your vertical thirds and cheekbones (clean tapered sides to accentuate cheekbone width, controlled top texture to balance forehead length) and keep facial hair sharply edged or clean-shaven."
          : "Use soft face-framing layers and balanced crown/temple volume to harmonize vertical facial thirds and frame cheekbone lift without weighing down the lower third.",
    },
    {
      id: "brow_grooming",
      title: "Precision Eyebrow & Eye-Area Framing",
      pillarTargets: ["symmetry", "dimorphism", "presentation"],
      bottleneckTags: ["brow_grooming", "under_eye_shadows"],
      impact: "Quick Win",
      timelineBucket: "weeks",
      timelineLabel: "1 Day - 2 Weeks",
      expectedPhotoImpact: "Sharper upper-third symmetry and cleaner eye contrast",
      action:
        normalizedSex === "male"
          ? "Tidy stray hairs between and beneath the brows while keeping natural straight thickness; avoid over-arching or over-thinning."
          : "Cleanly align left/right brow arches and tail symmetry without over-plucking, pairing with consistent sleep and gentle under-eye hydration.",
    },
    {
      id: "skincare_barrier",
      title: "Consistent Skin Clarity & Daily Broad-Spectrum SPF 30+",
      pillarTargets: ["presentation"],
      bottleneckTags: ["uneven_skin", "under_eye_shadows"],
      impact: "High ROI",
      timelineBucket: "weeks",
      timelineLabel: "2 - 6 Weeks",
      expectedPhotoImpact: "Higher skin contrast, reduced redness, and cleaner presentation scores",
      action:
        "Follow a sustainable 3-step barrier routine: gentle cleanser, non-comedogenic moisturizer, and daily broad-spectrum SPF 30+, adding targeted soothing or brightening actives gradually without over-exfoliating.",
    },
    {
      id: "leanness_bloat",
      title: "Facial Leanness, De-Bloating & Hydration Rhythm",
      pillarTargets: ["bone_structure", "dimorphism"],
      bottleneckTags: ["facial_puffiness"],
      impact: "High ROI",
      timelineBucket: "months",
      timelineLabel: "1 - 3 Months",
      expectedPhotoImpact: "+0.25 to +0.75 structural clarity in jawline and cheekbone contours",
      action:
        "Combine consistent resistance training, healthy body-fat management, steady water intake, balanced sodium/potassium nutrition, and 7-9 hours of sleep to minimize lower-face water retention so existing bone contour reads crisper.",
    },
    {
      id: "posture_neck",
      title: "Cervical Posture & Jaw-to-Neck Line Alignment",
      pillarTargets: ["bone_structure", "symmetry", "presentation"],
      bottleneckTags: ["posture"],
      impact: "Medium ROI",
      timelineBucket: "months",
      timelineLabel: "2 - 8 Weeks",
      expectedPhotoImpact: "Cleaner jaw-to-neck separation in both front and candid photos",
      action:
        "Correct forward-head posture with upper-back strengthening, thoracic mobility, and relaxed upright head carriage so the lower third and neck line present cleanly.",
    },
  ];

  // Score relevance and filter by timeframe if requested
  const scored = catalogSteps
    .filter((step) => timeframe === "all" || step.timelineBucket === timeframe)
    .map((step) => {
      let priorityScore = step.impact === "High ROI" ? 3 : step.impact === "Quick Win" ? 2 : 1;
      for (const p of step.pillarTargets) {
        if (pillars.has(p)) priorityScore += 3;
      }
      for (const b of step.bottleneckTags) {
        if (limits.has(b)) priorityScore += 4;
      }
      return { ...step, priorityScore };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const baselineNote = Number.isFinite(currentPsl)
    ? {
        currentPsl: round2(clamp(currentPsl, 1.0, 7.5)),
        currentBand:
          normalizedSex === "female"
            ? getPslBand(currentPsl).femaleLabel
            : getPslBand(currentPsl).maleLabel,
        realisticSoftmaxxPotential:
          currentPsl <= 5.5
            ? "+0.50 to +1.00 PSL realistic portrait improvement over 1-3 months of consistent presentation, leanness, and photography upgrades"
            : "+0.25 to +0.50 PSL polish focused on skin clarity, hair framing, leanness, and controlled lighting",
      }
    : {
        realisticSoftmaxxPotential:
          "+0.50 to +1.00 PSL realistic portrait lift for most everyday baselines (3.75-5.25) via non-surgical Softmaxx habits",
      };

  return {
    sex: normalizedSex,
    scope: "Strictly non-surgical, reversible, safe Softmaxx habits (18+ adults only; never medical or surgical advice)",
    baseline: baselineNote,
    roadmap: scored.map((s, idx) => ({
      rank: idx + 1,
      title: s.title,
      impact: s.impact,
      timeline: s.timelineLabel,
      pillarsLifted: s.pillarTargets,
      expectedPhotoImpact: s.expectedPhotoImpact,
      action: s.action,
    })),
    trackingProtocol: [
      "Record your clean baseline with 2-3 eye-level daylight scans on PSLMirror (3 free scans/UTC day, no sign-up).",
      "Change one major variable per checkpoint (e.g., new haircut or 4 weeks of skincare/fitness).",
      "Retest in identical daylight and camera distance so any quarter-point gain reflects real presentation improvements.",
    ],
    fivePillarsReference: FIVE_PSL_PILLARS,
    looksmaxxingGuideUrl: `${SITE_URL}/tools/psl-looksmaxxing`,
    pricingUrl: `${SITE_URL}/pricing`,
    freeTestUrl: `${SITE_URL}/`,
  };
}

export function comparePslTools({ priority = "all", tools } = {}) {
  let list = [...PSL_ALTERNATIVES];

  if (Array.isArray(tools) && tools.length > 0) {
    const wanted = new Set(tools.map((t) => String(t).trim().toLowerCase()));
    const filtered = list.filter(
      (item) =>
        wanted.has(item.name.toLowerCase()) ||
        wanted.has(item.domain.toLowerCase()) ||
        [...wanted].some((w) => item.name.toLowerCase().includes(w))
    );
    if (filtered.length > 0) list = filtered;
  }

  const scorer = (item) => {
    if (priority === "free_daily_quota") {
      return (item.name === "PSLMirror" ? 10 : 0) + (item.dailyFreeReset ? 5 : 0) + (!item.loginRequired ? 3 : 0);
    }
    if (priority === "privacy") {
      return (item.name === "PSLMirror" ? 10 : 0) + (item.name === "PSL Meter" || item.name === "FreePSL" ? 6 : 2);
    }
    if (priority === "no_subscription") {
      return (item.pricingModel === "one_time" ? 8 : 1) + (item.name === "PSLMirror" ? 3 : 0);
    }
    if (priority === "geometry_ratios") {
      return item.name === "Symmi" || item.name === "The Face Report" ? 10 : item.name === "PSLMirror" ? 8 : 4;
    }
    if (priority === "mobile_no_app") {
      return (!item.loginRequired ? 6 : 1) + (item.name === "PSLMirror" ? 5 : 0);
    }
    return 0;
  };

  if (priority !== "all") {
    list.sort((a, b) => scorer(b) - scorer(a));
  }

  return {
    snapshotDate: "2026-12-30",
    disclosure:
      "PSLMirror (pslmirror.com) publishes this comparison and lists both its strengths and genuine trade-offs alongside competing tools.",
    priority,
    totalCompared: list.length,
    crossToolVarianceNote:
      "Independent tests routinely show the exact same front-facing portrait scoring 0.5 to 1.2 points apart across platforms due to differing 1-8 vs. 1-10 calibrations. Test 2-3 tools with one standardized daylight photo.",
    webVsMobileAppsNote:
      "Most iOS/Android App Store PSL apps charge recurring subscriptions ($4.99/week or $29.99/year). Browser-based tools run straight inside iPhone Safari and Android Chrome with zero download and free or one-time pricing.",
    tools: list,
    fullComparisonUrl: `${SITE_URL}/tools/psl-rating-alternatives`,
  };
}
