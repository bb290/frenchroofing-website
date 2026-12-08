"use client";

/*
  Guided Instant Estimate (test build, 2026-12-07). Flow and decisions: operations/quote-flow/journey-map.md.
  Brittany's rules: few words on every screen; teach as they go from guides we already have; repair prices are
  ranges pending inspection ($180/hr one-call repair, $250/hr otherwise, materials included, 1-hr minimum, 6-hr
  cap); only 3 upgrades (ridge vent, metal valley, gutters); $500 off annual maintenance with a new roof; financing
  is ask-first; the ending is "book the assessment" or "watch the video".
  Replacement pricing is the live estimator's math: squares x $500 x shingle x shape, -15%/+15%, plus flat add-ons.
*/

import { useEffect, useMemo, useRef, useState } from "react";
import { COMPANY } from "@/lib/constants";
import VentDiagram from "./VentDiagram";
import { HouseIcon, QIcon, RoofShapeIcon } from "./QuoteIcons";
import FAQS from "@/data/quote-flow-faqs.json";

export type Explainer = { slug: string; title: string; description: string };

type Svc = "repair" | "replace" | "clean";
type StepId =
  | "services"
  | "r-problem" | "r-learn" | "r-age" | "r-decide" | "r-price"
  | "p-size" | "p-shingles" | "p-upgrades" | "p-warranty" | "p-maint" | "p-finance"
  | "c-roof" | "c-learn" | "c-pick"
  | "summary" | "video";

const ONE_CALL = 180;
const STANDARD = 250;
const CAP_HOURS = 6;
const MAINT_DISCOUNT = 500;
const BASE_PRICE_PER_SQUARE = 500;

