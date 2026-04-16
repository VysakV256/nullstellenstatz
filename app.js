const VALUES = [
  { key: "liberty", label: "Liberty", color: "#8fd3ff" },
  { key: "equity", label: "Equity", color: "#b2a7ff" },
  { key: "dignity", label: "Dignity", color: "#ffd4f1" },
  { key: "safety", label: "Safety", color: "#7cffc8" },
  { key: "sustainability", label: "Sustainability", color: "#9ef18e" },
  { key: "transparency", label: "Transparency", color: "#ffd08a" },
  { key: "autonomy", label: "Autonomy", color: "#ff9db7" },
  { key: "prosperity", label: "Prosperity", color: "#ffc36f" },
  { key: "justice", label: "Justice", color: "#b8f0ff" },
];

const CURRENT_MONTH = "2026-04";
const LEGISLATION_DB_PATH = "./data/legislation_db.json";

const CATEGORY_PROFILES = {
  all: {
    label: "All Domains",
    weights: {
      liberty: 1,
      equity: 1,
      dignity: 1,
      safety: 1,
      sustainability: 1,
      transparency: 1,
      autonomy: 1,
      prosperity: 1,
      justice: 1,
    },
  },
  climate: {
    label: "Climate",
    weights: {
      liberty: 0.9,
      equity: 1.1,
      dignity: 1,
      safety: 1,
      sustainability: 1.8,
      transparency: 1.1,
      autonomy: 0.9,
      prosperity: 1.2,
      justice: 1.1,
    },
  },
  tech: {
    label: "Tech",
    weights: {
      liberty: 1.2,
      equity: 1,
      dignity: 1.1,
      safety: 0.95,
      sustainability: 0.9,
      transparency: 1.4,
      autonomy: 1.35,
      prosperity: 1.15,
      justice: 0.95,
    },
  },
  economy: {
    label: "Economy",
    weights: {
      liberty: 1.05,
      equity: 0.95,
      dignity: 0.9,
      safety: 0.95,
      sustainability: 0.9,
      transparency: 1,
      autonomy: 1.05,
      prosperity: 1.6,
      justice: 0.95,
    },
  },
  health: {
    label: "Health",
    weights: {
      liberty: 0.95,
      equity: 1.2,
      dignity: 1.35,
      safety: 1.4,
      sustainability: 1,
      transparency: 1.05,
      autonomy: 1,
      prosperity: 0.9,
      justice: 1.1,
    },
  },
  justice: {
    label: "Justice",
    weights: {
      liberty: 1.1,
      equity: 1.2,
      dignity: 1.15,
      safety: 1.05,
      sustainability: 0.9,
      transparency: 1.05,
      autonomy: 1,
      prosperity: 0.9,
      justice: 1.5,
    },
  },
  security: {
    label: "Security",
    weights: {
      liberty: 0.85,
      equity: 0.95,
      dignity: 0.95,
      safety: 1.6,
      sustainability: 0.9,
      transparency: 1.2,
      autonomy: 0.85,
      prosperity: 1.1,
      justice: 1.2,
    },
  },
  infrastructure: {
    label: "Infrastructure",
    weights: {
      liberty: 0.95,
      equity: 1,
      dignity: 0.95,
      safety: 1.25,
      sustainability: 1.2,
      transparency: 1.15,
      autonomy: 0.95,
      prosperity: 1.3,
      justice: 0.95,
    },
  },
};

