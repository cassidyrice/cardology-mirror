import type { Metadata } from "next";
import Link from "next/link";

import { OfferCta } from "@/components/seo/OfferCta";
import { SeoShell } from "@/components/seo/SeoShell";
import { FORECAST_2027_UPDATED } from "@/lib/forecast-2027";
import { cardsBySuit } from "@/lib/seo-cards";
import { SITE_NAME } from "@/lib/site";
import { updatedLabel } from "@/lib/page-updated";

const TITLE = "2027 Cardology Forecast by Birth Card (All 52 Cards)";
const DESCRIPTION =
  "Read your 2027 Cardology forecast by Birth Card. All 52 playing cards, exact 7×52-day planetary chapters, shadow traps, and free calculator.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/2027-forecast" },
  openGraph: {
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: "/2027-forecast",
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: TITLE }],
  },
};

const HUB_FAQS = [
  {
    q: "When does my 2027 Cardology year start?",
    a: "In Cardology, your personal year resets on your birthday — not January 1. From January 1 until your 2027 birthday, you are finishing the final 52-day chapters of your previous solar year; on your birthday, your new 2027 spread and Mercury chapter begin.",
  },
  {
    q: "What are the seven 52-day chapters in 2027?",
    a: "Every birthday year splits into seven consecutive 52-day periods ruled by Mercury, Venus, Mars, Jupiter, Saturn, Uranus, and Neptune (53 days in the final window). Each chapter puts a different playing card in charge of your focus.",
  },
  {
    q: "How do I find my exact 2027 Birth Card if I don't know it yet?",
    a: "Use the free Birth Card Calculator with your month and day. Same date, same card every time — fixed 52-card math, not a shuffled tarot draw.",
  },
];

export default function Forecast2027HubPage() {
  const suits = cardsBySuit();
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HUB_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "2027 Forecast", href: "/2027-forecast" },
      ]}
      pageGroup="forecast_2027"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <header className="mb-8">
        <p className="qr-eyebrow">2027 Cardology Timing · Updated {updatedLabel(FORECAST_2027_UPDATED)}</p>
        <h1 className="mt-2">2027 Cardology Forecast by Birth Card</h1>
        <p className="prose-reading mt-3 text-brand-ink-soft" data-ai-summary>
          Your 2027 year does not run on vague horoscopes — it runs on seven exact 52-day planetary chapters starting on your birthday. Pick your Birth Card below, or{" "}
          <Link href="/birth-card-calculator" className="text-brand-oxblood underline underline-offset-4">
            find your card free in 5 seconds
          </Link>
          .
        </p>
      </header>

      <div className="space-y-10">
        {suits.map(({ suit, domain, cards }) => (
          <section key={suit} aria-labelledby={`suit-2027-${suit}`}>
            <h2 id={`suit-2027-${suit}`} className="capitalize">
              {suit} — 2027 Forecasts
            </h2>
            <p className="mt-1 text-sm text-brand-ink-soft">{domain}</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {cards.map((c) => (
                <Link
                  key={c.slug}
                  href={`/2027-forecast/${c.slug}`}
                  className="card-surface flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-semibold hover:border-brand-oxblood"
                >
                  <span>{c.label}</span>
                  <span className={c.glyph === "♥" || c.glyph === "♦" ? "text-brand-oxblood" : "text-brand-ink"}>
                    {c.code}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <OfferCta className="mt-10" utmCampaign="forecast_2027" utmContent="forecast_2027_hub" />

      <section className="mt-10" aria-labelledby="forecast-2027-faq">
        <h2 id="forecast-2027-faq" className="mb-4">2027 Cardology Timing FAQ</h2>
        <div className="space-y-4">
          {HUB_FAQS.map((f) => (
            <div key={f.q} className="card-surface p-4">
              <h3 className="text-base font-semibold">{f.q}</h3>
              <p className="prose-reading mt-2 text-sm text-brand-ink-soft">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </SeoShell>
  );
}
