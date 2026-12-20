import type { Metadata } from "next";
import Link from "next/link";

import { CardSpecimen } from "@/components/bp/CardSpecimen";
import { BlueprintHero } from "@/components/bp/BlueprintHero";
import { Gem, type GemSuit } from "@/components/bp/Gem";
import { PlanetGlyph } from "@/components/bp/PlanetGlyph";
import { FreeBars } from "@/components/home/FreeBars";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { ManualReadingOffers } from "@/components/offers/ManualReadingOffers";
import { SiteFooter } from "@/components/seo/SiteFooter";
import { SiteHeader } from "@/components/seo/SiteHeader";
import { DAILY_APP_FREE_LINE } from "@/lib/readings-nav";
import { DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";
import { PLANET_ORDER, type PlanetName } from "@/lib/types";

import "./landing.css";

const HOME_TITLE = "Card Blueprints: Free Birth Card Lookup & the Card Blueprint Daily App";
const HOME_DESCRIPTION =
  "Find your birth card, read its pip pattern and try a clue from everyday life. See your ruling cards and current period free, with no sign-up.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "/",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        alt: "Card Blueprints: your birth card as a mirror",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og/default.png"],
  },
};

/** Today's card rotates daily; revalidate so HTML stays fresh for crawlers. */
export const revalidate = 86_400;

const SUITS: Array<{ suit: GemSuit; name: string; range: string; theme: string }> = [
  { suit: "heart", name: "Hearts", range: "01–13", theme: "Feelings and relationships" },
  { suit: "club", name: "Clubs", range: "14–26", theme: "Thought and communication" },
  { suit: "diamond", name: "Diamonds", range: "27–39", theme: "Values and resources" },
  { suit: "spade", name: "Spades", range: "40–52", theme: "Work and action" },
];

const PERIOD_THEME: Record<PlanetName, string> = {
  Mercury: "Ideas, news, quick moves",
  Venus: "Love, home, pleasure",
  Mars: "Drive, effort, conflict",
  Jupiter: "Growth, money, luck",
  Saturn: "Limits, lessons, health",
  Uranus: "Change, surprise, freedom",
  Neptune: "Dreams, travel, endings",
};