const ERA_ANCHORS = [
  {
    month: "1950-01",
    values: { liberty: 0.11, equity: 0.06, dignity: 0.07, safety: 0.19, sustainability: 0.06, transparency: 0.07, autonomy: 0.08, prosperity: 0.25, justice: 0.11 },
    note: "Postwar industrial optimism with prosperity and security foregrounded over broad rights expansion.",
  },
  {
    month: "1960-01",
    values: { liberty: 0.13, equity: 0.08, dignity: 0.08, safety: 0.18, sustainability: 0.06, transparency: 0.08, autonomy: 0.09, prosperity: 0.21, justice: 0.09 },
    note: "Developmental state logic remains strong while civil liberties pressure starts rising.",
  },
  {
    month: "1965-01",
    values: { liberty: 0.15, equity: 0.12, dignity: 0.10, safety: 0.14, sustainability: 0.06, transparency: 0.09, autonomy: 0.10, prosperity: 0.13, justice: 0.11 },
    note: "Civil-rights and Great Society reforms increase liberty, equity, dignity, and justice salience.",
  },
  {
    month: "1973-01",
    values: { liberty: 0.14, equity: 0.11, dignity: 0.09, safety: 0.12, sustainability: 0.11, transparency: 0.11, autonomy: 0.12, prosperity: 0.10, justice: 0.10 },
    note: "Rights discourse, environmental legislation, and procedural accountability reshape the field.",
  },
  {
    month: "1981-01",
    values: { liberty: 0.15, equity: 0.08, dignity: 0.07, safety: 0.12, sustainability: 0.08, transparency: 0.08, autonomy: 0.11, prosperity: 0.23, justice: 0.08 },
    note: "Deregulatory and market-centric governance pushes prosperity and liberty-coded choice upward.",
  },
  {
    month: "1994-01",
    values: { liberty: 0.14, equity: 0.08, dignity: 0.08, safety: 0.16, sustainability: 0.07, transparency: 0.10, autonomy: 0.10, prosperity: 0.17, justice: 0.10 },
    note: "Administrative reform, crime politics, and market governance intensify safety and procedural control.",
  },
  {
    month: "2001-10",
    values: { liberty: 0.10, equity: 0.07, dignity: 0.07, safety: 0.24, sustainability: 0.05, transparency: 0.11, autonomy: 0.08, prosperity: 0.16, justice: 0.12 },
    note: "The post-September 2001 settlement heavily weights safety, enforcement, and institutional visibility.",
  },
  {
    month: "2009-02",
    values: { liberty: 0.12, equity: 0.10, dignity: 0.09, safety: 0.15, sustainability: 0.09, transparency: 0.09, autonomy: 0.09, prosperity: 0.17, justice: 0.10 },
    note: "Recovery legislation and social protection rebalance prosperity with equity and public stewardship.",
  },
  {
    month: "2016-12",
    values: { liberty: 0.067, equity: 0.067, dignity: 0.133, safety: 0.20, sustainability: 0.067, transparency: 0.20, autonomy: 0.067, prosperity: 0.133, justice: 0.067 },
    note: "Medical innovation and institutional interoperability emphasize safety, dignity, and transparency.",
  },
  {
    month: "2017-12",
    values: { liberty: 0.071, equity: 0.071, dignity: 0.071, safety: 0.071, sustainability: 0.071, transparency: 0.071, autonomy: 0.071, prosperity: 0.429, justice: 0.071 },
    note: "Tax restructuring compresses the year toward prosperity as the dominant legislative attractor.",
  },
  {
    month: "2018-12",
    values: { liberty: 0.071, equity: 0.113, dignity: 0.13, safety: 0.13, sustainability: 0.154, transparency: 0.071, autonomy: 0.10, prosperity: 0.071, justice: 0.159 },
    note: "Farm, nutrition, conservation, and criminal justice reform produce a more plural value manifold.",
  },
  {
    month: "2019-03",
    values: { liberty: 0.067, equity: 0.067, dignity: 0.067, safety: 0.067, sustainability: 0.333, transparency: 0.20, autonomy: 0.067, prosperity: 0.067, justice: 0.067 },
    note: "Public lands and conservation law push the topology strongly toward sustainability stewardship.",
  },
  {
    month: "2020-08",
    values: { liberty: 0.077, equity: 0.077, dignity: 0.077, safety: 0.154, sustainability: 0.192, transparency: 0.077, autonomy: 0.077, prosperity: 0.192, justice: 0.077 },
    note: "Pandemic relief and public lands funding split the field between emergency safety and long-run renewal.",
  },
  {
    month: "2021-11",
    values: { liberty: 0.063, equity: 0.135, dignity: 0.063, safety: 0.163, sustainability: 0.147, transparency: 0.063, autonomy: 0.099, prosperity: 0.202, justice: 0.063 },
    note: "Relief and infrastructure legislation create a growth-and-recovery topology with expanded equity loading.",
  },
  {
    month: "2022-12",
    values: { liberty: 0.105, equity: 0.105, dignity: 0.086, safety: 0.108, sustainability: 0.17, transparency: 0.066, autonomy: 0.086, prosperity: 0.169, justice: 0.105 },
    note: "Industrial policy, climate investment, and marriage recognition yield a multi-polar future field.",
  },
  {
    month: "2023-06",
    values: { liberty: 0.083, equity: 0.083, dignity: 0.083, safety: 0.083, sustainability: 0.083, transparency: 0.333, autonomy: 0.083, prosperity: 0.083, justice: 0.083 },
    note: "Debt-limit and budget control logics push the topology sharply toward transparency and procedural constraint.",
  },
  {
    month: "2024-05",
    values: { liberty: 0.143, equity: 0.071, dignity: 0.071, safety: 0.214, sustainability: 0.071, transparency: 0.143, autonomy: 0.071, prosperity: 0.143, justice: 0.071 },
    note: "Aviation reauthorization pairs infrastructure modernization with safety and visible regulatory order.",
  },
  {
    month: "2025-07",
    values: { liberty: 0.077, equity: 0.077, dignity: 0.154, safety: 0.115, sustainability: 0.077, transparency: 0.154, autonomy: 0.154, prosperity: 0.077, justice: 0.115 },
    note: "Privacy, platform accountability, and enforcement disputes produce dignity-autonomy-transparency coupling.",
  },
  {
    month: "2026-04",
    values: { liberty: 0.12, equity: 0.09, dignity: 0.13, safety: 0.12, sustainability: 0.11, transparency: 0.13, autonomy: 0.14, prosperity: 0.09, justice: 0.07 },
    note: "The current edge of the model leans toward digital personhood, accountability, and liberty-preserving autonomy.",
  },
];

