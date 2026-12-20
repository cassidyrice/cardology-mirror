import type { Metadata } from "next";
import { SeoShell } from "@/components/seo/SeoShell";
import { CardSpecimen } from "@/components/bp/CardSpecimen";
import { FamousPeopleBlock } from "@/components/seo/FamousPeopleBlock";
import { famousForCard } from "@/lib/famous-birthdays";
import { SITE_NAME } from "@/lib/site";
import { serializeJsonLdForHtml } from "@/lib/structured-data";
import "@/app/card-pages.css";

const title = "Joker birth card | Why December 31 counts as zero";
const description = "December 31 maps to solar value 0. See why the Joker sits outside the 52-card spread and try a reflection of your own.";
const canonical = "/birth-card/joker";

export const metadata: Metadata = {
  title, description, alternates: { canonical },
  openGraph: { siteName: SITE_NAME, title, description, url: canonical, images: ["/og/joker.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og/joker.png"] },
};

const questions = [
  ["How does December 31 give zero?", "Double the month, add the day, then subtract the total from 55. For December 31, that gives 55 − (2 × 12 + 31) = 0."],
  ["Does the Joker have a ruling card?", "The reference table repeats the Joker as a placeholder. It adds no separate ruling card. The annual spread and compatibility calculations require a value from 1 to 52."],
  ["What about leap years?", "February 29 maps to the Nine of Clubs. That adds one birthday to the chart and leaves every other card in place."],
];

export default function JokerPage() {
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: questions.map(([name,text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
    })),
  };
  return (
    <SeoShell hideTopAppBanner showRelatedOffer={false} crumb={[
      { label: "Home", href: "/" }, { label: "Birth Cards", href: "/birth-card" },
      { label: "The Joker", href: canonical },
    ]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLdForHtml(faq)}}/>
      <div className="card-page">
        <header className="card-title">
          <h1>The Joker</h1>
          <p className="card-title-lead" data-ai-summary>December 31 is the only birthday with solar value 0. The Joker sits outside the 52-card spread.</p>
        </header>
        <section className="cb-clue" data-card="Joker" aria-label="December 31">
          <div className="cb-clue-head">
            <CardSpecimen code="Joker" size="sm" />
            <div><p className="cb-eyebrow">Solar value 0</p><h2>A rule you can question</h2></div>
          </div>
          <div className="cb-scene">
            <p>Think of a time you changed a tradition. Maybe you skipped the big dinner and took a walk with one person instead.</p>
            <p>What did you miss about the usual plan? What would you choose to do again?</p>
            <blockquote>“I missed everyone in the kitchen. I didn’t miss doing the dishes alone.”</blockquote>
            <p>Keep the parts that fit your experience, or choose a different example.</p>
          </div>
          {questions.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
        <nav className="cb-profile-nav" aria-label="Explore the calendar">
          <a href="/born-on/december-30">December 30 · Ace of Hearts</a>
          <a href="/born-on/january-1">January 1 · King of Spades</a>
          <a href="/born-on/">All birthdays</a>
          <a href="/birth-card">Browse the deck</a>
        </nav>
        <FamousPeopleBlock cardLabel="Joker" people={famousForCard("Joker")} />
      </div>
    </SeoShell>
  );
}
