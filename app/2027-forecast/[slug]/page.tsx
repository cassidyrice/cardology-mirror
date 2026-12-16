import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OfferCta } from "@/components/seo/OfferCta";
import { SeoShell, StageCard } from "@/components/seo/SeoShell";
import {
  allForecast2027Slugs,
  FORECAST_2027_UPDATED,
  forecast2027ForSlug,
} from "@/lib/forecast-2027";
import { DAILY_APP_NAME, DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { updatedLabel } from "@/lib/page-updated";

export const dynamicParams = false;

export function generateStaticParams() {
  return allForecast2027Slugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = forecast2027ForSlug(slug);
  if (!data) return {};
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: `/2027-forecast/${data.card.slug}` },
    openGraph: {
      siteName: SITE_NAME,
      title: data.title,
      description: data.description,
      url: `/2027-forecast/${data.card.slug}`,
      images: [{ url: "/og/default.png", width: 1200, height: 630, alt: data.title }],
    },
  };
}

export default async function Forecast2027CardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = forecast2027ForSlug(slug);
  if (!data) notFound();

  const { card, birthdates, lifePathPlanets, sampleBirthday, sample2027Windows, challengingKarma, supportingKarma, faqs } = data;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: data.title,
    description: data.description,
    datePublished: FORECAST_2027_UPDATED,
    dateModified: FORECAST_2027_UPDATED,
    mainEntityOfPage: `${SITE_URL}/2027-forecast/${card.slug}`,
    author: { "@type": "Person", name: "Cassidy Rice", url: `${SITE_URL}/about` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "2027 Forecast", href: "/2027-forecast" },
        { label: `${card.label} (2027)`, href: `/2027-forecast/${card.slug}` },
      ]}
      stage={<StageCard slug={card.slug} label={`${card.label} · 2027`} />}
      pageGroup="forecast_2027"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />

      <header className="mb-6">
        <p className="qr-eyebrow">
          2027 Cardology Forecast · {card.code} · Updated {updatedLabel(FORECAST_2027_UPDATED)}
        </p>
        <h1 className="mt-2">{card.label} 2027 Forecast</h1>
        <p className="prose-reading mt-3 text-brand-ink-soft" data-ai-summary>
          {data.quickAnswer}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={dailyAppUtmUrl("forecast_2027", `top_${card.slug}`)}
            data-daily-app-link
            data-placement="forecast-2027-top"
            className="ink-button"
          >
            Unlock Your Exact 2027 Spread ({DAILY_APP_PRICE})
          </a>
          <Link href={`/birth-card/${card.slug}`} className="editorial-link text-sm">
            Read full {card.label} meaning →
          </Link>
        </div>
      </header>

      <section className="mt-8" aria-labelledby="f27-birthdays">
        <h2 id="f27-birthdays">Who This 2027 Forecast Covers ({card.label} Birthdays)</h2>
        <p className="prose-reading mt-2 text-sm text-brand-ink-soft">
          Every person born on the dates below shares the {card.label} ({card.code}) Birth Card. Your personal 2027 solar year begins on your birthday:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {birthdates.map((b) => (
            <a key={b.slug} href={`/born-on/${b.slug}`} className="calc-chip text-brand-ink">
              {b.label}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="f27-planets">
        <h2 id="f27-planets">Your 7-Planet Blueprint Through 2027</h2>
        <p className="prose-reading mt-2 text-sm text-brand-ink-soft">
          In the Life Spread, these seven fixed planetary cards describe how your {card.label} energy moves through communication, love, action, money, structure, change, and vision all year:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-brand-line text-brand-ink">
                <th className="py-2.5 pr-4">Planet</th>
                <th className="py-2.5 pr-4">Card</th>
                <th className="py-2.5">2027 Focus</th>
              </tr>
            </thead>
            <tbody>
              {lifePathPlanets.map((row) => (
                <tr key={row.planet} className="border-b border-brand-line/60">
                  <td className="py-2.5 pr-4 font-semibold text-brand-ink">{row.planet}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    <Link
                      href={`/birth-card/${row.card.slug}`}
                      className="font-semibold text-brand-oxblood underline underline-offset-4"
                    >
                      {row.card.label} ({row.card.code})
                    </Link>
                  </td>
                  <td className="py-2.5 text-brand-ink-soft">{row.theme}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="f27-windows">
        <h2 id="f27-windows">Example 2027 52-Day Cycle Calendar ({sampleBirthday.label} Birthday)</h2>
        <p className="prose-reading mt-2 text-sm text-brand-ink-soft">
          Each {card.label} birthday starts a fresh 365-day cycle divided into seven 52-day chapters. Here is how the 2027 chapter shifts land for a {sampleBirthday.label} birthday (enter your exact birthday in {DAILY_APP_NAME} to calculate your personal dates and age-specific cards):
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-brand-line text-brand-ink">
                <th className="py-2 pr-4">Chapter</th>
                <th className="py-2 pr-4">2027 Window</th>
                <th className="py-2">Length</th>
              </tr>
            </thead>
            <tbody>
              {sample2027Windows.map((w) => (
                <tr key={w.planet} className="border-b border-brand-line/60">
                  <td className="py-2 pr-4 font-semibold text-brand-ink">{w.planet}</td>
                  <td className="py-2 pr-4 text-brand-ink-soft">
                    {w.startLabel} – {w.endLabel}
                  </td>
                  <td className="py-2 text-brand-ink-soft">{w.days} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="f27-calibration">
        <h2 id="f27-calibration">2027 Calibration: Shadow Trap vs Sweet Spot</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="card-surface p-4">
            <p className="qr-eyebrow">Under-Played</p>
            <p className="mt-2 text-sm text-brand-ink-soft">{card.under}</p>
          </div>
          <div className="card-surface p-4">
            <p className="qr-eyebrow">2027 Sweet Spot</p>
            <p className="mt-2 text-sm font-medium text-brand-ink">{card.sweetSpot}</p>
          </div>
          <div className="card-surface p-4">
            <p className="qr-eyebrow">Over-Played</p>
            <p className="mt-2 text-sm text-brand-ink-soft">{card.over}</p>
          </div>
        </div>
        {(challengingKarma || supportingKarma) && (
          <p className="prose-reading mt-4 text-sm text-brand-ink-soft">
            <strong>Karma tether to watch in 2027:</strong>{" "}
            {challengingKarma && (
              <>
                Challenging Karma{" "}
                <Link href={`/birth-card/${challengingKarma.slug}`} className="text-brand-oxblood underline underline-offset-4">
                  {challengingKarma.label} ({challengingKarma.code})
                </Link>
              </>
            )}
            {challengingKarma && supportingKarma ? " · " : ""}
            {supportingKarma && (
              <>
                Supporting Karma{" "}
                <Link href={`/birth-card/${supportingKarma.slug}`} className="text-brand-oxblood underline underline-offset-4">
                  {supportingKarma.label} ({supportingKarma.code})
                </Link>
              </>
            )}
            .
          </p>
        )}
      </section>

      <OfferCta className="mt-10" utmCampaign="forecast_2027" utmContent={`card_${card.slug}`} />

      <section className="mt-10" aria-labelledby="f27-faq">
        <h2 id="f27-faq" className="mb-4">{card.label} 2027 Forecast FAQ</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="card-surface p-4">
              <h3 className="text-base font-semibold">{f.q}</h3>
              <p className="prose-reading mt-2 text-sm text-brand-ink-soft">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <nav className="mt-8 flex flex-wrap gap-4 text-sm" aria-label="Related 2027 forecast links">
        <Link href="/2027-forecast" className="text-brand-oxblood underline underline-offset-4">
          ← All 52 Birth Card 2027 Forecasts
        </Link>
        <Link href={`/birth-card/${card.slug}`} className="text-brand-oxblood underline underline-offset-4">
          {card.label} Full Meaning
        </Link>
        <Link href="/birth-card-calculator" className="text-brand-oxblood underline underline-offset-4">
          Free Birth Card Calculator
        </Link>
      </nav>
    </SeoShell>
  );
}
