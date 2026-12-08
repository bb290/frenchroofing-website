"use client";

/*
  Guided Instant Estimate (test build, 2026-12-07). Flow and decisions: operations/quote-flow/journey-map.md.
  Brittany's rules: few words on every screen; teach as they go with short bullets (no links out to guides); every
  price waits for the summary at the end; repair prices are
  ranges pending inspection ($180/hr one-call repair, $250/hr otherwise, materials included, 1-hr minimum, 6-hr
  cap); only 3 upgrades (ridge vent, metal valley, gutters); $500 off annual maintenance with a new roof; financing
  is ask-first; the ending is two side-by-side options, Book Roof Assessment (asks "meet onsite?" first, then the
  Housecall Pro calendar) or Email Quote, with the Next Steps video under them (click to play, no autoplay).
  Replacement pricing is the live estimator's math: squares x $500 x shingle x shape, -15%/+15%, plus flat add-ons.
*/

import { useEffect, useMemo, useRef, useState } from "react";
import { COMPANY } from "@/lib/constants";
import VentDiagram from "./VentDiagram";
import { HouseIcon, QIcon, RoofShapeIcon } from "./QuoteIcons";
import FAQS from "@/data/quote-flow-faqs.json";
import { quoteEmailHtml, type QuoteSection } from "@/lib/quote-email";

type Svc = "repair" | "replace" | "clean";
type StepId =
  | "services"
  | "r-problem" | "r-learn" | "r-age" | "r-decide"
  | "p-size" | "p-shingles" | "p-upgrades" | "p-warranty" | "p-maint" | "p-finance"
  | "c-roof" | "c-learn" | "c-pick"
  | "summary" | "book";

