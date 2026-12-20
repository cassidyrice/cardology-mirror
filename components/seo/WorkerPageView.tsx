import { SeoShell } from "./SeoShell";
import { PairConversation } from "@/components/bp/PairConversation";
import { pairCards, type CompatPage } from "@/lib/compatibility-pages";
import { canonicalCompatPairPath } from "@/lib/compat-routing";
import { buildLifePathProfileForCard } from "@/lib/life-path";
import { DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";
import { serializeJsonLdForHtml } from "@/lib/structured-data";
import "@/app/pair-pages.css";

const calculator = "/birth-card-compatibility-calculator";
const index = "/compatibility/";
const suits = ["Hearts","Clubs","Diamonds","Spades"];

// Keep the incoming Worker URLs, but render from the same deck as the calculator.
export function WorkerPageView({page}:{page:CompatPage; kind:"compatibility"}) {
  const [a,b] = page.cards;
  const crumb = [{label:"Compatibility", href:index}];
  if (a) crumb.push({label:a.name, href:index + a.slug});
  if (b) crumb.push({label:b.name, href:index + a.slug + "-and-" + b.slug});
  const schema = {
    "@context":"https://schema.org", "@type":b ? "WebPage":"CollectionPage",
    name:page.title, description:page.description, url:page.canonical,
  };
  return <SeoShell crumb={crumb} hideTopAppBanner showRelatedOffer={false}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLdForHtml(schema)}} />
    <div className="cb-compare">
      <h1>{b ? a === b ? page.title : `${a.name} and ${b.name}` :
        a ? `Who’s comparing with the ${a.name}?` : "Birth card compatibility"}</h1>
      {b ? <>
        <p className="compare-lead">Think of a moment you remember differently. Use the cards as clues, then ask what actually happened. Either of you can pass.</p>
        <PairConversation paths={page.cards.map(c => buildLifePathProfileForCard(c.code)!.allCards.slice(0,9).map(s => s.card))} />
        <nav className="compare-links" aria-label="Explore this pair">
          {[...new Set(page.cards)].map(c => <a key={c.slug} href={"/birth-card/"+c.slug}>Read the {c.name}</a>)}
          <a href={calculator}>Compare two birthdays</a>
        </nav>
        <div className="compare-next">
          <h2>Keep exploring together</h2>
          <p>Open this pair in Card Blueprints with just the two card names. Membership includes timing and Coach questions for {DAILY_APP_PRICE}.</p>
          <a className="compare-primary" data-daily-app-link="" data-skip-handoff=""
            href={dailyAppUtmUrl("pair_page","compare_cards") + "&c1=" + a.slug + "&c2=" + b.slug}>Open this pair in the app</a>
        </div>
      </> : <>
        <p className="compare-lead">{a ? "Choose the second card. You can pick the same card twice." :
          "Choose the first card, then the second. You’ll get a question to ask each other and a way to compare your answers."}</p>
        <nav className="compare-links" aria-label="Find a card">
          <a href={calculator}>Use birthdays instead</a>
          {a && <a href={index}>Change the first card</a>}
        </nav>
        <nav className="compare-jump" aria-label="Jump to a suit">
          {suits.map(suit => <a href={"#"+suit.toLowerCase()} key={suit}>{suit}</a>)}
        </nav>
        {suits.map(suit => <section key={suit} id={suit.toLowerCase()} tabIndex={-1} className="compare-suit">
          <h2>{suit}</h2>
          <div>{pairCards.filter(card => card.suit === suit).map(c => <a key={c.slug}
            href={a ? canonicalCompatPairPath(a.slug + "-and-" + c.slug)! : index + c.slug}>
            <b aria-hidden="true">{c.code}</b> {c.name}
          </a>)}</div>
        </section>)}
        <p>December 31 is the <a href="/birth-card/joker">Joker, solar value 0</a>. It sits outside the 52-card Life Spread.</p>
      </>}
    </div>
  </SeoShell>;
}
