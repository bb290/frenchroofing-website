import { NextResponse } from "next/server";
import { cleanSelection, computeQuote, VIDEO_URL } from "@/lib/quote";
import { quoteEmailHtml, quoteEmailText } from "@/lib/quote-email";

/*
  Instant Estimate: "Email Quote" and "Book Roof Assessment" (Brittany, 2026-12-07). Book Roof Assessment sends no
  email address: it saves the meet-onsite answer and quote, and the app adds them to the Housecall Pro booking that
  arrives within 10 minutes (then fills in the email and address from Housecall Pro).
  The browser sends only its choices (ids) and an email. The quote is worked out again here from src/lib/quote.ts,
  so nothing the browser types ends up in the email except the visitor's own address.
  This route doesn't hold the Gmail or Notion keys: it hands the finished quote to the French Roofing App
  (QUOTE_INTAKE_URL, e.g. https://app.frenchroofing.com/api/intake/quote, with QUOTE_INTAKE_SECRET), which sends it
  from team@frenchexteriors.com and saves the lead in the Notion CRM.
  Without those two env vars it answers { test: true } and sends nothing (the test page says so).
*/

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MEET = { yes: "Yes: discuss options", no: "No: send finalized estimate" } as const;

// Light per-IP and per-address limits (best effort: per server instance).
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  const intent = body.intent === "book" ? "book" : "email";
  // Book Roof Assessment asks no email before the calendar (Brittany, 2026-12-07): the app matches the booking by timing.
  const email = intent === "email" && typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (intent === "email" && (!EMAIL_RE.test(email) || email.length > 200)) return NextResponse.json({ error: "Check your email address." }, { status: 400 });
  const meet = body.meet === "yes" || body.meet === "no" ? MEET[body.meet] : null;
  if (intent === "book" && !meet) return NextResponse.json({ error: "Pick yes or no first." }, { status: 400 });

  const quote = computeQuote(cleanSelection(body.selection));
  if (quote.sections.length === 0) return NextResponse.json({ error: "Finish your estimate first." }, { status: 400 });

  const url = process.env.QUOTE_INTAKE_URL;
  const secret = process.env.QUOTE_INTAKE_SECRET;
  if (!url || !secret) return NextResponse.json({ ok: false, test: true });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(`ip:${ip}`, 20, 60 * 60 * 1000) || (email && limited(`to:${email}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many tries. Please try again later." }, { status: 429 });
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-intake-secret": secret },
    body: JSON.stringify({
      email,
      source: intent === "book" ? "Book Roof Assessment" : "Email Quote",
      meet,
      services: quote.services,
      summary: quote.summaryText,
      subject: "Your French Roofing estimate",
      html: quoteEmailHtml(quote.sections, { videoUrl: VIDEO_URL }),
      text: quoteEmailText(quote.sections, { videoUrl: VIDEO_URL }),
    }),
    cache: "no-store",
  }).catch(() => null);

  if (!res || !res.ok) return NextResponse.json({ error: "We couldn't send it right now. Please try again in a minute." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