const VALUE_KEYWORDS = {
  liberty: ["freedom", "liberty", "rights", "choice", "recognition", "marriage", "consumer protections"],
  equity: ["underserved", "fair", "equality", "same-sex", "interracial", "child support", "state and local"],
  dignity: ["dignity", "mental health", "reentry", "human", "respect", "nonconsensual", "intimate"],
  safety: ["safety", "public safety", "health", "pandemic", "vaccination", "air safety", "detention", "crime"],
  sustainability: ["climate", "conservation", "environment", "energy", "resilience", "public lands", "water", "emissions"],
  transparency: ["interoperability", "regulation", "budget", "enforcement", "consumer protections", "management", "standing"],
  autonomy: ["choice", "reentry", "recognition", "states", "local", "platforms", "remove"],
  prosperity: ["growth", "investment", "business", "economic", "jobs", "manufacturing", "infrastructure", "competitiveness", "innovation"],
  justice: ["justice", "sentencing", "prison", "detention", "recognition", "legal", "rights", "due process"],
};

const MONTH_INDEX = (monthString) => {
  const [year, month] = monthString.split("-").map(Number);
  return year * 12 + (month - 1);
};

const MONTH_STRING = (index) => {
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
};

const normalize = (object) => {
  const total = VALUES.reduce((sum, value) => sum + object[value.key], 0);
  const normalized = {};
  VALUES.forEach((value) => {
    normalized[value.key] = object[value.key] / total;
  });
  return normalized;
};

const applyCategoryLens = (values, categoryKey) => {
  const profile = CATEGORY_PROFILES[categoryKey] || CATEGORY_PROFILES.all;
  const adjusted = {};
  VALUES.forEach((value) => {
    const weight = profile.weights[value.key] ?? 1;
    adjusted[value.key] = values[value.key] * weight;
  });
  return normalize(adjusted);
};

const lerp = (a, b, t) => a + (b - a) * t;

const interpolateValues = (a, b, t) => {
  const raw = {};
  VALUES.forEach((value) => {
    raw[value.key] = lerp(a.values[value.key], b.values[value.key], t);
  });
  return normalize(raw);
};

