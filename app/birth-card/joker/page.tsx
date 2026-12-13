import type { Metadata } from "next";
import Link from "next/link";
import { SeoShell, StageCard } from "@/components/seo/SeoShell";
import { FamousPeopleBlock } from "@/components/seo/FamousPeopleBlock";
import { famousForCard } from "@/lib/famous-birthdays";
import { cardSeoOverrideBySlug } from "@/lib/seo-cards";
import { SITE_NAME } from "@/lib/site";

const JOKER_SEO = cardSeoOverrideBySlug("joker");
const JOKER_TITLE = JOKER_SEO?.title ?? "The Joker: The December 31 Birth Card";
const JOKER_META =
  JOKER_SEO?.meta ??
  "December 31 is the only birthday that does not map to one of the 52 cards. The formula resolves it to zero. The Joker. Here is why, and what it means.";

export const metadata: Metadata = {
  title: JOKER_TITLE,
  description: JOKER_META,
  alternates: { canonical: "/birth-card/joker" },
  openGraph: {
    siteName: SITE_NAME,
    title: JOKER_TITLE,
    description: JOKER_META,
    url: "/birth-card/joker",
    images: [{ url: "/og/joker.png", width: 1200, height: 630, alt: "The Joker playing card, the December 31 birth card" }],
  },
  twitter: {
    card: "summary_large_image",
    title: JOKER_TITLE,
    description: JOKER_META,
    images: ["/og/joker.png"],
  },
};

export default function JokerPage() {
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is the birth card for December 31?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "December 31 is the Joker. The formula Solar Value = 55 − (2 × Month + Day) gives 55 − (24 + 31) = 0, and zero sits outside the 1 to 52 range that maps to the standard deck. It is the only calendar date that resolves this way. Nobody else gets to be this specific.",
        },
      },
      {
        "@type": "Question",
        name: "Why doesn't December 31 get one of the 52 cards?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Because the arithmetic runs out. The values descend across the year. December 30 resolves to 1, the Ace of Hearts, the lowest card in the sequence. December 31 is one step further, which is zero. There is no fifty-third card to assign, so the date falls outside the cycle. Not personal. Just math.",
        },
      },
      {
        "@type": "Question",
        name: "How many days actually map to a card?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "In a common year, 364 dates map to the 52 cards and December 31 resolves to the Joker. In a leap year, February 29 maps normally to the 9 of Clubs. That is the whole list of exceptions.",
        },
      },
      {
        "@type": "Question",
        name: "Can I get a reading if I was born on December 31?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The standard card readings are built on the 52-card structure, so they do not apply to a Joker birthday. Contact us before purchasing and we will tell you exactly what we can and cannot do with a December 31 birthdate. No surprise charges, no vague answers.",
        },
      },
    ],
  };

  return (
    <SeoShell
      stage={<StageCard slug="joker" label="The Joker" />}
      crumb={[
        { label: "Home", href: "/" },
        { label: "Birth Cards", href: "/birth-card" },
        { label: "The Joker", href: "/birth-card/joker" },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />

      <div className="mb-4 flex items-center gap-5">
        <img
          src="/share-cards/faces/joker.png"
          alt="The Joker playing card, the December 31 birth card"
          width={1000}
          height={1500}
          loading="eager"
          decoding="async"
          className="w-24 shrink-0 rounded-xl border border-brand-line shadow-[0_6px_18px_rgba(20,17,13,0.18)]"
        />
        <h1 className="display mb-0 text-3xl text-brand-ink">The Joker: The December 31 Birth Card</h1>
      </div>

      <div className="mb-6 rounded-2xl border border-brand-line border-l-[3px] border-l-[var(--red)] bg-brand-ivory/70 p-5" data-ai-summary>
        <p className="type-eyebrow mb-2 !text-brand-bronze">The short answer</p>
        <p className="prose-reading text-brand-ink-soft">
          {JOKER_SEO?.quickAnswer ??
            "December 31 is the only birthday in the year that does not map to one of the 52 cards. The formula resolves it to zero. Zero is the Joker: the card that sits outside the deck’s ordered sequence and can stand in for any card."}
        </p>
      </div>

      <section className="mt-8">
        <h2 className="type-eyebrow mb-2 !text-brand-bronze">The arithmetic, since you asked</h2>
        <p className="prose-reading text-brand-ink-soft">
          Every date runs through the same formula:{" "}
          <strong>Solar Value = 55 − (2 × Month + Day)</strong>. For December 31 that is
          55 − (2 × 12 + 31) = 55 − 55 = <strong>0</strong>. The cards occupy values 1 through 52.
          Zero has nowhere to land in the standard deck.
        </p>
        <p className="prose-reading mt-3 text-brand-ink-soft">
          Put the last two days of the year side by side and it is obvious. December 30
          gives 55 − (24 + 30) = 1, the Ace of Hearts, the first card in the sequence. One day later
          the value steps down again, and there is nothing below the Ace. That is the edge of the system, and December 31 sits on it.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="type-eyebrow mb-2 !text-brand-bronze">Why this is the honest number</h2>
        <p className="prose-reading text-brand-ink-soft">
          In a common year, <strong>364</strong> dates map to one of the 52 cards and December 31
          resolves to the Joker. A leap year adds February 29. February 29 maps normally to the 9 of Clubs.
          We say both edge cases out loud. A system is only useful when the explanation matches
          the calculator. Rounding it off to sound tidier would be lying.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="type-eyebrow mb-2 !text-brand-bronze">What a Joker birthday means here</h2>
        <p className="prose-reading text-brand-ink-soft">
          It means the standard card structure does not describe you, and we won&rsquo;t stretch it to fit.
          The 52-card material (birth card, ruling card, life spread positions, compatibility
          by position) is all built on values 1 through 52. None of it resolves for a value of zero.
        </p>
        <p className="prose-reading mt-3 text-brand-ink-soft">
          If you were born on December 31 and you want a reading,{" "}
          <Link href="/contact" className="text-brand-oxblood underline underline-offset-4">
            get in touch first
          </Link>{" "}
          instead of buying one. We will tell you plainly what can and cannot be done with a Joker
          birthdate before any money changes hands. Then you decide.
        </p>
      </section>

      <FamousPeopleBlock cardLabel="Joker" people={famousForCard("Joker")} />

      <section className="mt-8">
        <h2 className="type-eyebrow mb-2 !text-brand-bronze">The two rarest ordinary birthdays</h2>
        <p className="prose-reading text-brand-ink-soft">
          The Joker sits just past the two rarest cards in the system. January 1 computes to 52: the{" "}
          <Link href="/birth-card/king-of-spades" className="text-brand-oxblood underline underline-offset-4">
            King of Spades
          </Link>
          , held by that one date alone. December 30 computes to 1: the{" "}
          <Link href="/birth-card/ace-of-hearts" className="text-brand-oxblood underline underline-offset-4">
            Ace of Hearts
          </Link>
          , also a single date. Every other card covers between 2 and 12 birthdays.
        </p>
      </section>

      <div className="card-surface mt-8 rounded-2xl p-5">
        <p className="font-serif text-base text-brand-ink">Not born December 31? Just curious?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/birth-card-calculator" className="rounded-full border border-brand-line px-4 py-2 text-sm text-brand-ink-soft hover:text-brand-ink">
            Find your birth card
          </Link>
          <Link href="/birth-card" className="rounded-full border border-brand-line px-4 py-2 text-sm text-brand-ink-soft hover:text-brand-ink">
            Browse all 52 cards
          </Link>
        </div>
      </div>
    </SeoShell>
  );
}
