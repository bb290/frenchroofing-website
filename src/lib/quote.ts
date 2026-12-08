// Guided Instant Estimate: prices, choices and the quote math, shared by the widget (src/components/QuoteFlow.tsx)
// and the server route that emails the quote (src/app/api/quote/route.ts), so the server works the quote out itself
// instead of trusting text from the browser. Decisions: operations/quote-flow/journey-map.md.

import type { QuoteSection } from "./quote-email";

export const ONE_CALL = 180;
export const STANDARD = 250;
export const CAP_HOURS = 6;
export const MAINT_DISCOUNT = 500;
export const BASE_PRICE_PER_SQUARE = 500;
// Placeholder until Brittany records the Next Steps voiceover video (currently the "Meet the crew" video).
export const VIDEO_ID = "0hqL0UgHZUI";
export const VIDEO_START = 32;
export const VIDEO_TITLE = "Next Steps: Roof Assessment & Finalized Estimate";
export const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}&t=${VIDEO_START}s`;

// Hours: Brittany, 2026-12-07. Tips: short facts from the site's own guides (no links out).
export const PROBLEMS = [
  { id: "leak", icon: "leak", label: "Leak", hours: [2, 4], tips: [
    "Most leaks start at flashing, pipe boots or missing shingles.",
    "A stain that comes back after a fix usually means flashing.",
  ] },
  { id: "shingles", icon: "shingles", label: "Missing or loose shingles", hours: [1, 2], tips: [
    "Stay off the roof. Photos from the ground are enough.",
    "A few missing tabs is a standard repair.",
    "Exposed underlayment only holds out so long in Oregon rain.",
  ] },
  { id: "flashing", icon: "flashing", label: "Flashing, seal or pipe vent", hours: [1, 2], tips: [
    "Flashing seals where the roof meets chimneys, walls and skylights.",
    "Pipe boots dry out and crack in 10 to 15 years.",
    "A real fix replaces the metal, not another bead of caulk.",
  ] },
  { id: "vent", icon: "vent", label: "Broken vent, poor ventilation or add vents", hours: [3, 5], tips: [
    "Air comes in at the soffits and out near the ridge. Both halves matter.",
    "Poor airflow bakes shingles in summer and traps moisture in winter.",
    "Don't mix vent types. Box vents and a ridge vent fight each other.",
  ] },
  { id: "gutter", icon: "gutter", label: "Gutter or downspout needs reconnecting", hours: [1, 2], tips: [
    "Loose gutters dump water down the siding and at the foundation.",
    "Water backs into the fascia, and rot starts at the roof edge.",
  ] },
  { id: "soffit", icon: "soffit", label: "Soffit repair", hours: [2, 3], tips: [
    "Soffits are the underside of the eaves.",
    "Their vents are where your attic breathes in.",
  ] },
  { id: "storm", icon: "storm", label: "Storm damage", hours: null, tips: [
    "Stay off the roof and keep water out of the house.",
    "Photograph everything before cleanup. The photos are the claim.",
    "Don't sign anything on day one.",
  ] },
  { id: "moss", icon: "moss", label: "Moss", hours: null, tips: [
    "Moss holds water on shingles and lifts their edges.",
    "Never pressure-wash. It strips granules and can void the warranty.",
  ] },
  { id: "other", icon: "other", label: "Something else", hours: null, tips: [] },
] as const;

export const DECIDE_TIPS = [
  "One problem in one spot? Repair.",
  "Worn shingles on every slope? Replace.",
  "Third or fourth repair? The math has flipped.",
  "A new roof resets shingles, underlayment, flashing and boots at once.",
];

export const AGES = ["Under 10 yrs", "10-20 yrs", "20+ yrs", "Not sure"] as const;
export const URGENCY = ["Leaking now", "Can wait"] as const;

export const SIZES = [
  { id: "small", label: "Small", sqft: "1,000-1,500 sq ft", squares: 12, scale: 0.62 },
  { id: "medium", label: "Medium", sqft: "1,500-2,500 sq ft", squares: 20, scale: 0.76 },
  { id: "large", label: "Large", sqft: "2,500-3,500 sq ft", squares: 30, scale: 0.88 },
  { id: "xl", label: "Extra large", sqft: "3,500+ sq ft", squares: 40, scale: 1 },
] as const;

export const SHAPES = [
  { id: "standard", label: "Standard", hint: "Walkable, simple", multiplier: 1.0 },
  { id: "moderate", label: "Moderate", hint: "Steeper, some valleys", multiplier: 1.15 },
  { id: "complex", label: "Complex", hint: "Steep, many levels", multiplier: 1.3 },
] as const;

export const SHINGLES = [
  {
    id: "landmark", tier: "Good", name: "CertainTeed Landmark", multiplier: 1.0, warranty: "Lifetime limited, 30-year shingle",
    best: "Most popular. Great value.",
    pros: ["Dimensional look", "Wind rated to 130 mph", "Algae resistant"],
    cons: ["Fewer premium features"],
  },
  {
    id: "landmark-pro", tier: "Better", name: "CertainTeed Landmark Pro", multiplier: 1.2, warranty: "Lifetime limited + extended",
    best: "A step up in looks and life.",
    pros: ["Thicker profile", "Richer Max Def colors", "Lasts longer than Landmark"],
    cons: ["Costs a bit more"],
  },
  {
    id: "presidential", tier: "Best", name: "CertainTeed Presidential", multiplier: 1.5, warranty: "Lifetime limited + premium",
    best: "Wood-shake look, top tier.",
    pros: ["Best warranty tier", "Class 4 impact resistance", "Heavyweight"],
    cons: ["Highest price", "Heavier"],
  },
] as const;

export const UPGRADES = [
  {
    id: "ridge", name: "Ridge vent", price: 1200 as number | null, tag: "Recommended", icon: "vent",
    what: "One continuous vent along the peak, instead of a few box vents.",
    pros: ["Even attic airflow", "Less heat and moisture", "Cleaner look"],
    cons: ["Needs good soffit intake"],
  },
  {
    id: "valley", name: "Metal valley", price: null as number | null, tag: "", icon: "valley",
    what: "Exposed metal lines the valleys, where two slopes meet.",
    pros: ["Sheds water and debris better", "Good under Oregon trees"],
    cons: ["Still needs to be kept clear"],
  },
  {
    id: "gutters", name: "New gutters & downspouts", price: 2500 as number | null, tag: "", icon: "gutter",
    what: "Seamless aluminum, sized for Oregon rain. One project, one contact.",
    pros: ["No leaky seams", "Protects siding and foundation"],
    cons: ["Schedules with our gutter partner"],
  },
];

export const PACKAGES = [
  { id: "care", icon: "trees1", name: "Clean Care", fit: "Simple roof, few trees", perVisit: 750, perYear: 1200 },
  { id: "guard", icon: "trees2", name: "Clean Guard", fit: "Mixed roof, some trees", perVisit: 1000, perYear: 1800 },
  { id: "preserve", icon: "trees3", name: "Clean Preserve", fit: "Complex roof or lots of trees", perVisit: 1400, perYear: 2400 },
] as const;

export const MOSS = ["None", "Some", "A lot"] as const;
export const CLEANED = ["Under 1 yr", "1-3 yrs", "3+ yrs", "Never"] as const;

export const usd = (n: number) => `$${n.toLocaleString()}`;
export const range = (a: number, b: number) => (a === b ? usd(a) : `${usd(a)}-${usd(b)}`);


export type Svc = "repair" | "replace" | "clean";

/** Everything the visitor picked. Plain ids only, so it can be sent to the server and checked there. */
export type Selection = {
  services: Svc[];
  notSure: boolean;
  problems: string[];
  sizeId: string | null;
  shapeId: string | null;
  shingleId: string | null;
  upgrades: string[];
  maint: string | null;
  finance: boolean | null;
  pkgId: string | null;
  cleanPlan: "once" | "annual" | null;
};

const SVC_LABEL: Record<Svc, string> = { repair: "Repair", replace: "Replacement", clean: "Cleaning & maintenance" };

/** Untrusted input (from the browser) -> a Selection with only known ids. */
export function cleanSelection(raw: unknown): Selection {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const ids = (v: unknown, allowed: readonly string[]) =>
    Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.includes(x)))] : [];
  const one = (v: unknown, allowed: readonly string[]) => (typeof v === "string" && allowed.includes(v) ? v : null);
  return {
    services: ids(r.services, ["repair", "replace", "clean"]) as Svc[],
    notSure: r.notSure === true,
    problems: ids(r.problems, PROBLEMS.map((p) => p.id)),
    sizeId: one(r.sizeId, SIZES.map((x) => x.id)),
    shapeId: one(r.shapeId, SHAPES.map((x) => x.id)),
    shingleId: one(r.shingleId, SHINGLES.map((x) => x.id)),
    upgrades: ids(r.upgrades, UPGRADES.map((u) => u.id)),
    maint: one(r.maint, [...PACKAGES.map((x) => x.id), "later", "skip"]),
    finance: typeof r.finance === "boolean" ? r.finance : null,
    pkgId: one(r.pkgId, PACKAGES.map((x) => x.id)),
    cleanPlan: r.cleanPlan === "once" || r.cleanPlan === "annual" ? r.cleanPlan : null,
  };
}

export function computeQuote(sel: Selection) {
  const svc = new Set(sel.services);
  const ups = new Set(sel.upgrades);

  const picked = PROBLEMS.filter((p) => sel.problems.includes(p.id));
  const priced = picked.filter((p) => p.hours);
  const lo = Math.min(CAP_HOURS, Math.max(1, priced.reduce((s, p) => s + (p.hours ? p.hours[0] : 0), 0)));
  const hi = Math.min(CAP_HOURS, Math.max(1, priced.reduce((s, p) => s + (p.hours ? p.hours[1] : 0), 0)));
  const repairPrice = { picked, priced, unpriced: picked.filter((p) => !p.hours && p.id !== "moss"), lo, hi };

  const size = SIZES.find((s) => s.id === sel.sizeId);
  const shape = SHAPES.find((s) => s.id === sel.shapeId);
  const shingle = SHINGLES.find((s) => s.id === sel.shingleId);
  let replaceRange: { low: number; high: number } | null = null;
  if (size && shape && shingle) {
    const base = size.squares * BASE_PRICE_PER_SQUARE * shingle.multiplier * shape.multiplier;
    const add = UPGRADES.filter((u) => ups.has(u.id) && u.price).reduce((s, u) => s + (u.price ?? 0), 0);
    replaceRange = { low: Math.round((base * 0.85 + add) / 100) * 100, high: Math.round((base * 1.15 + add) / 100) * 100 };
  }
  const maintPkg = PACKAGES.find((p) => p.id === sel.maint);
  const cleanPkg = PACKAGES.find((p) => p.id === sel.pkgId);

  const sections: QuoteSection[] = [];
  if (svc.has("repair")) {
    const hasPrice = priced.length > 0;
    sections.push({
      title: "Repair",
      price: hasPrice ? range(lo * ONE_CALL, hi * ONE_CALL) : "Priced on site",
      notes: hasPrice
        ? [`One-call repair, $${ONE_CALL}/hr. Standard: ${range(lo * STANDARD, hi * STANDARD)} ($${STANDARD}/hr).`, `Materials included. 1-hr minimum, ${CAP_HOURS}-hr max.`]
        : [],
      items: [
        ...priced.map((p) => ({ label: p.label, value: `${p.hours![0]}-${p.hours![1]} hrs` })),
        ...repairPrice.unpriced.map((p) => ({ label: p.label, value: "Priced on site" })),
      ],
    });
  }
  if (svc.has("replace") && replaceRange && shingle) {
    sections.push({
      title: "Replacement",
      price: range(replaceRange.low, replaceRange.high),
      notes: [
        `${shingle.name}${size ? `, ${size.label.toLowerCase()} roof` : ""}${shape ? `, ${shape.label.toLowerCase()} shape` : ""}`,
        ...(sel.finance ? [`Or as low as ${usd(Math.round(replaceRange.low / 60))}/mo, 0% for 60 months`] : []),
      ],
      items: [
        ...UPGRADES.filter((u) => ups.has(u.id)).map((u) => ({ label: u.name, value: u.price ? `+${usd(u.price)}` : "Priced at assessment" })),
        ...(maintPkg && !sel.notSure ? [{ label: `${maintPkg.name} ($${MAINT_DISCOUNT} off)`, value: `${usd(maintPkg.perYear - MAINT_DISCOUNT)}/yr` }] : []),
      ],
    });
  }
  if (svc.has("clean") && cleanPkg) {
    sections.push({
      title: "Cleaning & maintenance",
      price: sel.cleanPlan === "once" ? usd(cleanPkg.perVisit) : `${usd(cleanPkg.perYear)}/yr`,
      notes: [
        `${cleanPkg.name}, ${sel.cleanPlan === "once" ? "one visit" : "2 visits a year"}`,
        ...(sel.cleanPlan === "annual" && svc.has("replace") ? [`${usd(cleanPkg.perYear - MAINT_DISCOUNT)}/yr with a new roof ($${MAINT_DISCOUNT} off)`] : []),
      ],
      items: [],
    });
  }

  const services = [...(sel.notSure ? ["Not sure"] : []), ...sel.services.map((s) => SVC_LABEL[s])];
  /** One plain-text block: the CRM "Quote" field, the Housecall Pro note and the email's text part. */
  const summaryText = sections
    .map((s) => [`${s.title}: ${s.price}`, ...s.notes, ...s.items.map((i) => `- ${i.label}: ${i.value}`)].join("\n"))
    .join("\n\n");

  return { repairPrice, size, shape, shingle, replaceRange, maintPkg, cleanPkg, sections, services, summaryText };
}