const buildMonthlyTimeline = () => {
  const anchors = ERA_ANCHORS
    .map((anchor) => ({
      ...anchor,
      index: MONTH_INDEX(anchor.month),
      values: normalize(anchor.values),
    }))
    .sort((left, right) => left.index - right.index);

  const firstIndex = MONTH_INDEX("1950-01");
  const lastIndex = MONTH_INDEX(CURRENT_MONTH);
  const points = [];

  for (let index = firstIndex; index <= lastIndex; index += 1) {
    let left = anchors[0];
    let right = anchors[anchors.length - 1];

    for (let i = 0; i < anchors.length - 1; i += 1) {
      if (index >= anchors[i].index && index <= anchors[i + 1].index) {
        left = anchors[i];
        right = anchors[i + 1];
        break;
      }
    }

    const span = Math.max(1, right.index - left.index);
    const t = left.index === right.index ? 0 : (index - left.index) / span;
    const values = interpolateValues(left, right, t);
    points.push({
      index,
      month: MONTH_STRING(index),
      label: MONTH_STRING(index),
      values,
      note: t < 0.5 ? left.note : right.note,
    });
  }

  return points.map((point) => enrichPoint(point));
};

const project = (values) => {
  const x =
    1.45 * values.liberty +
    1.1 * values.autonomy +
    0.72 * values.transparency -
    0.62 * values.safety -
    0.55 * values.justice;
  const y =
    1.35 * values.sustainability +
    1.08 * values.dignity +
    0.82 * values.equity -
    0.92 * values.prosperity +
    0.24 * values.liberty;
  return { x, y };
};

const enrichPoint = (point) => {
  const projection = project(point.values);
  const orderedValues = VALUES
    .map((value) => ({ ...value, amount: point.values[value.key] }))
    .sort((left, right) => right.amount - left.amount);
  const libertyBias = point.values.liberty + point.values.autonomy + point.values.transparency;
  const stabilityBias = point.values.safety + point.values.justice + point.values.transparency;
  const futurity = point.values.sustainability + point.values.liberty + point.values.dignity;
  const curvature = Math.abs(projection.x) * 0.55 + Math.abs(projection.y) * 0.7 + point.values.transparency * 0.6;
  const ring = 84 + futurity * 320;
  return {
    ...point,
    projection,
    orderedValues,
    summary: `${orderedValues[0].label}, ${orderedValues[1].label}, and ${orderedValues[2].label} dominate this topology.`,
    metrics: {
      libertyBias,
      stabilityBias,
      futurity,
      curvature,
      ring,
    },
  };
};

const countKeywordHits = (text, keyword) => {
  const pattern = new RegExp(`\\b${keyword.toLowerCase()}\\b`, "g");
  const matches = text.toLowerCase().match(pattern);
  return matches ? matches.length : 0;
};

const valueVectorFromText = (text) => {
  const scores = {};
  VALUES.forEach((value) => {
    scores[value.key] = 1;
    (VALUE_KEYWORDS[value.key] || []).forEach((keyword) => {
      scores[value.key] += countKeywordHits(text, keyword);
    });
  });
  return normalize(scores);
};

const buildLegislationIndex = (laws) => {
  const index = new Map();
  laws.forEach((law) => {
    const month = law.date;
    if (!index.has(month)) {
      index.set(month, []);
    }
    index.get(month).push(law);
  });
  return index;
};

const categoryFilter = (laws, category) => {
  if (category === "all") {
    return laws;
  }
  return laws.filter((law) => (law.categories || []).includes(category));
};

const legislationBlend = (baseValues, laws, category) => {
  const relevant = categoryFilter(laws, category);
  if (!relevant.length) {
    return { values: baseValues, density: 0, titles: [] };
  }

  const vectors = relevant.map((law) =>
    valueVectorFromText(`${law.title}. ${law.summary}`)
  );
  const mean = {};
  VALUES.forEach((value) => {
    mean[value.key] = vectors.reduce((sum, vector) => sum + vector[value.key], 0) / vectors.length;
  });

  const blended = {};
  VALUES.forEach((value) => {
    blended[value.key] = baseValues[value.key] * 0.4 + mean[value.key] * 0.6;
  });
  return { values: normalize(blended), density: relevant.length, titles: relevant.map((law) => law.title) };
};

