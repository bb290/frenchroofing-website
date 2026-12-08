// Small brand-colored icons for the guided Instant Estimate (test build). Decorative only (aria-hidden).
// HouseIcon and RoofShapeIcon match the ones in the live RoofEstimator.

const NAVY = "#092e5e";
const YELLOW = "#ffbd59";
const ORANGE = "#d85024";
const SLATE = "#4b6584";
const GREEN = "#4a7c4e";
const SKY = "#5fa8d3";

export function HouseIcon({ scale }: { scale: number }) {
  return (
    <svg viewBox="0 0 64 56" className="h-12 w-14 flex-shrink-0" aria-hidden="true">
      <g transform={`translate(${32 - 32 * scale} ${56 - 56 * scale}) scale(${scale})`}>
        <polygon points="4,26 32,4 60,26" fill={NAVY} />
        <rect x="11" y="26" width="42" height="28" fill={YELLOW} />
        <rect x="27" y="36" width="10" height="18" fill={NAVY} opacity="0.8" />
      </g>
    </svg>
  );
}

export function RoofShapeIcon({ level }: { level: string }) {
  return (
    <svg viewBox="0 0 64 44" className="h-10 w-14 flex-shrink-0" aria-hidden="true">
      {level === "standard" && <polygon points="4,40 32,16 60,40" fill={NAVY} />}
      {level === "moderate" && (
        <>
          <polygon points="2,40 26,12 50,40" fill={NAVY} />
          <polygon points="30,40 46,24 62,40" fill={SLATE} />
        </>
      )}
      {level === "complex" && (
        <>
          <polygon points="2,40 20,10 38,40" fill={NAVY} />
          <polygon points="22,40 40,4 58,40" fill={SLATE} />
          <polygon points="40,40 52,26 64,40" fill={NAVY} />
        </>
      )}
    </svg>
  );
}

function Tree({ x }: { x: number }) {
  return (
    <g>
      <polygon points={`${x},4 ${x - 8},22 ${x + 8},22`} fill={GREEN} />
      <polygon points={`${x},12 ${x - 10},32 ${x + 10},32`} fill={GREEN} />
      <rect x={x - 2} y="32" width="4" height="6" fill="#6b4a2b" />
    </g>
  );
}

