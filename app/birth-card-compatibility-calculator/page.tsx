import type { Metadata } from "next";
import { SeoShell } from "@/components/seo/SeoShell";
import { CompatibilityCalculator } from "@/components/seo/CompatibilityCalculator";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { serializeJsonLdForHtml } from "@/lib/structured-data";
import "@/app/pair-pages.css";

const TITLE = "Birth Card Compatibility Calculator (Destiny Cards, Free)";
const DESCRIPTION = "Compare two birth cards for free. Pick an everyday situation, try a question together and explore nine Life Path positions.";
const path = "/birth-card-compatibility-calculator";
export const metadata: Metadata = {
  title:TITLE, description:DESCRIPTION, alternates:{canonical:path},
  openGraph:{siteName:SITE_NAME, title:TITLE, description:DESCRIPTION, url:path, images:["/og/cardology-compatibility.png"]},
  twitter:{card:"summary_large_image", title:TITLE, description:DESCRIPTION, images:["/og/cardology-compatibility.png"]}
};

export default function CompatibilityCalculatorPage() {
  const schema = {
    "@context":"https://schema.org","@type":"WebApplication", name:TITLE, url:SITE_URL+path,
    description:DESCRIPTION, applicationCategory:"LifestyleApplication", operatingSystem:"Any",
    offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}
  };
  return <SeoShell crumb={[{label:"Compatibility", href:"/compatibility/"},{label:"Calculator", href:path}]} hideTopAppBanner showRelatedOffer={false}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLdForHtml(schema)}} />
    <div className="cb-compare">
      <h1>Birth Card Compatibility Calculator
      </h1>
      <p className="compare-lead">Enter two birthdays to compare <strong>playing-card birth cards</strong>, each person’s Life Path and a question you can try together. It’s free.</p>
      <CompatibilityCalculator />
      <aside aria-label="How the cards work" className="compare-next">
        <h2>Already know your cards?</h2>
        <p><a href="/compatibility/">Choose two cards</a> to skip the dates. December 31 is the <a href="/birth-card/joker">Joker</a> and sits outside the 52-card Life Spread.</p>
        <details><summary>How does this work?</summary>
          <p>The month and day give each person a birth card. The rank suggests a starting point and the suit points to an area of life. Swap who asks first and notice what changes.</p>
          <p>The Life Spread puts the cards in a different order from the numbered deck. A shared card gives you something to ask about. It can’t tell you how well a relationship will work.</p>
          <a href="/born-on/">Explore the birthday calendar</a>
        </details>
      </aside>
    </div>
  </SeoShell>;
}