export default function Home() {
  return (
    <div className="home bp-page flex min-h-svh flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <BlueprintHero />

        <section id="readings" className="bp-section bp-readings" aria-labelledby="home-reading-title">
          <h2 id="home-reading-title" className="bp-h2">
            Bring a question to your cards.
          </h2>
          <ManualReadingOffers />
        </section>

        <TestimonialsSection />

        <section id="how-it-works" className="bp-section" aria-labelledby="home-find-birth-card">
          <div className="bp-split cb-pattern-pair">
            <div className="bp-split-copy">
              <h2 id="home-find-birth-card" className="bp-h2">
                How do I find my birth card?
              </h2>
              <p>
                Your birthday maps to one playing card in a 52-card deck. Your month and day select the card, except for December 31, the Joker. The year you were born tells us which spread to use now.
                Each birthday starts seven periods. The first six last 52 days each. The seventh runs
                through the day before your next birthday. A reading is not a prediction. Decide for yourself which clues fit.
              </p>
              <p className="bp-formula">
                <span className="bp-label">Solar value</span>
                <span className="bp-mono">55 − (2 × month + day)</span>
              </p>
              <p className="bp-quiet bp-mono">
                May 15 → 55 − (10 + 15) = 30 → <span className="bp-red">Four of Diamonds</span>
              </p>
              <Link href="/methodology">Check the math</Link>
            </div>
            <figure className="cb-rank-change">
              <div>
                <CardSpecimen code="4♦" size="md" />
                <CardSpecimen code="5♦" size="md" />
              </div>
              <figcaption>Four corners suggest a steady frame. Add one diamond and the pattern has a center to turn around. Where could a familiar routine use a change?</figcaption>
            </figure>
          </div>

          <details className="bp-fold">
            <summary>
              <span>The four suits and the seven periods</span>
            </summary>
            <ul className="bp-deck" aria-label="The four suits and the Joker">
              {SUITS.map((s) => (
                <li key={s.suit}>
                  <span className="bp-label">{s.range}</span>
                  <Gem suit={s.suit} size={48} />
                  <span className="bp-deck-name">{s.name}</span>
                  <span className="bp-quiet">{s.theme}</span>
                </li>
              ))}
              <li>
                <span className="bp-label">0</span>
                <span className="bp-deck-joker" aria-hidden="true">★</span>
                <span className="bp-deck-name">Joker</span>
                <span className="bp-quiet">December 31 only</span>
              </li>
            </ul>

            <ol className="bp-periods" aria-label="The seven periods of a year">
            {PLANET_ORDER.map((planet, i) => (
              <li key={planet}>
                <PlanetGlyph planet={planet} size={26} />
                <span className="bp-deck-name">{planet}</span>
                <span className="bp-quiet">{PERIOD_THEME[planet]}</span>
                <span className="bp-label">Day {i * 52 + 1}</span>
              </li>
            ))}
            </ol>
          </details>
        </section>

        <section id="watch-the-system" className="bp-section" aria-labelledby="home-videos-title">
          <div className="bp-rule-head">
            <span className="bp-label">Watch the system · full videos</span>
          </div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="home-videos-title" className="bp-h2">
              See the app and the 52-card engine.
            </h2>
            <a href={dailyAppUtmUrl("home", "analog_section")} data-daily-app-link data-placement="home-section" className="bp-label underline underline-offset-4">
              Open Card Blueprint Daily ({DAILY_APP_PRICE}) ↗
            </a>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <article className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="aspect-video w-full bg-[#0E0E10]">
                <iframe
                  className="h-full w-full"
                  src="https://www.youtube-nocookie.com/embed/2hofvsk4JAM"
                  title="Card Blueprints App"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4">
                <span className="bp-label bp-red">01 · The App</span>
                <h3 className="mt-1 text-base font-bold text-[#0E0E10]">Card Blueprints App</h3>
                <p className="mt-1 text-sm text-black/65">
                  Full walkthrough of your daily card, 52-day chapters, family map, and AI companion.
                </p>
              </div>
            </article>
            <article className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="aspect-video w-full bg-[#0E0E10]">
                <video
                  className="h-full w-full object-contain"
                  controls
                  playsInline
                  preload="metadata"
                  poster="/videos/the-analog-algorithm-poster.png"
                >
                  <source src="/videos/the-analog-algorithm.mp4" type="video/mp4" />
                </video>
              </div>
              <div className="p-4">
                <span className="bp-label bp-red">02 · The Engine</span>
                <h3 className="mt-1 text-base font-bold text-[#0E0E10]">The Analog Algorithm</h3>
                <p className="mt-1 text-sm text-black/65">
                  How the 52-card matrix, 90-year spreads, and five simultaneous timescales fit together.
                </p>
              </div>
            </article>
            <article className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="aspect-video w-full bg-[#0E0E10]">
                <iframe
                  className="h-full w-full"
                  src="https://www.youtube-nocookie.com/embed/bcA9H7HbZ1U"
                  title="Birth Cards: Full Breakdown"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4">
                <span className="bp-label bp-red">03 · Birth Cards</span>
                <h3 className="mt-1 text-base font-bold text-[#0E0E10]">Birth Cards: Full Breakdown</h3>
                <p className="mt-1 text-sm text-black/65">
                  A complete look at Birth Cards, shadows, sweet spots, and how to read your own blueprint.
                </p>
              </div>
            </article>
          </div>
        </section>


        <section className="free" aria-labelledby="home-free-title">
          <FreeBars />
        </section>

        <section className="bp-section bp-cta" aria-labelledby="home-start-title">
          <div className="bp-panel bp-reg bp-cta-panel">
            <div className="bp-cta-gems" aria-hidden="true">
              {SUITS.map((s) => (
                <Gem key={s.suit} suit={s.suit} size={30} />
              ))}
            </div>
            <h2 id="home-start-title" className="bp-h2">
              Find a card for another birthday.
            </h2>
            <div className="bp-actions">
              <a href="#home-birthdate" className="bp-button">
                Find my card
              </a>
              <a
                href={dailyAppUtmUrl("home", "bottom_cta")}
                data-daily-app-link
                data-placement="home-bottom-cta"
                className="bp-button bp-button--line"
              >
                Start free in the app
              </a>
            </div>
            <p className="bp-quiet bp-cta-fine">{DAILY_APP_FREE_LINE}</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
