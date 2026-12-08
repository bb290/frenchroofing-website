import type { Metadata } from "next";
import QuoteFlow from "@/components/QuoteFlow";

// Test page for the guided Instant Estimate (Brittany, 2026-12-07). Unlinked, noindex, not in the sitemap.
// Lives on the quote-flow-preview branch until Brittany approves it to replace /estimate.
export const metadata: Metadata = {
  title: "Instant Estimate (test)",
  robots: { index: false, follow: false },
};

export default function InstantEstimatePreviewPage() {
  return (
    <section className="bg-gray-50 px-4 py-12">
      <QuoteFlow />
    </section>
  );
}
