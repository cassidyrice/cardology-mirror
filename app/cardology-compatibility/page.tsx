import type { Metadata } from "next";
import Link from "next/link";

import { CompatibilityCalculator } from "@/components/seo/CompatibilityCalculator";
import "@/app/pair-pages.css";
import { serializeJsonLdForHtml } from "@/lib/structured-data";
import { SeoShell } from "@/components/seo/SeoShell";
import { BIRTHDAY_DIRECTORY_PATH, COMPATIBILITY_DIRECTORY_PATH, SITE_NAME } from "@/lib/site";

const TITLE = "Cardology Compatibility Guide: All 1,378 Birth Card Pairs";
const DESCRIPTION =
  "Explore all 1,378 birth card pairs. Learn how the four suits and nine shared Life Path positions can help you ask each other a more useful question.";

const OG_IMAGE = { url: "/og/cardology-compatibility.png", width: 1200, height: 630, alt: "Are your cards compatible? Two playing cards side by side" };

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/cardology-compatibility" },
  openGraph: {
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: "/cardology-compatibility",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

const faqs = [
  {
    q: "What if we have the same birth card?",
    a: "All nine positions match. Try writing down the first moment that came to mind before either person speaks. The same prompt can lead to different memories.",
  },
  {
    q: "What if we have no shared cards?",
    a: "You can still try a conversation. Open the same position for both people, choose one question and compare answers. A count of zero says nothing about how close you are.",
  },
  {
    q: "Can I try this with my child?",
    a: "Choose a situation under With a child. Put the adult’s card first, ask once and leave room for a different answer. A child can point, change the subject or pass.",
  },
  {
    q: "How do we compare cards without sharing birthdays?",
    a: "Choose both cards in the directory. Each pair has a link with only the two card names. December 31 is the Joker and has no Life Spread to compare.",
  },
];

export default function CompatibilityPage() {
  const faqLd = {
    "@context":"https://schema.org", "@type":"FAQPage",
    mainEntity:faqs.map(({q,a}) => ({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})),
  };
  return <SeoShell crumb={[{label:"Compatibility guide",href:"/cardology-compatibility"}]} hideTopAppBanner showRelatedOffer={false}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLdForHtml(faqLd)}} />
    <div className="cb-compare">
      <h1>Cardology compatibility</h1>
      <section id="what-is-compatibility" data-ai-summary className="compare-next">
        <h2>What is Cardology compatibility?</h2>
        <p>Cardology compatibility compares two birthday-locked playing cards and their places in the Life Spread. A reading gives you a question to try together. Each person decides whether the clue fits.</p>
        <p>Enter two birthdays below or <a href={COMPATIBILITY_DIRECTORY_PATH}>choose two cards by name</a>.</p>
      </section>
      <CompatibilityCalculator />
      <section id="compatibility-conversation" className="compare-next">
        <h2>When “another night” means two things</h2>
        <p>Dinner gets cancelled. One person takes out a calendar. The other puts theirs away. Before assuming they’re upset, ask which part of the evening they wanted to keep.</p>
        <p>The four corner pips on the Four of Diamonds make a frame. That can be a clue to ask what should stay predictable. A fifth pip changes the pattern. The Five of Diamonds might prompt you to ask what could move.</p>
        <a href="/compatibility/4-of-diamonds-and-5-of-diamonds">Try the dinner conversation</a>
      </section>
      <section className="compare-next">
        <h2>Four suits, four questions</h2>
        <p><strong>Hearts · feelings and relationships</strong><br />What did you miss about the evening?</p>
        <p><strong>Clubs · thought and communication</strong><br />What did you hear me promise?</p>
        <p><strong>Diamonds · values and resources</strong><br />If we had twenty minutes, what would you keep?</p>
        <p><strong>Spades · work and action</strong><br />Who should make the next plan?</p>
      </section>
      <section className="compare-next">
        <h2>How to read the nine positions</h2>
        <p>Find each birth card in the Life Spread. Look one place back for Moon, then move from Birth through Mercury, Venus, Mars, Jupiter, Saturn, Uranus and Neptune. A card can appear on both paths in different positions.</p>
        <p>The <Link href="/birth-card-compatibility-calculator">birth card compatibility calculator</Link> also shows five later positions separately. The app and website count shared cards across the same nine positions.</p>
      </section>
      <section className="compare-next">
        <h2>Questions about a pair</h2>
        {faqs.map(({q,a}) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <nav aria-label="Related guides" className="compare-links">
        <a href="/compatibility/10-of-hearts">10 of Hearts compatibility</a>
        <Link href="/birth-card">52 Cardology card meanings</Link>
        <a href={BIRTHDAY_DIRECTORY_PATH}>Birthday calendar</a>
        <Link href="/destiny-cards">Destiny Cards synonym map</Link>
        <Link href="/birth-card-vs-ruling-card">Birth and ruling cards</Link>
        <Link href="/what-is-cardology">How Cardology works</Link>
      </nav>
    </div>
  </SeoShell>;
}