const PROBLEMS = [
  { id: "leak", icon: "leak", label: "Leak", hours: [2, 4], guides: ["why-is-my-roof-leaking"] },
  { id: "shingles", icon: "shingles", label: "Missing or loose shingles", hours: [1, 2], guides: ["shingles-blew-off-roof"] },
  { id: "flashing", icon: "flashing", label: "Flashing, seal or pipe vent", hours: [1, 2], guides: ["roof-flashing-leaks", "skylight-leaks"] },
  { id: "vent", icon: "vent", label: "Broken vent, poor ventilation or add vents", hours: null, guides: ["roof-ventilation-explained"] },
  { id: "gutter", icon: "gutter", label: "Gutter or downspout needs reconnecting", hours: null, guides: ["clogged-gutters-roof-damage"] },
  { id: "soffit", icon: "soffit", label: "Soffit repair", hours: null, guides: [] },
  { id: "storm", icon: "storm", label: "Storm damage", hours: null, guides: ["roof-storm-damage-insurance-oregon"] },
  { id: "moss", icon: "moss", label: "Moss", hours: null, guides: ["moss-on-roof-oregon"] },
  { id: "other", icon: "other", label: "Something else", hours: null, guides: [] },
] as const;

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
    id: "ridge", name: "Ridge vent", price: 1200 as number | null, tag: "Recommended", icon: "vent", guide: "roof-ventilation-explained",
    what: "One continuous vent along the peak, instead of a few box vents.",
    pros: ["Even attic airflow", "Less heat and moisture", "Cleaner look"],
    cons: ["Needs good soffit intake"],
  },
  {
    id: "valley", name: "Metal valley", price: null as number | null, tag: "", icon: "valley", guide: "roof-valley-options",
    what: "Exposed metal lines the valleys, where two slopes meet.",
    pros: ["Sheds water and debris better", "Good under Oregon trees"],
    cons: ["Still needs to be kept clear"],
  },
  {
    id: "gutters", name: "New gutters & downspouts", price: 2500 as number | null, tag: "", icon: "gutter", guide: "clogged-gutters-roof-damage",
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

function Check() {
  return (
    <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-700" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

export default function QuoteFlow({ explainers }: { explainers: Record<string, Explainer> }) {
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

  const offerReplace = svc.has("repair") && !svc.has("replace") && age === "20+ yrs";

  const flow = useMemo<StepId[]>(() => {
    const f: StepId[] = ["services"];
    if (svc.has("repair")) {
      f.push("r-problem", "r-learn", "r-age");
      if (offerReplace || step === "r-decide") f.push("r-decide");
      f.push("r-price");
    }
    if (svc.has("replace")) f.push("p-size", "p-shingles", "p-upgrades", "p-warranty", ...(notSure ? [] : (["p-maint"] as StepId[])), "p-finance");
    if (svc.has("clean")) f.push("c-roof", "c-learn", "c-pick");
    f.push("summary");
    return f;
  }, [svc, offerReplace, step, notSure]);

  const idx = step === "video" ? flow.length - 1 : flow.indexOf(step);
  const next = () => setStep(flow[Math.min(idx + 1, flow.length - 1)]);
  const back = () => {
    if (step === "video") return setStep("summary");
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
  const Learn = ({ slugs }: { slugs: readonly string[] }) => (
    <div className="space-y-3">
      {slugs.map((s) => explainers[s]).filter(Boolean).map((e) => (
        <div key={e.slug} className="rounded-xl bg-[#f5f1ea] p-4">
          <p className="text-lg font-bold text-[#092e5e]">{e.title}</p>
          <p className="mt-1 text-base text-[#3e3d3b]">{e.description}</p>
          <a href={`/guides/${e.slug}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-base font-semibold text-[#c04520] underline underline-offset-4">Read more</a>
        </div>
      ))}
    </div>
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

        {step !== "summary" && step !== "video" && (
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
              <div className="mt-5"><Learn slugs={PROBLEMS.filter((p) => problems.has(p.id)).flatMap((p) => p.guides)} /></div>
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
              <div className="mt-5"><Learn slugs={["repair-or-replace-roof"]} /></div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button type="button" className={opt(false)} onClick={() => { setSvc((s) => new Set(s).add("replace")); setStep("r-price"); }}>Add a replacement quote</button>
                <button type="button" className={opt(false)} onClick={() => setStep("r-price")}>Just the repair</button>
              </div>
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button></div>
            </div>
          )}

          {step === "r-price" && (
            <div>
              <H>Your repair estimate</H>
              <Sub>A range, pending a full inspection.</Sub>
              {repairPrice.priced.length > 0 && (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border-2 border-[#092e5e] bg-[#ffbd59]/15 p-5">
                    <p className="text-base font-bold text-[#c04520]">One-call repair</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{range(repairPrice.lo * ONE_CALL, repairPrice.hi * ONE_CALL)}</p>
                    <p className="mt-1 text-base text-[#3e3d3b]">${ONE_CALL}/hr. Diagnosed and fixed in one visit.</p>
                  </div>
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="text-base font-bold text-gray-600">Standard</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{range(repairPrice.lo * STANDARD, repairPrice.hi * STANDARD)}</p>
                    <p className="mt-1 text-base text-[#3e3d3b]">${STANDARD}/hr on site.</p>
                  </div>
                </div>
              )}
              <ul className="mt-5 space-y-2 text-lg">
                {repairPrice.priced.map((p) => (
                  <li key={p.id} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                    <span className="flex items-center gap-2"><QIcon name={p.icon} className="h-7 w-7" />{p.label}</span><span className="whitespace-nowrap text-gray-600">{p.hours![0]}-{p.hours![1]} hrs</span>
                  </li>
                ))}
                {repairPrice.unpriced.map((p) => (
                  <li key={p.id} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                    <span className="flex items-center gap-2"><QIcon name={p.icon} className="h-7 w-7" />{p.label}</span><span className="whitespace-nowrap text-gray-600">Priced on site</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl bg-[#f5f1ea] p-4 text-base text-[#3e3d3b]">
                Materials included. 1-hr minimum. Never more than {CAP_HOURS} hrs. Over a day? That&apos;s an extensive repair: we go over options together.
              </p>
              <Nav />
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
              <Sub>All CertainTeed. Prices for your roof.</Sub>
              <div className="-mx-6 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
                {SHINGLES.map((s) => {
                  const r = roofRange(s.multiplier);
                  const on = shingleId === s.id;
                  return (
                    <div key={s.id} className={`flex w-[80%] flex-none snap-start flex-col rounded-xl border-2 p-4 sm:w-auto ${on ? "border-[#092e5e] bg-[#ffbd59]/15" : "border-gray-200"}`}>
                      <span className="self-start rounded-md bg-[#092e5e] px-2.5 py-0.5 text-base font-bold text-white">{s.tier}</span>
                      <p className="mt-2 text-lg font-bold leading-snug text-[#092e5e]">{s.name.replace("CertainTeed ", "")}</p>
                      <p className="mt-2 text-2xl font-extrabold text-[#092e5e]">{r ? range(r.low, r.high) : ""}</p>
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
              <p className="mt-2 text-base text-gray-600 sm:hidden">Swipe to compare &rarr;</p>
              <div className="mt-4"><Learn slugs={["shingle-product-lines"]} /></div>
              <Nav canNext={!!shingleId} />
            </div>
          )}

          {step === "p-upgrades" && up && (
            <div>
              <p className="text-base font-semibold text-gray-600">Upgrade {upIdx + 1} of {UPGRADES.length}</p>
              <div className="mt-1 flex items-center gap-3">{up.id !== "ridge" && <QIcon name={up.icon} className="h-12 w-12" />}<H>{up.name}</H></div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {up.tag && <span className="rounded-md bg-[#ffbd59] px-2 py-0.5 text-base font-semibold text-[#092e5e]">{up.tag}</span>}
                <span className="text-xl font-bold text-[#092e5e]">{up.price ? `+${usd(up.price)}` : "Priced at assessment"}</span>
              </div>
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
              <div className="mt-4"><Learn slugs={[up.guide]} /></div>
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
              <div className="mt-4"><Learn slugs={["roofing-warranties-explained"]} /></div>
              <Nav />
            </div>
          )}

          {step === "p-maint" && (
            <div>
              <H>Add maintenance?</H>
              <Sub>${MAINT_DISCOUNT} off the annual program with your new roof. 2 visits a year.</Sub>
              <div className="mt-6 space-y-3">
                {PACKAGES.map((p) => (
                  <button key={p.id} type="button" aria-pressed={maint === p.id} className={opt(maint === p.id)} onClick={() => setMaint(p.id)}>
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="flex items-center gap-3"><QIcon name={p.icon} /><span>{p.name}<span className="block text-base font-normal text-gray-600">{p.fit}</span></span></span>
                      <span className="text-right"><s className="text-base font-normal text-gray-500">{usd(p.perYear)}</s> <span className="text-xl font-bold text-[#092e5e]">{usd(p.perYear - MAINT_DISCOUNT)}/yr</span></span>
                    </span>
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
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" aria-pressed={finance === true} className={opt(finance === true)} onClick={() => setFinance(true)}>Yes</button>
                <button type="button" aria-pressed={finance === false} className={opt(finance === false)} onClick={() => { setFinance(false); next(); }}>Skip</button>
              </div>
              {finance && replaceRange && (
                <div className="mt-6 rounded-xl border-2 border-[#092e5e] bg-[#ffbd59]/15 p-5">
                  <p className="text-lg text-[#3e3d3b]">As low as</p>
                  <p className="text-4xl font-extrabold text-[#092e5e]">{usd(Math.round(replaceRange.low / 60))}/mo</p>
                  <p className="mt-1 text-base text-[#3e3d3b]">0% financing through Enhancify, 60 months.</p>
                  <div className="mt-3"><Learn slugs={["roof-financing-explained"]} /></div>
                </div>
              )}
              <Nav canNext={finance !== null} />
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
              <ul className="mt-5 space-y-3 text-lg">
                <li className="flex gap-2"><Check />Every cleaning includes gutters, downspouts, and moss and mold prevention.</li>
                <li className="flex gap-2"><Check />Regular care adds an estimated 3-5 years of roof life in the Pacific Northwest.</li>
              </ul>
              <div className="mt-5"><Learn slugs={["how-often-clean-roof-oregon"]} /></div>
              <Nav />
            </div>
          )}

          {step === "c-pick" && cleanPkg && (
            <div>
              <H>{cleanPkg.name}</H>
              <Sub>{cleanPkg.fit}</Sub>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button type="button" aria-pressed={cleanPlan === "annual"} className={opt(cleanPlan === "annual")} onClick={() => setCleanPlan("annual")}>
                  Annual program<span className="block text-2xl font-extrabold text-[#092e5e]">{usd(cleanPkg.perYear)}/yr</span><span className="block text-base font-normal text-gray-600">2 visits included</span>
                </button>
                <button type="button" aria-pressed={cleanPlan === "once"} className={opt(cleanPlan === "once")} onClick={() => setCleanPlan("once")}>
                  One visit<span className="block text-2xl font-extrabold text-[#092e5e]">{usd(cleanPkg.perVisit)}</span><span className="block text-base font-normal text-gray-600">One-time cleaning</span>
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
                        <p className="text-base text-gray-600">One-call repair. Standard: {range(repairPrice.lo * STANDARD, repairPrice.hi * STANDARD)}.</p>
                      </>
                    ) : <p className="mt-1 text-xl font-bold text-[#092e5e]">Priced on site</p>}
                    <p className="mt-2 text-base">{repairPrice.picked.filter((p) => p.id !== "moss").map((p) => p.label).join(", ")}</p>
                    {notSure && <p className="mt-2 text-base text-gray-600">Fixes today&apos;s problem. Your roof keeps aging.</p>}
                  </div>
                )}
                {svc.has("replace") && (
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-[#c04520]"><QIcon name="replace" className="h-8 w-8" />Replacement</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{replaceRange ? range(replaceRange.low, replaceRange.high) : ""}</p>
                    {finance && replaceRange && <p className="text-base text-gray-600">or as low as {usd(Math.round(replaceRange.low / 60))}/mo, 0% for 60 months</p>}
                    <p className="mt-2 text-base">{shingle?.name.replace("CertainTeed ", "")}{size ? `, ${size.label.toLowerCase()} roof` : ""}</p>
                    {ups.size > 0 && <p className="text-base">+ {UPGRADES.filter((u) => ups.has(u.id)).map((u) => u.name + (u.price ? "" : " (priced at assessment)")).join(", ")}</p>}
                    {maintPkg && !notSure && <p className="mt-2 text-base">+ {maintPkg.name}: {usd(maintPkg.perYear - MAINT_DISCOUNT)}/yr (${MAINT_DISCOUNT} off)</p>}
                    {notSure && <p className="mt-2 text-base text-gray-600">New roof, new warranties, decades of life.</p>}
                  </div>
                )}
                {svc.has("clean") && cleanPkg && (
                  <div className="rounded-xl border-2 border-gray-200 p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-[#c04520]"><QIcon name="clean" className="h-8 w-8" />Cleaning & maintenance</p>
                    <p className="mt-1 text-3xl font-extrabold text-[#092e5e]">{cleanPlan === "once" ? usd(cleanPkg.perVisit) : `${usd(cleanPkg.perYear)}/yr`}</p>
                    <p className="mt-2 text-base">{cleanPkg.name}, {cleanPlan === "once" ? "one visit" : "2 visits a year"}</p>
                  </div>
                )}
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <a href={COMPANY.bookingUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-lg bg-[#ffbd59] px-6 py-5 text-center text-xl font-bold text-[#092e5e] hover:bg-[#f0ad40]">Book my free roof assessment</a>
                <button type="button" onClick={() => setStep("video")} className="rounded-lg border-2 border-[#092e5e] px-6 py-5 text-xl font-bold text-[#092e5e] hover:bg-[#092e5e] hover:text-white">Watch the video</button>
              </div>
              <p className="mt-3 text-center text-base text-gray-600">Booked? We&apos;ll email this summary and the video.</p>
              <div className="mt-6 flex justify-between">
                <button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back</button>
                <button type="button" onClick={() => window.location.reload()} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] underline underline-offset-4 hover:bg-gray-100">Start over</button>
              </div>
            </div>
          )}

          {step === "video" && (
            <div>
              <H>Meet French Roofing</H>
              <div className="mt-5 aspect-video overflow-hidden rounded-xl bg-black">
                <iframe src="https://www.youtube-nocookie.com/embed/0hqL0UgHZUI?start=32&rel=0&playsinline=1" title="Meet French Roofing" className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
              </div>
              <a href={COMPANY.bookingUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center justify-center rounded-lg bg-[#ffbd59] px-6 py-5 text-center text-xl font-bold text-[#092e5e] hover:bg-[#f0ad40]">Book my free roof assessment</a>
              <div className="mt-5"><button type="button" onClick={back} className="rounded-lg px-3 py-2 text-lg font-medium text-[#092e5e] hover:bg-gray-100">&larr; Back to my estimate</button></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
