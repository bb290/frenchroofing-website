import type { Metadata } from "next";
import QuoteFlow, { type Explainer } from "@/components/QuoteFlow";
import { getGuide } from "@/lib/guides";

// Test page for the guided Instant Estimate (Brittany, 2026-12-07). Unlinked, noindex, not in the sitemap.
// Lives on the quote-flow-preview branch until Brittany approves it to replace /estimate.
export const metadata: Metadata = {
  title: "Instant Estimate (test)",
  robots: { index: false, follow: false },
};

const SLUGS = [
  "why-is-my-roof-leaking", "shingles-blew-off-roof", "roof-flashing-leaks", "skylight-leaks", "roof-ventilation-explained",
  "roof-storm-damage-insurance-oregon", "moss-on-roof-oregon", "repair-or-replace-roof", "shingle-product-lines",
  "roof-valley-options", "clogged-gutters-roof-damage", "roofing-warranties-explained", "roof-financing-explained",
  "how-often-clean-roof-oregon",
];

export default function InstantEstimatePreviewPage() {
  const explainers: Record<string, Explainer> = {};
  for (const slug of SLUGS) {
    const g = getGuide(slug);
    if (g) explainers[slug] = { slug, title: g.shortTitle || g.title, description: g.description };
  }
  return (
    <section className="bg-gray-50 px-4 py-12">
      <QuoteFlow explainers={explainers} />
    </section>
  );
}