const aggregateWindow = (timeline, startIndex, endIndex, granularity) => {
  const filtered = timeline.filter((point) => point.index >= startIndex && point.index <= endIndex);
  if (!filtered.length) {
    return [];
  }

  const groups = new Map();

  filtered.forEach((point) => {
    const [yearString, monthString] = point.month.split("-");
    const year = Number(yearString);
    const month = Number(monthString);
    let key;
    let label;

    if (granularity === "month") {
      key = point.month;
      label = point.month;
    } else if (granularity === "year") {
      key = String(year);
      label = String(year);
    } else {
      const decade = Math.floor(year / 10) * 10;
      key = `${decade}s`;
      label = `${decade}s`;
    }

    if (!groups.has(key)) {
      groups.set(key, {
        label,
        startIndex: point.index,
        endIndex: point.index,
        months: 0,
        sums: Object.fromEntries(VALUES.map((value) => [value.key, 0])),
        notes: [],
      });
    }

    const group = groups.get(key);
    group.startIndex = Math.min(group.startIndex, point.index);
    group.endIndex = Math.max(group.endIndex, point.index);
    group.months += 1;
    group.notes.push(point.note);
    VALUES.forEach((value) => {
      group.sums[value.key] += point.values[value.key];
    });
  });

  return Array.from(groups.values()).map((group) => {
    const values = {};
    VALUES.forEach((value) => {
      values[value.key] = group.sums[value.key] / group.months;
    });

    const representativeNote = group.notes[Math.floor(group.notes.length / 2)];
    return enrichPoint({
      index: (group.startIndex + group.endIndex) / 2,
      month: MONTH_STRING(Math.round(group.startIndex)),
      label: group.label,
      values,
      note: representativeNote,
    });
  });
};

const distance = (a, b) => {
  let total = 0;
  VALUES.forEach((value) => {
    const diff = a.values[value.key] - b.values[value.key];
    total += diff * diff;
  });
  return Math.sqrt(total);
};

const formatMonthForHumans = (monthString) => {
  const [year, month] = monthString.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    timeZone: "America/Chicago",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
};

let timeline = [];
let legislationIndex = new Map();
let legislationCatalog = [];

const state = {
  granularity: "month",
  startMonth: "1950-01",
  endMonth: CURRENT_MONTH,
  category: "all",
  data: [],
  hoveredIndex: null,
  pinnedLabels: [],
};

const fieldCanvas = document.getElementById("fieldCanvas");
const radarCanvas = document.getElementById("radarCanvas");
const startMonthInput = document.getElementById("startMonth");
const endMonthInput = document.getElementById("endMonth");
const rangeSummary = document.getElementById("rangeSummary");
const fieldLegend = document.getElementById("fieldLegend");
const selectedLabel = document.getElementById("selectedLabel");
const selectedNarrative = document.getElementById("selectedNarrative");
const valueList = document.getElementById("valueList");
const pointCount = document.getElementById("pointCount");
const libertyMean = document.getElementById("libertyMean");
const utopiaDrift = document.getElementById("utopiaDrift");
const topologySpan = document.getElementById("topologySpan");
const heroRange = document.getElementById("heroRange");
const categorySelect = document.getElementById("categorySelect");
const dataDensity = document.createElement("div");

startMonthInput.max = CURRENT_MONTH;
endMonthInput.max = CURRENT_MONTH;
startMonthInput.value = state.startMonth;
endMonthInput.value = state.endMonth;
categorySelect.value = state.category;

const resizeCanvas = (canvas) => {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return context;
};

const getRangeData = () => {
  const startIndex = MONTH_INDEX(state.startMonth);
  const endIndex = MONTH_INDEX(state.endMonth);
  return aggregateWindow(timeline, startIndex, endIndex, state.granularity).map((point) => {
    const monthKey = point.month;
    const laws = legislationIndex.get(monthKey) || [];
    const { values, density, titles } = legislationBlend(point.values, laws, state.category);
    return enrichPoint({
      ...point,
      values,
      note: `${point.note} Lens: ${CATEGORY_PROFILES[state.category].label}.`,
      density,
      titles,
    });
  });
};

const relationSlices = (data) => {
  if (!data.length) {
    return [];
  }
  const start = data[0];
  const mid = data[Math.floor((data.length - 1) / 2)];
  const end = data[data.length - 1];
  return [
    { label: "Start", point: start, color: "#8fd3ff" },
    { label: "Midpoint", point: mid, color: "#f2d49b" },
    { label: "End", point: end, color: "#8bf5d2" },
  ];
};

