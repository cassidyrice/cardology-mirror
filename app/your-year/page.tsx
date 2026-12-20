import type { Metadata } from "next";

import { SeoShell } from "@/components/seo/SeoShell";
import { YourYearView } from "@/components/seo/YourYearView";
import { SITE_NAME } from "@/lib/site";

const canonicalPath = "/your-year";
const title = "Your Year in Cards: Free 52-Day Planetary Timing Spread";
const description =
  "Find your current 52-day period and explore all seven cards from one birthday to the next. Try a clue for each card in this free calendar.";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalPath },
  openGraph: {
    siteName: SITE_NAME,
    title,
    description,
    url: canonicalPath,
    type: "website",
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "Card Blueprints" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/default.png"],
  },
};

export default function YourYearPage() {
  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "Calculator", href: "/birth-card-calculator" },
        { label: "Your year", href: canonicalPath },
      ]}
    >
      <header className="flex flex-col gap-4 pb-2">
        <p className="bp-label">Your birthday year</p>
        <h1 className="bp-display">
          Which period are you in <span className="bp-red">right now?</span>
        </h1>
        <p className="bp-lead">
          The first six periods last 52 days each. Neptune ends the day before your next birthday. Choose any card to try its clue.
        </p>
      </header>

      <YourYearView />
    </SeoShell>
  );
}