const ONE_CALL = 180;
const STANDARD = 250;
const CAP_HOURS = 6;
const MAINT_DISCOUNT = 500;
const BASE_PRICE_PER_SQUARE = 500;
// Placeholder until Brittany records the Next Steps voiceover video (currently the "Meet the crew" video).
const VIDEO_ID = "0hqL0UgHZUI";
const VIDEO_START = 32;
const VIDEO_TITLE = "Next Steps: Roof Assessment & Finalized Estimate";
const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}&t=${VIDEO_START}s`;

// Hours: Brittany, 2026-12-07. Tips: short facts from the site's own guides (no links out).
const PROBLEMS = [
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

const DECIDE_TIPS = [
  "One problem in one spot? Repair.",
  "Worn shingles on every slope? Replace.",
  "Third or fourth repair? The math has flipped.",
  "A new roof resets shingles, underlayment, flashing and boots at once.",
];

const AGES = ["Under 10 yrs", "10-20 yrs", "20+ yrs", "Not sure"] as const;
const URGENCY = ["Leaking now", "Can wait"] as const;

const SIZES = [
  { id: "small", label: "Small", sqft: "1,000-1,500 sq ft", squares: 12, scale: 0.62 },
  { id: "medium", label: "Medium", sqft: "1,500-2,500 sq ft", squares: 20, scale: 0.76 },
  { id: "large", label: "Large", sqft: "2,500-3,500 sq ft", squares: 30, scale: 0.88 },
  { id: "xl", label: "Extra large", sqft: "3,500+ sq ft", squares: 40, scale: 1 },
] as const;

const SHAPES = [
  { id: "standard", label: "Standard", hint: "Walkable, simple", multiplier: 1.0 },
  { id: "moderate", label: "Moderate", hint: "Steeper, some valleys", multiplier: 1.15 },
  { id: "complex", label: "Complex", hint: "Steep, many levels", multiplier: 1.3 },
] as const;

const SHINGLES = [
  {
    id: "landmark", tier: "Good", name: "CertainTeed Landmark", multiplier: 1.0, warranty: "Lifetime limited",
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

const UPGRADES = [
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

const PACKAGES = [
  { id: "care", icon: "trees1", name: "Clean Care", fit: "Simple roof, few trees", perVisit: 750, perYear: 1200 },
  { id: "guard", icon: "trees2", name: "Clean Guard", fit: "Mixed roof, some trees", perVisit: 1000, perYear: 1800 },
  { id: "preserve", icon: "trees3", name: "Clean Preserve", fit: "Complex roof or lots of trees", perVisit: 1400, perYear: 2400 },
] as const;

const MOSS = ["None", "Some", "A lot"] as const;
const CLEANED = ["Under 1 yr", "1-3 yrs", "3+ yrs", "Never"] as const;

const usd = (n: number) => `$${n.toLocaleString()}`;
const range = (a: number, b: number) => (a === b ? usd(a) : `${usd(a)}-${usd(b)}`);

const STOP = new Set("a an the is are do does did i my me we you your our it its of to in on for and or how what when why can will be with if this that there any much long get have has should would at by from about".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

function NextStepsVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <div>
      <p className="flex items-center gap-2 text-xl font-bold text-[#092e5e]">{VIDEO_TITLE}</p>
      <div className="mt-3 aspect-video overflow-hidden rounded-xl bg-black">
        {playing ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?start=${VIDEO_START}&rel=0&playsinline=1&autoplay=1`} title={VIDEO_TITLE} className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${VIDEO_TITLE}`}
            className="group relative block h-full w-full focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#ffbd59]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-80" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#ffbd59] shadow-lg transition-transform group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 text-[#092e5e]" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-700" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

export default function QuoteFlow() {
  const [step, setStep] = useState<StepId>("services");
  const [svc, setSvc] = useState<Set<Svc>>(new Set());
  const [notSure, setNotSure] = useState(false);
  // repair
  const [problems, setProblems] = useState<Set<string>>(new Set());
  const [age, setAge] = useState<string | null>(null);
  const [urgent, setUrgent] = useState<string | null>(null);
  // replacement
  const [sizeId, setSizeId] = useState<string | null>(null);
  const [shapeId, setShapeId] = useState<string | null>(null);
  const [shingleId, setShingleId] = useState<string | null>(null);
  const [upIdx, setUpIdx] = useState(0);
  const [ups, setUps] = useState<Set<string>>(new Set());
  const [maint, setMaint] = useState<string | null>(null); // package id, "later" or "skip"
  const [finance, setFinance] = useState<boolean | null>(null);
  // cleaning
  const [pkgId, setPkgId] = useState<string | null>(null);
  const [moss, setMoss] = useState<string | null>(null);
  const [cleaned, setCleaned] = useState<string | null>(null);
  const [cleanPlan, setCleanPlan] = useState<"once" | "annual" | null>(null);
  // ask a question
  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState(false);
  // ending
  const [meet, setMeet] = useState<"yes" | "no" | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const offerReplace = svc.has("repair") && !svc.has("replace") && age === "20+ yrs";

  const flow = useMemo<StepId[]>(() => {
    const f: StepId[] = ["services"];
    if (svc.has("repair")) {
      f.push("r-problem", "r-learn", "r-age");
      if (offerReplace || step === "r-decide") f.push("r-decide");
    }
    if (svc.has("replace")) f.push("p-size", "p-shingles", "p-upgrades", "p-warranty", ...(notSure || svc.has("clean") ? [] : (["p-maint"] as StepId[])), "p-finance");
    if (svc.has("clean")) f.push("c-roof", "c-learn", "c-pick");
    f.push("summary");
    return f;
  }, [svc, offerReplace, step, notSure]);

  const idx = step === "book" ? flow.length - 1 : flow.indexOf(step);
  const next = () => setStep(flow[Math.min(idx + 1, flow.length - 1)]);
  const back = () => {
    if (step === "book") return setStep("summary");
    if (step === "p-upgrades" && upIdx > 0) return setUpIdx(upIdx - 1);
    setStep(flow[Math.max(idx - 1, 0)]);
  };

  const cardRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 90 || top > window.innerHeight * 0.4) window.scrollTo({ top: window.scrollY + top - 96, behavior: "smooth" });
  }, [step, upIdx]);

  const toggle = <T,>(set: Set<T>, v: T) => { const n = new Set(set); if (n.has(v)) n.delete(v); else n.add(v); return n; };

  // ── prices ──
  const repairPrice = useMemo(() => {
    const picked = PROBLEMS.filter((p) => problems.has(p.id));
    const priced = picked.filter((p) => p.hours);
    const lo = Math.min(CAP_HOURS, Math.max(1, priced.reduce((s, p) => s + (p.hours ? p.hours[0] : 0), 0)));
    const hi = Math.min(CAP_HOURS, Math.max(1, priced.reduce((s, p) => s + (p.hours ? p.hours[1] : 0), 0)));
    return { picked, priced, unpriced: picked.filter((p) => !p.hours && p.id !== "moss"), lo, hi };
  }, [problems]);

  const size = SIZES.find((s) => s.id === sizeId);
  const shape = SHAPES.find((s) => s.id === shapeId);
  const shingle = SHINGLES.find((s) => s.id === shingleId);
  const roofRange = (mult: number) => {
    if (!size || !shape) return null;
    const base = size.squares * BASE_PRICE_PER_SQUARE * mult * shape.multiplier;
    const add = UPGRADES.filter((u) => ups.has(u.id) && u.price).reduce((s, u) => s + (u.price ?? 0), 0);
    return { low: Math.round((base * 0.85 + add) / 100) * 100, high: Math.round((base * 1.15 + add) / 100) * 100 };
  };
  const replaceRange = shingle ? roofRange(shingle.multiplier) : null;
  const maintPkg = PACKAGES.find((p) => p.id === maint);
  const cleanPkg = PACKAGES.find((p) => p.id === pkgId);

  // ── the quote as plain sections (for the email) ──
  const quoteSections = useMemo<QuoteSection[]>(() => {
    const out: QuoteSection[] = [];
    if (svc.has("repair")) {
      const hasPrice = repairPrice.priced.length > 0;
      out.push({
        title: "Repair",
        price: hasPrice ? range(repairPrice.lo * ONE_CALL, repairPrice.hi * ONE_CALL) : "Priced on site",
        notes: hasPrice ? [`One-call repair, $${ONE_CALL}/hr. Standard: ${range(repairPrice.lo * STANDARD, repairPrice.hi * STANDARD)} ($${STANDARD}/hr).`, `Materials included. 1-hr minimum, ${CAP_HOURS}-hr max.`] : [],
        items: [
          ...repairPrice.priced.map((p) => ({ label: p.label, value: `${p.hours![0]}-${p.hours![1]} hrs` })),
          ...repairPrice.unpriced.map((p) => ({ label: p.label, value: "Priced on site" })),
        ],
      });
    }
    if (svc.has("replace") && replaceRange && shingle) {
      out.push({
        title: "Replacement",
        price: range(replaceRange.low, replaceRange.high),
        notes: [
          `${shingle.name}${size ? `, ${size.label.toLowerCase()} roof` : ""}`,
          ...(finance ? [`Or as low as ${usd(Math.round(replaceRange.low / 60))}/mo, 0% for 60 months`] : []),
        ],
        items: [
          ...UPGRADES.filter((u) => ups.has(u.id)).map((u) => ({ label: u.name, value: u.price ? `+${usd(u.price)}` : "Priced at assessment" })),
          ...(maintPkg && !notSure ? [{ label: `${maintPkg.name} ($${MAINT_DISCOUNT} off)`, value: `${usd(maintPkg.perYear - MAINT_DISCOUNT)}/yr` }] : []),
        ],
      });
    }
    if (svc.has("clean") && cleanPkg) {
      out.push({
        title: "Cleaning & maintenance",
        price: cleanPlan === "once" ? usd(cleanPkg.perVisit) : `${usd(cleanPkg.perYear)}/yr`,
        notes: [
          `${cleanPkg.name}, ${cleanPlan === "once" ? "one visit" : "2 visits a year"}`,
          ...(cleanPlan === "annual" && svc.has("replace") ? [`${usd(cleanPkg.perYear - MAINT_DISCOUNT)}/yr with a new roof ($${MAINT_DISCOUNT} off)`] : []),
        ],
        items: [],
      });
    }
    return out;
  }, [svc, repairPrice, replaceRange, shingle, size, finance, ups, maintPkg, notSure, cleanPkg, cleanPlan]);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  // ── ask a question ──
  const matches = useMemo(() => {
    const q = words(question);
    if (q.length === 0) return [];
    return (FAQS as { q: string; a: string }[])
      .map((f) => {
        const qs = new Set(words(f.q));
        const as = new Set(words(f.a));
        const score = q.reduce((s, w) => s + (qs.has(w) ? 3 : 0) + (as.has(w) ? 1 : 0), 0);
        return { ...f, score };
      })
      .filter((f) => f.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [question]);

  // ── UI pieces ──
  const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-2xl font-bold text-[#092e5e] sm:text-3xl">{children}</h2>;
  const Sub = ({ children }: { children: React.ReactNode }) => <p className="mt-1 text-lg text-gray-600">{children}</p>;
  const opt = (on: boolean) =>
    `w-full rounded-xl border-2 p-4 text-left text-lg transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#d85024] ${
      on ? "border-[#092e5e] bg-[#ffbd59]/20 font-semibold text-[#092e5e]" : "border-gray-200 bg-white hover:border-[#092e5e]"
    }`;
  const chip = (on: boolean) =>
    `min-h-12 rounded-lg border-2 px-4 py-2 text-lg ${on ? "border-[#092e5e] bg-[#092e5e] text-white" : "border-gray-300 bg-white text-[#092e5e] hover:border-[#092e5e]"}`;
  const Primary = ({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled}
      className="rounded-lg bg-[#ffbd59] px-7 py-4 text-xl font-bold text-[#092e5e] hover:bg-[#f0ad40] disabled:cursor-not-allowed disabled:opacity-40">
      {children}
    </button>
  );
  const Nav = ({ canNext = true, label = "Next" }: { canNext?: boolean; label?: string }) => (
    <div className="mt-7 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button>
      <Primary onClick={next} disabled={!canNext}>{label} &rarr;</Primary>
    </div>
  );
  const Tips = ({ items }: { items: readonly string[] }) => (
    <ul className="space-y-2 rounded-xl bg-[#f5f1ea] p-4 text-lg text-[#3e3d3b]">
      {items.map((t) => <li key={t} className="flex gap-2"><Check />{t}</li>)}
    </ul>
  );
  const Group = ({ label, items, value, set }: { label: string; items: readonly string[]; value: string | null; set: (v: string) => void }) => (
    <fieldset className="mt-5">
      <legend className="text-lg font-semibold text-[#092e5e]">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((i) => <button key={i} type="button" aria-pressed={value === i} onClick={() => set(i)} className={chip(value === i)}>{i}</button>)}
      </div>
    </fieldset>
  );

  const up = UPGRADES[upIdx];

  return (
    <div className="mx-auto max-w-3xl">
      <div ref={cardRef} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_8px_30px_rgba(9,46,94,0.08)]">
        <div className="flex items-start justify-between gap-4 bg-[#092e5e] px-6 py-5 sm:px-8">
          <div>
            <p className="text-2xl font-bold text-white sm:text-3xl">Instant Estimate</p>
            <p className="mt-1 text-lg text-white/85">No contact info needed.</p>
          </div>
          <button type="button" onClick={() => setAskOpen(!askOpen)} aria-expanded={askOpen}
            className="flex-shrink-0 rounded-lg border-2 border-white/70 px-3 py-2 text-base font-semibold text-white hover:bg-white/10">
            {askOpen ? "Close" : "Ask a question"}
          </button>
        </div>

        {askOpen && (
          <div className="border-b border-gray-200 bg-[#f5f1ea] px-6 py-5 sm:px-8">
            <label htmlFor="qf-ask" className="text-lg font-bold text-[#092e5e]">Ask us anything</label>
            <input id="qf-ask" value={question} onChange={(e) => { setQuestion(e.target.value); setAsked(false); }}
              placeholder="e.g. Does my warranty transfer?" className="mt-2 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-lg focus:border-[#092e5e] focus:outline-none" />
            {question.trim().length > 2 && (
              <div className="mt-4 space-y-3" aria-live="polite">
                {matches.map((m) => (
                  <div key={m.q} className="rounded-xl bg-white p-4">
                    <p className="font-bold text-[#092e5e]">{m.q}</p>
                    <p className="mt-1 text-base text-[#3e3d3b]">{m.a}</p>
                  </div>
                ))}
                {matches.length === 0 && (
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-base text-[#3e3d3b]">No answer yet. Send it to the team?</p>
                    <button type="button" onClick={() => setAsked(true)} className="mt-3 rounded-lg bg-[#092e5e] px-5 py-3 text-base font-bold text-white">Send to the team</button>
                    {asked && <p className="mt-2 text-base text-[#c04520]">Test page: not sent. Live, it goes to the team and becomes a new FAQ.</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {step !== "summary" && step !== "book" && (
          <div className="px-6 pt-5 sm:px-8" aria-hidden="true">
            <div className="h-2 overflow-hidden rounded-full bg-gray-200">
              <div className="h-full rounded-full bg-[#d85024] transition-all" style={{ width: `${Math.round(((idx + 1) / flow.length) * 100)}%` }} />
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* ── Services ── */}
          {step === "services" && (
            <div>
              <H>Which services are you considering?</H>
              <Sub>Select 1 or more</Sub>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {([["repair", "Repair"], ["replace", "Replacement"], ["clean", "Cleaning & maintenance"]] as [Svc, string][]).map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={svc.has(id)} className={opt(svc.has(id))}
                    onClick={() => { setNotSure(false); setSvc(toggle(svc, id)); }}>
                    <span className="flex items-center gap-3"><QIcon name={id} />{label}</span>
                  </button>
                ))}
                <button type="button" aria-pressed={notSure} className={opt(notSure)}
                  onClick={() => { setNotSure(!notSure); setSvc(notSure ? new Set() : new Set<Svc>(["repair", "replace"])); }}>
                  <span className="flex items-center gap-3"><QIcon name="notsure" /><span>Not sure
                  <span className="block text-base font-normal text-gray-600">We&apos;ll compare repair and replace</span></span></span>
                </button>
              </div>
              <div className="mt-7 flex justify-end"><Primary onClick={next} disabled={svc.size === 0}>Next &rarr;</Primary></div>
            </div>
          )}

          {/* ── Repair ── */}
          {step === "r-problem" && (
            <div>
              <H>What&apos;s going on?</H>
              <Sub>Select all that apply</Sub>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PROBLEMS.map((p) => (
                  <button key={p.id} type="button" aria-pressed={problems.has(p.id)} className={opt(problems.has(p.id))}
                    onClick={() => {
                      setProblems(toggle(problems, p.id));
                      if (p.id === "moss" && !problems.has("moss")) setSvc((s) => new Set(s).add("clean"));
                    }}>
                    <span className="flex items-center gap-3"><QIcon name={p.icon} />{p.label}</span>
                  </button>
                ))}
              </div>
              {problems.has("moss") && <p className="mt-4 rounded-lg bg-[#f5f1ea] p-3 text-base text-[#3e3d3b]">Moss is handled by a roof cleaning. Added it.</p>}
              <Nav canNext={problems.size > 0} />
            </div>
          )}

          {step === "r-learn" && (
            <div>
              <H>Good to know</H>
              <div className="mt-5 space-y-4">
                {PROBLEMS.filter((p) => problems.has(p.id) && p.tips.length > 0).map((p) => (
                  <div key={p.id}>
                    <p className="mb-2 flex items-center gap-2 text-lg font-bold text-[#092e5e]"><QIcon name={p.icon} className="h-7 w-7" />{p.label}</p>
                    <Tips items={p.tips} />
                  </div>
                ))}
              </div>
              {problems.has("other") && <p className="mt-3 text-base text-gray-600">Something else? We&apos;ll look at it on site.</p>}
              <Nav />
            </div>
          )}

          {step === "r-age" && (
            <div>
              <H>A little about your roof</H>
              <Group label="How old is it?" items={AGES} value={age} set={setAge} />
              <Group label="How urgent?" items={URGENCY} value={urgent} set={setUrgent} />
              {urgent === "Leaking now" && <p className="mt-4 rounded-lg bg-[#ffbd59]/25 p-3 text-base text-[#092e5e]">Leaking now? Book below and tell us.</p>}
              <Nav canNext={!!age && !!urgent} />
            </div>
          )}

          {step === "r-decide" && (
            <div>
              <H>Repair or replace?</H>
              <Sub>At 20+ years, it&apos;s worth comparing.</Sub>
              <div className="mt-5"><Tips items={DECIDE_TIPS} /></div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button type="button" className={opt(false)} onClick={() => { setSvc((s) => new Set(s).add("replace")); setStep("p-size"); }}>Add a replacement quote</button>
                <button type="button" className={opt(false)} onClick={() => setStep(flow[idx + 1])}>Just the repair</button>
              </div>
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button></div>
            </div>
          )}

          {/* ── Replacement ── */}
          {step === "p-size" && (
            <div>
              <H>Your roof</H>
              <Sub>Best guess is fine. We measure at the assessment.</Sub>
              <fieldset className="mt-6">
                <legend className="text-lg font-semibold text-[#092e5e]">Size</legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {SIZES.map((s) => (
                    <button key={s.id} type="button" aria-pressed={sizeId === s.id} className={opt(sizeId === s.id)} onClick={() => setSizeId(s.id)}>
                      <span className="flex items-center gap-3"><HouseIcon scale={s.scale} /><span>{s.label}<span className="block text-base font-normal text-gray-600">{s.sqft}</span></span></span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6">
                <legend className="text-lg font-semibold text-[#092e5e]">Shape</legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {SHAPES.map((s) => (
                    <button key={s.id} type="button" aria-pressed={shapeId === s.id} className={opt(shapeId === s.id)} onClick={() => setShapeId(s.id)}>
                      <span className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2"><RoofShapeIcon level={s.id} /><span>{s.label}<span className="block text-base font-normal text-gray-600">{s.hint}</span></span></span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <Nav canNext={!!sizeId && !!shapeId} />
            </div>
          )}

          {step === "p-shingles" && (
            <div>
              <H>Compare shingles</H>
              <Sub>All CertainTeed.</Sub>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {SHINGLES.map((s) => {
                  const on = shingleId === s.id;
                  return (
                    <div key={s.id} className={`flex flex-col rounded-xl border-2 p-4 ${on ? "border-[#092e5e] bg-[#ffbd59]/15" : "border-gray-200"}`}>
                      <span className="self-start rounded-md bg-[#092e5e] px-2.5 py-0.5 text-base font-bold text-white">{s.tier}</span>
                      <p className="mt-2 text-lg font-bold leading-snug text-[#092e5e]">{s.name.replace("CertainTeed ", "")}</p>
                      <dl className="mb-4 mt-3 space-y-3 text-base">
                        <div><dt className="font-semibold text-gray-600">Warranty</dt><dd>{s.warranty}</dd></div>
                        <div><dt className="font-semibold text-gray-600">Best for</dt><dd>{s.best}</dd></div>
                        <div><dt className="font-semibold text-gray-600">Pros</dt><dd><ul className="space-y-1">{s.pros.map((p) => <li key={p} className="flex gap-2"><Check />{p}</li>)}</ul></dd></div>
                        <div><dt className="font-semibold text-gray-600">Watch out</dt><dd><ul className="space-y-1">{s.cons.map((c) => <li key={c}>{c}</li>)}</ul></dd></div>
                      </dl>
                      <button type="button" aria-pressed={on} onClick={() => setShingleId(s.id)}
                        className={`mt-auto rounded-lg px-4 py-3 text-lg font-bold ${on ? "bg-[#092e5e] text-white" : "bg-[#ffbd59] text-[#092e5e]"}`}>
                        {on ? "Selected" : "Choose"}
                      </button>
                    </div>
                  );
                })}
              </div>
              <Nav canNext={!!shingleId} />
            </div>
          )}

          {step === "p-upgrades" && up && (
            <div>
              <p className="text-base font-semibold text-gray-600">Upgrade {upIdx + 1} of {UPGRADES.length}</p>
              <div className="mt-1 flex items-center gap-3">{up.id !== "ridge" && <QIcon name={up.icon} className="h-12 w-12" />}<H>{up.name}</H></div>
              {up.tag && <span className="mt-2 inline-block rounded-md bg-[#ffbd59] px-2 py-0.5 text-base font-semibold text-[#092e5e]">{up.tag}</span>}
              <p className="mt-3 text-lg text-[#3e3d3b]">{up.what}</p>
              {up.id === "ridge" && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <figure><div className="overflow-hidden rounded-lg border border-gray-200"><VentDiagram type="box" /></div><figcaption className="mt-1 text-base">Box vents</figcaption></figure>
                  <figure><div className="overflow-hidden rounded-lg border border-gray-200"><VentDiagram type="ridge" /></div><figcaption className="mt-1 text-base">Ridge vent</figcaption></figure>
                </div>
              )}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <ul className="space-y-1 text-base">{up.pros.map((p) => <li key={p} className="flex gap-2"><Check />{p}</li>)}</ul>
                <ul className="space-y-1 text-base text-gray-700">{up.cons.map((c) => <li key={c}>Watch out: {c}</li>)}</ul>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {(["Add", "Skip"] as const).map((choice) => {
                  const on = choice === "Add" ? ups.has(up.id) : false;
                  return (
                    <button key={choice} type="button" className={opt(on)} onClick={() => {
                      const n = new Set(ups); if (choice === "Add") n.add(up.id); else n.delete(up.id); setUps(n);
                      if (upIdx < UPGRADES.length - 1) setUpIdx(upIdx + 1); else next();
                    }}>
                      {choice}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button></div>
            </div>
          )}

          {step === "p-warranty" && (
            <div>
              <H>Your warranties</H>
              <Sub>Two kinds. Both included.</Sub>
              <div className="mt-6 space-y-3">
                <div className="rounded-xl border-2 border-gray-200 p-4">
                  <p className="flex items-center gap-3 text-lg font-bold text-[#092e5e]"><QIcon name="shield" className="h-8 w-8" />Workmanship (French Roofing)</p>
                  <p className="mt-1 text-base">5 yrs on 30-year shingle systems. 10 yrs on 50-year systems. If we made an error, we fix it free.</p>
                </div>
                <div className="rounded-xl border-2 border-gray-200 p-4">
                  <p className="flex items-center gap-3 text-lg font-bold text-[#092e5e]"><QIcon name="shield" className="h-8 w-8" />Manufacturer (CertainTeed)</p>
                  <p className="mt-1 text-base">Covers material defects.{shingle ? ` ${shingle.name.replace("CertainTeed ", "")}: ${shingle.warranty}.` : ""} We&apos;re CertainTeed Certified, so you can add extended coverage.</p>
                </div>
                <div className="rounded-xl border-2 border-gray-200 p-4">
                  <p className="flex items-center gap-3 text-lg font-bold text-[#092e5e]"><QIcon name="replace" className="h-8 w-8" />Selling your home?</p>
                  <p className="mt-1 text-base">Transfers once to the new owner.</p>
                </div>
                <div className="rounded-xl bg-[#ffbd59]/25 p-4">
                  <p className="flex items-center gap-3 text-lg font-bold text-[#092e5e]"><QIcon name="clean" className="h-8 w-8" />Keep it valid</p>
                  <p className="mt-1 text-base">Both warranties require a maintained roof: clean gutters, no moss.</p>
                </div>
              </div>
              <Nav />
            </div>
          )}

          {step === "p-maint" && (
            <div>
              <H>Add maintenance?</H>
              <Sub>${MAINT_DISCOUNT} off the annual program with your new roof. 2 visits a year. Prices at the end.</Sub>
              <div className="mt-6 space-y-3">
                {PACKAGES.map((p) => (
                  <button key={p.id} type="button" aria-pressed={maint === p.id} className={opt(maint === p.id)} onClick={() => setMaint(p.id)}>
                    <span className="flex items-center gap-3"><QIcon name={p.icon} /><span>{p.name}<span className="block text-base font-normal text-gray-600">{p.fit}</span></span></span>
                  </button>
                ))}
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" aria-pressed={maint === "later"} className={opt(maint === "later")} onClick={() => setMaint("later")}>Maybe later</button>
                  <button type="button" aria-pressed={maint === "skip"} className={opt(maint === "skip")} onClick={() => setMaint("skip")}>Skip</button>
                </div>
              </div>
              <Nav canNext={!!maint} />
            </div>
          )}

          {step === "p-finance" && (
            <div>
              <div className="flex items-center gap-3"><QIcon name="money" className="h-12 w-12" /><H>See financing options?</H></div>
              <Sub>0% through Enhancify. Shown with your estimate.</Sub>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" aria-pressed={finance === true} className={opt(finance === true)} onClick={() => { setFinance(true); next(); }}>Yes</button>
                <button type="button" aria-pressed={finance === false} className={opt(finance === false)} onClick={() => { setFinance(false); next(); }}>Skip</button>
              </div>
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button></div>
            </div>
          )}

          {/* ── Cleaning & maintenance ── */}
          {step === "c-roof" && (
            <div>
              <H>Your roof</H>
              <fieldset className="mt-5">
                <legend className="text-lg font-semibold text-[#092e5e]">Roof and trees</legend>
                <div className="mt-2 grid gap-3">
                  {PACKAGES.map((p) => <button key={p.id} type="button" aria-pressed={pkgId === p.id} className={opt(pkgId === p.id)} onClick={() => setPkgId(p.id)}><span className="flex items-center gap-3"><QIcon name={p.icon} />{p.fit}</span></button>)}
                </div>
              </fieldset>
              <Group label="Moss now?" items={MOSS} value={moss} set={setMoss} />
              <Group label="Last cleaned?" items={CLEANED} value={cleaned} set={setCleaned} />
              <Nav canNext={!!pkgId} />
            </div>
          )}

          {step === "c-learn" && (
            <div>
              <H>Good to know</H>
              <div className="mt-5"><Tips items={[
                "Every cleaning includes gutters, downspouts, and moss and mold prevention.",
                "Regular care adds an estimated 3-5 years of roof life in the Pacific Northwest.",
                "Never pressure-washed. It strips granules off the shingles.",
              ]} /></div>
              <Nav />
            </div>
          )}

          {step === "c-pick" && cleanPkg && (
            <div>
              <H>{cleanPkg.name}</H>
              <Sub>{cleanPkg.fit}</Sub>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button type="button" aria-pressed={cleanPlan === "annual"} className={opt(cleanPlan === "annual")} onClick={() => setCleanPlan("annual")}>
                  <span className="flex items-center gap-3"><QIcon name="calendar" /><span>Annual program<span className="block text-base font-normal text-gray-600">2 visits a year</span></span></span>
                </button>
                <button type="button" aria-pressed={cleanPlan === "once"} className={opt(cleanPlan === "once")} onClick={() => setCleanPlan("once")}>
                  <span className="flex items-center gap-3"><QIcon name="clean" /><span>One visit<span className="block text-base font-normal text-gray-600">One-time cleaning</span></span></span>
                </button>
              </div>
              <Nav canNext={!!cleanPlan} label="See my estimate" />
            </div>
          )}

          {/* ── Summary ── */}
          {step === "summary" && (
            <div>
              <H>{notSure ? "Repair vs replace" : "Your estimate"}</H>
              <Sub>Ballpark. Exact price at your free assessment.</Sub>
              <div className={`mt-6 grid gap-3 ${notSure ? "sm:grid-cols-2" : ""}`}>
                {svc.has("repair") && (
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-[#c04520]"><QIcon name="repair" className="h-8 w-8" />Repair</p>
                    {repairPrice.priced.length > 0 ? (
                      <>
                        <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{range(repairPrice.lo * ONE_CALL, repairPrice.hi * ONE_CALL)}</p>
                        <p className="text-base text-gray-600">One-call repair, ${ONE_CALL}/hr. Fixed in one visit.</p>
                        <p className="mt-1 text-base text-gray-600">Standard: {range(repairPrice.lo * STANDARD, repairPrice.hi * STANDARD)} (${STANDARD}/hr).</p>
                      </>
                    ) : <p className="mt-1 text-xl font-bold text-[#092e5e]">Priced on site</p>}
                    <ul className="mt-3 space-y-1 text-base">
                      {repairPrice.priced.map((p) => (
                        <li key={p.id} className="flex justify-between gap-3"><span className="flex items-center gap-2"><QIcon name={p.icon} className="h-6 w-6 flex-none" />{p.label}</span><span className="whitespace-nowrap text-gray-600">{p.hours![0]}-{p.hours![1]} hrs</span></li>
                      ))}
                      {repairPrice.unpriced.map((p) => (
                        <li key={p.id} className="flex justify-between gap-3"><span className="flex items-center gap-2"><QIcon name={p.icon} className="h-6 w-6 flex-none" />{p.label}</span><span className="whitespace-nowrap text-gray-600">Priced on site</span></li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm text-gray-600">Materials included. 1-hr minimum, {CAP_HOURS}-hr max. Over a day? We go over options together.</p>
                    {notSure && <p className="mt-2 text-base text-gray-600">Fixes today&apos;s problem. Your roof keeps aging.</p>}
                  </div>
                )}
                {svc.has("replace") && (
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-[#c04520]"><QIcon name="replace" className="h-8 w-8" />Replacement</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{replaceRange ? range(replaceRange.low, replaceRange.high) : ""}</p>
                    {finance && replaceRange && <p className="text-base text-gray-600">or as low as {usd(Math.round(replaceRange.low / 60))}/mo, 0% for 60 months</p>}
                    <p className="mt-2 text-base">{shingle?.name.replace("CertainTeed ", "")}{size ? `, ${size.label.toLowerCase()} roof` : ""}</p>
                    {ups.size > 0 && (
                      <ul className="mt-2 space-y-1 text-base">
                        {UPGRADES.filter((u) => ups.has(u.id)).map((u) => (
                          <li key={u.id} className="flex justify-between gap-3"><span className="flex items-center gap-2"><QIcon name={u.icon} className="h-6 w-6 flex-none" />{u.name}</span><span className="whitespace-nowrap text-gray-600">{u.price ? `+${usd(u.price)}` : "Priced at assessment"}</span></li>
                        ))}
                      </ul>
                    )}
                    {maintPkg && !notSure && <p className="mt-2 text-base">+ {maintPkg.name}: <s className="text-gray-500">{usd(maintPkg.perYear)}</s> {usd(maintPkg.perYear - MAINT_DISCOUNT)}/yr (${MAINT_DISCOUNT} off)</p>}
                    {notSure && <p className="mt-2 text-base text-gray-600">New roof, new warranties, decades of life.</p>}
                  </div>
                )}
                {svc.has("clean") && cleanPkg && (
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-[#c04520]"><QIcon name="clean" className="h-8 w-8" />Cleaning & maintenance</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{cleanPlan === "once" ? usd(cleanPkg.perVisit) : `${usd(cleanPkg.perYear)}/yr`}</p>
                    <p className="mt-2 text-base">{cleanPkg.name}, {cleanPlan === "once" ? "one visit" : "2 visits a year"}</p>
                    {cleanPlan === "annual" && svc.has("replace") && <p className="mt-1 text-base font-semibold text-[#092e5e]">{usd(cleanPkg.perYear - MAINT_DISCOUNT)}/yr with a new roof (${MAINT_DISCOUNT} off)</p>}
                  </div>
                )}
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => setStep("book")}
                  className="flex items-center gap-4 rounded-xl bg-[#ffbd59] p-5 text-left hover:bg-[#f0ad40] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#d85024]">
                  <QIcon name="calendar" className="h-12 w-12" />
                  <span><span className="block text-xl font-bold text-[#092e5e]">Book Roof Assessment</span><span className="block text-base text-[#092e5e]/80">Free. Pick a time.</span></span>
                </button>
                <button type="button" onClick={() => setEmailOpen(!emailOpen)} aria-expanded={emailOpen}
                  className={`flex items-center gap-4 rounded-xl border-2 border-[#092e5e] p-5 text-left focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#d85024] ${emailOpen ? "bg-[#092e5e]/5" : "bg-white hover:bg-[#092e5e]/5"}`}>
                  <QIcon name="mail" className="h-12 w-12" />
                  <span><span className="block text-xl font-bold text-[#092e5e]">Email Quote</span><span className="block text-base text-gray-600">Send it to your inbox.</span></span>
                </button>
              </div>
              {emailOpen && (
                <form className="mt-4 rounded-xl bg-[#f5f1ea] p-5" onSubmit={(e) => { e.preventDefault(); if (emailOk) setEmailSent(true); }}>
                  <label htmlFor="qf-email" className="text-lg font-bold text-[#092e5e]">Your email</label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <input id="qf-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setEmailSent(false); }}
                      placeholder="you@example.com" className="min-h-12 flex-1 rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-lg focus:border-[#092e5e] focus:outline-none" />
                    <button type="submit" disabled={!emailOk} className="flex items-center justify-center gap-2 rounded-lg bg-[#092e5e] px-6 py-3 text-lg font-bold text-white disabled:opacity-40">
                      <QIcon name="send" className="h-6 w-6 [&_path:first-child]:fill-white" />Send my quote
                    </button>
                  </div>
                  {emailSent && (
                    <div className="mt-4" aria-live="polite">
                      <p className="text-base text-[#c04520]">Test page: not sent or saved. Live, this email goes to {email.trim()} and the address is saved for the team. Preview:</p>
                      <iframe title="Email preview" srcDoc={quoteEmailHtml(quoteSections, { videoUrl: VIDEO_URL })} className="mt-3 h-[560px] w-full rounded-lg border border-gray-300 bg-white" />
                    </div>
                  )}
                </form>
              )}
              <div className="mt-8"><NextStepsVideo /></div>
              <div className="mt-6 flex justify-between">
                <button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button>
                <button type="button" onClick={() => window.location.reload()} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] underline underline-offset-4 hover:bg-gray-100">Start over</button>
              </div>
            </div>
          )}

          {step === "book" && (
            <div>
              <div className="flex items-center gap-3"><QIcon name="meet" className="h-12 w-12" /><H>Would you like to meet onsite?</H></div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button type="button" aria-pressed={meet === "yes"} className={opt(meet === "yes")} onClick={() => setMeet("yes")}>
                  Yes please<span className="block text-base font-normal text-gray-600">I&apos;d like to discuss options</span>
                </button>
                <button type="button" aria-pressed={meet === "no"} className={opt(meet === "no")} onClick={() => setMeet("no")}>
                  Not really<span className="block text-base font-normal text-gray-600">Just send the finalized estimate</span>
                </button>
              </div>
              {meet && (
                <>
                  <a href={COMPANY.bookingUrl} target="_blank" rel="noopener noreferrer"
                    className="mt-6 flex items-center justify-center gap-3 rounded-lg bg-[#ffbd59] px-6 py-5 text-center text-xl font-bold text-[#092e5e] hover:bg-[#f0ad40]">
                    <QIcon name="calendar" className="h-8 w-8" />Pick a time &rarr;
                  </a>
                  <p className="mt-2 text-center text-base text-[#c04520]">Test page: this answer isn&apos;t passed to Housecall Pro yet.</p>
                </>
              )}
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back to my estimate</button></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