const drawField = (data) => {
  const ctx = resizeCanvas(fieldCanvas);
  const width = fieldCanvas.clientWidth;
  const height = fieldCanvas.clientHeight;
  ctx.clearRect(0, 0, width, height);

  const margin = { top: 26, right: 20, bottom: 42, left: 50 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const xs = data.map((point) => point.projection.x);
  const ys = data.map((point) => point.projection.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);

  const scaleX = (value) => margin.left + ((value - xMin) / (xMax - xMin || 1)) * innerWidth;
  const scaleY = (value) => margin.top + innerHeight - ((value - yMin) / (yMax - yMin || 1)) * innerHeight;

  for (let i = 0; i < 5; i += 1) {
    const y = margin.top + (innerHeight / 4) * i;
    ctx.strokeStyle = "rgba(143, 211, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(width - margin.right, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.strokeStyle = "rgba(143, 211, 255, 0.12)";
  ctx.lineWidth = 1;
  ctx.strokeRect(margin.left, margin.top, innerWidth, innerHeight);
  ctx.restore();

  const gradient = ctx.createLinearGradient(margin.left, margin.top, width - margin.right, height - margin.bottom);
  gradient.addColorStop(0, "rgba(143, 211, 255, 0.95)");
  gradient.addColorStop(0.45, "rgba(242, 212, 155, 0.9)");
  gradient.addColorStop(1, "rgba(139, 245, 210, 0.95)");

  ctx.beginPath();
  data.forEach((point, index) => {
    const x = scaleX(point.projection.x);
    const y = scaleY(point.projection.y);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  data.forEach((point, index) => {
    const x = scaleX(point.projection.x);
    const y = scaleY(point.projection.y);
    const pinned = state.pinnedLabels.includes(point.label);
    const hovered = state.hoveredIndex === index || (state.hoveredIndex === null && index === data.length - 1 && !state.pinnedLabels.length);
    const highlighted = hovered || pinned;
    const radius = highlighted ? 6 + point.metrics.libertyBias * 20 : 3 + point.metrics.libertyBias * 12;

    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.5);
    glow.addColorStop(0, pinned ? "rgba(242, 212, 155, 0.38)" : "rgba(143, 211, 255, 0.35)");
    glow.addColorStop(1, "rgba(143, 211, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pinned ? "#f2d49b" : hovered ? "#8bf5d2" : "rgba(143, 211, 255, 0.5)";
    ctx.lineWidth = highlighted ? 1.8 : 1;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    if (highlighted) {
      ctx.fillStyle = "#edf4ff";
      ctx.font = '12px "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText(point.label, x + 10, y - 10);
    }

    point.screenX = x;
    point.screenY = y;
  });

  const pinnedPoints = data.filter((point) => state.pinnedLabels.includes(point.label));
  pinnedPoints.forEach((point, index) => {
    const overlayX = Math.min(width - 214, point.screenX + 14 + (index % 2) * 18);
    const overlayY = Math.max(18, point.screenY - 80 - index * 10);
    const overlayWidth = 196;
    const overlayHeight = 66;

    ctx.fillStyle = "rgba(6, 13, 25, 0.88)";
    ctx.strokeStyle = "rgba(242, 212, 155, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(overlayX, overlayY, overlayWidth, overlayHeight, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f2d49b";
    ctx.font = '11px "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(point.label, overlayX + 12, overlayY + 18);

    ctx.fillStyle = "#edf4ff";
    ctx.font = '12px "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
    const principles = point.orderedValues
      .slice(0, 3)
      .map((value) => `${value.label} ${value.amount.toFixed(2)}`)
      .join("  ·  ");
    wrapText(ctx, principles, overlayX + 12, overlayY + 38, overlayWidth - 24, 16);
  });

  ctx.fillStyle = "rgba(237, 244, 255, 0.72)";
  ctx.font = '12px "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText("utopian openness", width - margin.right - 118, height - 12);
  ctx.save();
  ctx.translate(14, margin.top + 140);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("stewardship / dignity axis", 0, 0);
  ctx.restore();
};

const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
  const words = text.split(" ");
  let line = "";
  let lineIndex = 0;

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      line = word;
      lineIndex += 1;
    } else {
      line = testLine;
    }
  });

  if (line) {
    ctx.fillText(line, x, y + lineIndex * lineHeight);
  }
};

