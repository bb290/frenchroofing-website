// HTML email for the guided Instant Estimate's "Email Quote" option (test build, 2026-12-07).
// Plain table layout with inline styles so it renders in Gmail, Outlook and phone mail apps.
// Sent by the French Roofing App from team@ (src/app/api/quote/route.ts hands it over). See operations/quote-flow/journey-map.md.

import { COMPANY } from "@/lib/constants";

export type QuoteSection = {
  title: string;
  price: string;
  notes: string[];
  items: { label: string; value: string }[];
};

const NAVY = "#092e5e";
const YELLOW = "#ffbd59";
const ORANGE = "#c04520";
const TEXT = "#3e3d3b";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function quoteEmailHtml(sections: QuoteSection[], opts: { videoUrl: string }) {
  const blocks = sections
    .map(
      (s) => `
      <tr><td style="padding:0 14px 14px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid #e5e7eb;border-radius:12px">
          <tr><td style="padding:14px 14px">
            <p style="margin:0;font-size:15px;font-weight:700;color:${ORANGE}">${esc(s.title)}</p>
            <p style="margin:4px 0 0;font-size:26px;font-weight:800;color:${NAVY}">${esc(s.price)}</p>
            ${s.notes.map((n) => `<p style="margin:4px 0 0;font-size:15px;color:${TEXT}">${esc(n)}</p>`).join("")}
            ${
              s.items.length
                ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px">${s.items
                    .map(
                      (i) =>
                        `<tr><td style="padding:4px 0;font-size:15px;color:${TEXT}">${esc(i.label)}</td><td align="right" style="padding:4px 0;font-size:15px;color:#6b7280;white-space:nowrap">${esc(i.value)}</td></tr>`,
                    )
                    .join("")}</table>`
                : ""
            }
          </td></tr>
        </table>
      </td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your French Roofing estimate</title></head>
<body style="margin:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6"><tr><td align="center" style="padding:16px 6px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
      <tr><td style="background:${NAVY};padding:20px 16px">
        <p style="margin:0;font-size:24px;font-weight:700;color:#ffffff">Your French Roofing estimate</p>
        <p style="margin:6px 0 0;font-size:16px;color:#dbe3ee">Ballpark. Exact price at your free roof assessment.</p>
      </td></tr>
      <tr><td style="height:20px"></td></tr>
      ${blocks}
      <tr><td style="padding:8px 16px">
        <p style="margin:0;font-size:18px;font-weight:700;color:${NAVY}">Next steps</p>
      </td></tr>
      <tr><td style="padding:0 16px 12px">
        <a href="${esc(opts.videoUrl)}" style="font-size:16px;color:${ORANGE};font-weight:700">&#9654; Watch: Roof Assessment &amp; Finalized Estimate</a>
      </td></tr>
      <tr><td style="padding:4px 16px 24px">
        <a href="${esc(COMPANY.bookingUrl)}" style="display:inline-block;background:${YELLOW};color:${NAVY};font-size:18px;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:8px">Book Roof Assessment</a>
      </td></tr>
      <tr><td style="padding:16px;border-top:1px solid #e5e7eb;font-size:14px;color:#6b7280">
        ${esc(COMPANY.name)}<br>Damascus, OR 97089<br>${esc(COMPANY.phone)}
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

/** Plain-text part of the same email (mail apps that don't show HTML). */
export function quoteEmailText(sections: QuoteSection[], opts: { videoUrl: string }) {
  const body = sections
    .map((s) => [`${s.title}: ${s.price}`, ...s.notes, ...s.items.map((i) => `- ${i.label}: ${i.value}`)].join("\n"))
    .join("\n\n");
  return [
    "Your French Roofing estimate",
    "Ballpark. Exact price at your free roof assessment.",
    "",
    body,
    "",
    "Next steps",
    `Watch: Roof Assessment & Finalized Estimate ${opts.videoUrl}`,
    `Book Roof Assessment: ${COMPANY.bookingUrl}`,
    "",
    `${COMPANY.name}`,
    "Damascus, OR 97089",
    `${COMPANY.phone}`,
  ].join("\n");
}