const PATHS: Record<string, React.ReactNode> = {
  repair: (
    <>
      <rect x="27" y="14" width="6" height="30" rx="2" transform="rotate(40 30 29)" fill={ORANGE} />
      <rect x="10" y="8" width="22" height="10" rx="2" transform="rotate(40 21 13)" fill={NAVY} />
    </>
  ),
  replace: (
    <>
      <polygon points="6,22 24,8 42,22" fill={ORANGE} />
      <rect x="10" y="22" width="28" height="18" fill={YELLOW} />
      <rect x="20" y="28" width="8" height="12" fill={NAVY} />
      <path d="M32 6l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill={NAVY} />
    </>
  ),
  clean: (
    <>
      <polygon points="4,30 24,14 44,30" fill={NAVY} />
      <circle cx="14" cy="8" r="3" fill={SKY} />
      <circle cx="24" cy="5" r="3" fill={SKY} />
      <circle cx="34" cy="8" r="3" fill={SKY} />
      <path d="M8 36h32" stroke={SKY} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  notsure: (
    <>
      <circle cx="24" cy="24" r="18" fill={YELLOW} />
      <text x="24" y="32" textAnchor="middle" fontSize="24" fontWeight="800" fill={NAVY}>?</text>
    </>
  ),
  leak: (
    <>
      <polygon points="4,18 24,4 44,18" fill={NAVY} />
      <path d="M24 20c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z" fill={SKY} />
    </>
  ),
  shingles: (
    <>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 1 && c === 1 ? null : (
        <rect key={`${r}${c}`} x={4 + c * 14 + (r % 2) * 4} y={8 + r * 11} width="12" height="9" rx="1" fill={r === 1 ? SLATE : NAVY} />
      ))))}
      <rect x="23" y="19" width="12" height="9" rx="1" fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="3 2" />
    </>
  ),
  flashing: (
    <>
      <polygon points="2,40 24,22 46,40" fill={NAVY} />
      <rect x="26" y="8" width="10" height="24" fill={ORANGE} />
      <path d="M24 32l3-3h10l3 3" stroke={YELLOW} strokeWidth="4" fill="none" />
    </>
  ),
  vent: (
    <>
      <polygon points="2,40 24,18 46,40" fill={NAVY} />
      <rect x="18" y="10" width="12" height="12" fill={SLATE} />
      <path d="M14 8c3-3 5 0 8-3M26 7c3-3 5 0 8-3" stroke={SKY} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  storm: (
    <>
      <ellipse cx="24" cy="16" rx="16" ry="9" fill={SLATE} />
      <polygon points="22,22 16,34 23,34 19,44 32,28 25,28 29,22" fill={YELLOW} />
    </>
  ),
  moss: (
    <>
      <polygon points="2,40 24,18 46,40" fill={NAVY} />
      <circle cx="18" cy="32" r="5" fill={GREEN} />
      <circle cx="27" cy="29" r="6" fill={GREEN} />
      <circle cx="34" cy="35" r="4" fill={GREEN} />
    </>
  ),
  gutter: (
    <>
      <path d="M4 12h34v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill={SLATE} />
      <rect x="30" y="22" width="6" height="12" fill={SLATE} />
      <rect x="30" y="36" width="6" height="8" fill={SLATE} />
      <path d="M28 34.5h10" stroke={ORANGE} strokeWidth="2" strokeDasharray="2 2" />
    </>
  ),
  soffit: (
    <>
      <polygon points="2,24 24,6 46,24" fill={NAVY} />
      <rect x="8" y="24" width="32" height="6" fill={YELLOW} />
      {[12, 18, 24, 30, 36].map((x) => <rect key={x} x={x - 1} y="25.5" width="2" height="3" fill={NAVY} opacity="0.5" />)}
      <rect x="8" y="30" width="32" height="12" fill="#e5e0d6" />
    </>
  ),
  other: (
    <>
      <circle cx="12" cy="24" r="4" fill={NAVY} />
      <circle cx="24" cy="24" r="4" fill={NAVY} />
      <circle cx="36" cy="24" r="4" fill={NAVY} />
    </>
  ),
  valley: (
    <>
      <polygon points="2,40 14,8 24,40" fill={NAVY} />
      <polygon points="46,40 34,8 24,40" fill={SLATE} />
      <path d="M24 40L24 14" stroke="#c0c6cc" strokeWidth="5" />
    </>
  ),
  shield: (
    <>
      <path d="M24 4l16 6v12c0 10-7 17-16 21C15 39 8 32 8 22V10z" fill={NAVY} />
      <path d="M17 23l5 5 9-10" stroke={YELLOW} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  money: (
    <>
      <rect x="4" y="12" width="40" height="24" rx="3" fill={GREEN} />
      <circle cx="24" cy="24" r="7" fill={YELLOW} />
      <text x="24" y="28.5" textAnchor="middle" fontSize="11" fontWeight="800" fill={NAVY}>$</text>
    </>
  ),
  calendar: (
    <>
      <rect x="6" y="10" width="36" height="32" rx="3" fill="#ffffff" stroke={NAVY} strokeWidth="3" />
      <rect x="6" y="10" width="36" height="9" fill={NAVY} />
      <path d="M17 31l5 5 9-10" stroke={ORANGE} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </>
  ),
  mail: (
    <>
      <rect x="4" y="11" width="40" height="27" rx="3" fill="#ffffff" stroke={NAVY} strokeWidth="3" />
      <path d="M6 13l18 14 18-14" stroke={ORANGE} strokeWidth="3" fill="none" strokeLinejoin="round" />
    </>
  ),
  meet: (
    <>
      <circle cx="16" cy="16" r="6" fill={NAVY} />
      <path d="M5 40c0-8 5-13 11-13s11 5 11 13z" fill={NAVY} />
      <circle cx="33" cy="17" r="5.5" fill={ORANGE} />
      <path d="M23 40c0-7 4.5-12 10-12s10 5 10 12z" fill={ORANGE} />
    </>
  ),
  send: (
    <>
      <path d="M5 23L43 6 33 42 23 29z" fill={NAVY} />
      <path d="M23 29l20-23" stroke={YELLOW} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  trees1: <><polygon points="4,40 20,24 36,40" fill={NAVY} /><g transform="translate(16 2)"><Tree x={24} /></g></>,
  trees2: <><polygon points="2,40 18,24 34,40" fill={NAVY} /><g transform="translate(6 2)"><Tree x={26} /><Tree x={38} /></g></>,
  trees3: <><polygon points="2,40 12,28 22,40" fill={NAVY} /><polygon points="10,40 24,22 38,40" fill={SLATE} /><g transform="translate(4 2)"><Tree x={20} /><Tree x={31} /><Tree x={41} /></g></>,
};

export function QIcon({ name, className = "h-10 w-10" }: { name: string; className?: string }) {
  const p = PATHS[name];
  if (!p) return null;
  return (
    <svg viewBox="0 0 48 48" className={`${className} flex-shrink-0`} aria-hidden="true">
      {p}
    </svg>
  );
}