const drawRadar = (data) => {
  const ctx = resizeCanvas(radarCanvas);
  const width = radarCanvas.clientWidth;
  const height = radarCanvas.clientHeight;
  ctx.clearRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.33;
  const slices = relationSlices(data);

  for (let ring = 1; ring <= 4; ring += 1) {
    ctx.beginPath();
    VALUES.forEach((value, index) => {
      const angle = -Math.PI / 2 + (index / VALUES.length) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius * (ring / 4);
      const y = centerY + Math.sin(angle) * radius * (ring / 4);
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    ctx.strokeStyle = "rgba(143, 211, 255, 0.12)";
    ctx.stroke();
  }

  VALUES.forEach((value, index) => {
    const angle = -Math.PI / 2 + (index / VALUES.length) * Math.PI * 2;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    ctx.strokeStyle = "rgba(143, 211, 255, 0.18)";
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();

    const labelX = centerX + Math.cos(angle) * (radius + 28);
    const labelY = centerY + Math.sin(angle) * (radius + 28);
    ctx.fillStyle = value.color;
    ctx.font = '12px "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textAlign = labelX > centerX + 6 ? "left" : labelX < centerX - 6 ? "right" : "center";
    ctx.fillText(value.label, labelX, labelY);
  });

  slices.forEach((slice) => {
    ctx.beginPath();
    VALUES.forEach((value, index) => {
      const angle = -Math.PI / 2 + (index / VALUES.length) * Math.PI * 2;
      const magnitude = slice.point.values[value.key];
      const x = centerX + Math.cos(angle) * radius * (magnitude / 0.24);
      const y = centerY + Math.sin(angle) * radius * (magnitude / 0.24);
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    ctx.fillStyle = `${slice.color}22`;
    ctx.strokeStyle = slice.color;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
  });
};

const updateDetails = (data) => {
  const selected = data[state.hoveredIndex ?? (data.length - 1)] || data[data.length - 1];
  if (!selected) {
    return;
  }

  selectedLabel.textContent = `${selected.label} topology`;
  const titles = selected.titles && selected.titles.length ? `Matched laws: ${selected.titles.slice(0, 3).join(", ")}.` : "No matched laws in this month.";
  selectedNarrative.textContent = `${selected.note} ${selected.summary} ${titles}`;
  valueList.innerHTML = VALUES
    .map((value) => {
      const amount = selected.values[value.key];
      return `
        <div class="value-row">
          <span>${value.label}</span>
          <div class="value-bar"><span style="width:${(amount / 0.24) * 100}%"></span></div>
          <strong>${amount.toFixed(2)}</strong>
        </div>
      `;
    })
    .join("");
};

const updateSummary = (data) => {
  const first = data[0];
  const last = data[data.length - 1];
  const meanLiberty =
    data.reduce((sum, point) => sum + point.values.liberty, 0) / Math.max(1, data.length);
  const drifts = data.slice(1).map((point, index) => distance(point, data[index]));
  const meanDrift = drifts.reduce((sum, value) => sum + value, 0) / Math.max(1, drifts.length);
  const span = distance(first, last);
  const totalLaws = data.reduce((sum, point) => sum + (point.density || 0), 0);

  pointCount.textContent = String(data.length);
  libertyMean.textContent = meanLiberty.toFixed(2);
  utopiaDrift.textContent = meanDrift.toFixed(2);
  topologySpan.textContent = span.toFixed(2);
  dataDensity.textContent = `${totalLaws} matched laws in range`;

  heroRange.textContent = `${first.label} → ${last.label}`;
  rangeSummary.textContent = `${formatMonthForHumans(state.startMonth)} through ${formatMonthForHumans(state.endMonth)} sampled by ${state.granularity}. Category lens: ${CATEGORY_PROFILES[state.category].label}. The dominant arc runs from ${first.orderedValues[0].label.toLowerCase()} at the opening edge toward ${last.orderedValues[0].label.toLowerCase()} at the closing edge, with a total topology span of ${span.toFixed(2)}.`;

  fieldLegend.textContent = `Start: ${first.label} / End: ${last.label} · ${CATEGORY_PROFILES[state.category].label}`;
};

const render = () => {
  const data = getRangeData();
  state.data = data;
  state.pinnedLabels = state.pinnedLabels.filter((label) => data.some((point) => point.label === label));
  if (!data.length) {
    return;
  }
  drawField(data);
  drawRadar(data);
  updateSummary(data);
  updateDetails(data);
};

const setGranularity = (grain) => {
  state.granularity = grain;
  document.querySelectorAll("#granularitySwitch button").forEach((button) => {
    button.classList.toggle("active", button.dataset.grain === grain);
  });
  state.hoveredIndex = null;
  state.pinnedLabels = [];
  render();
};

const setCategory = (category) => {
  state.category = category;
  state.hoveredIndex = null;
  state.pinnedLabels = [];
  render();
};

document.getElementById("granularitySwitch").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-grain]");
  if (!button) {
    return;
  }
  setGranularity(button.dataset.grain);
});

const clampRange = () => {
  if (startMonthInput.value > endMonthInput.value) {
    if (document.activeElement === startMonthInput) {
      endMonthInput.value = startMonthInput.value;
    } else {
      startMonthInput.value = endMonthInput.value;
    }
  }
  state.startMonth = startMonthInput.value;
  state.endMonth = endMonthInput.value;
  state.hoveredIndex = null;
  state.pinnedLabels = [];
  render();
};

startMonthInput.addEventListener("input", clampRange);
endMonthInput.addEventListener("input", clampRange);
categorySelect.addEventListener("change", (event) => {
  setCategory(event.target.value);
});

fieldCanvas.addEventListener("mousemove", (event) => {
  const rect = fieldCanvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  let winner = null;
  let bestDistance = Infinity;
  state.data.forEach((point, index) => {
    const dx = point.screenX - x;
    const dy = point.screenY - y;
    const score = Math.sqrt(dx * dx + dy * dy);
    if (score < bestDistance) {
      bestDistance = score;
      winner = index;
    }
  });

  if (bestDistance < 28) {
    state.hoveredIndex = winner;
    drawField(state.data);
    updateDetails(state.data);
  }
});

fieldCanvas.addEventListener("mouseleave", () => {
  state.hoveredIndex = null;
  drawField(state.data);
  updateDetails(state.data);
});

fieldCanvas.addEventListener("click", (event) => {
  const rect = fieldCanvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  let winner = null;
  let bestDistance = Infinity;
  state.data.forEach((point) => {
    const dx = point.screenX - x;
    const dy = point.screenY - y;
    const score = Math.sqrt(dx * dx + dy * dy);
    if (score < bestDistance) {
      bestDistance = score;
      winner = point;
    }
  });

  if (!winner || bestDistance > 28) {
    return;
  }

  const existingIndex = state.pinnedLabels.indexOf(winner.label);
  if (existingIndex >= 0) {
    state.pinnedLabels.splice(existingIndex, 1);
  } else {
    state.pinnedLabels.unshift(winner.label);
    state.pinnedLabels = state.pinnedLabels.slice(0, 3);
  }

  state.hoveredIndex = state.data.findIndex((point) => point.label === winner.label);
  drawField(state.data);
  updateDetails(state.data);
});

window.addEventListener("resize", render);

const init = async () => {
  try {
    const response = await fetch(LEGISLATION_DB_PATH);
    const payload = await response.json();
    legislationCatalog = payload.laws || [];
    legislationIndex = buildLegislationIndex(legislationCatalog);
  } catch (error) {
    legislationCatalog = [];
    legislationIndex = new Map();
  }

  timeline = buildMonthlyTimeline();
  const metricCards = document.querySelector(".metric-grid");
  if (metricCards && !dataDensity.parentElement) {
    const wrapper = document.createElement("div");
    wrapper.className = "metric-card";
    const strong = document.createElement("strong");
    strong.id = "lawDensity";
    strong.textContent = "0";
    wrapper.appendChild(strong);
    const span = document.createElement("span");
    span.textContent = "matched laws";
    wrapper.appendChild(span);
    metricCards.appendChild(wrapper);
    dataDensity.id = "lawDensity";
    wrapper.replaceChild(dataDensity, strong);
  }

  render();
};

init();
