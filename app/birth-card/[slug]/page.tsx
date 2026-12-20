import guide from "@/lib/reading-guide.json";
import { CardClue } from "@/components/bp/CardClue";
import type { Metadata } from "next";
import Link from "next/link";
import { serializeJsonLdForHtml } from "@/lib/structured-data";
import { notFound } from "next/navigation";
import { SeoShell, StageCard } from "@/components/seo/SeoShell";
import "@/app/card-pages.css";
import { InView } from "@/components/motion/InView";
import { ShadowLayer } from "@/components/seo/ShadowLayer";
import { FamousPeopleBlock } from "@/components/seo/FamousPeopleBlock";
import { VideoEmbed } from "@/components/seo/VideoEmbed";
import { SITE_NAME, SITE_URL, VIDEO_PATH } from "@/lib/site";
import {
  BIRTHDAY_REVEAL_VIDEOS,
  videosForCard,
  youtubeEmbed,
  youtubeId,
  youtubeThumbnail,
  type CardologyVideo,
} from "@/lib/videos";
import {
  allCardSeo,
  birthDatesForCard,
  cardBySlug,
  cardMeta,
  zodiacFor,
  type BirthdateSeo,
  type CardSeo,
} from "@/lib/seo-cards";
import { type Suit } from "@/lib/cards";
import { compatForCard } from "@/lib/compat-pairs";
import { endOfPageReads } from "@/lib/end-of-page-reads";
import { famousForCard } from "@/lib/famous-birthdays";
import { CARD_MEANING_PAGES_UPDATED } from "@/lib/page-dates";
import { updatedLabel } from "@/lib/page-updated";

const SEO_UPDATED = CARD_MEANING_PAGES_UPDATED;

// Legacy month/day URLs are redirected by middleware. Only the 52 profiles
// belong to this route, with the separate /birth-card/joker page for zero.
export const dynamicParams = false;

export function generateStaticParams() {
  return allCardSeo().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const card = cardBySlug(slug);
  if (card) {
    const {title, description} = cardMeta(card);
    return {
      title,
      description,
      alternates: { canonical: `/birth-card/${card.slug}` },
      openGraph: {
        siteName: SITE_NAME,
        title,
        description,
        url: `/birth-card/${card.slug}`,
        type: "article",
        images: [{ url: `/og/birth-card/${card.slug}.png`, width: 1200, height: 630, alt: `${card.label} Meaning: Cardology Birth Card` }],
      },
      twitter: { card: "summary_large_image", title, description, images: [{ url: `/og/birth-card/${card.slug}.png`, width: 1200, height: 630, alt: `${card.label} Meaning: Cardology Birth Card` }] },
    };
  }

  return {};
}

export default async function BirthCardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const card = cardBySlug(slug);
  if (card) return <CardMeaningPage card={card} />;

  notFound();
}

function entry(card: CardSeo) {
  return guide[card.code as keyof typeof guide];
}

function CardMeaningPage({ card }: { card: CardSeo }) {
  const item = entry(card);
  const siblings = allCardSeo().filter((c) => c.suit === card.suit && c.slug !== card.slug);
  const dates = birthDatesForCard(card);
  const related = allCardSeo().filter(c => c.rank === card.rank && c.slug !== card.slug);
  const faqs = cardFaqs(card, dates);
  const videos = videosForCard(card.slug);
  const birthdayVideo = BIRTHDAY_REVEAL_VIDEOS[card.slug];
  const famous = famousForCard(card.code);
  const jsonLd = [
    faqJsonLd(faqs),
    articleJsonLd({
      headline: `${card.label} Meaning: Cardology Birth Card`,
      description: item.meaning,
      url: `${SITE_URL}/birth-card/${card.slug}`,
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/og/birth-card/${card.slug}.png`,
        width: 1200,
        height: 630,
        caption: `${card.label} Meaning: Cardology Birth Card`,
      },
    }),
    ...videos.map(videoJsonLd),
  ];

  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "Birth Cards", href: "/birth-card" },
        { label: item.name, href: `/birth-card/${card.slug}` },
      ]}
      showRelatedOffer={false}
      stage={<StageCard slug={card.slug} label={item.name} />}
    >
      <JsonLd data={jsonLd} />
      <div className="card-page">

      <header className="card-title">
        <h1 className="rise">{item.name} meaning</h1>
        <p className="card-title-lead rise-2" data-ai-summary>{item.meaning}</p>
      </header>
      <CardClue key={card.code} code={card.code} label={`Solar value ${item.number} · Rank ${item.rank}`} />

      <nav className="cb-profile-nav" aria-label="On this page">
        <a href="#practice">Relationships and work</a>
        <a href="#birthdays">Birth dates</a>
        <a href="#same-rank">Compare suits</a>
      </nav>

      <section id="practice" className="card-section cb-practice">
        <h2 className="card-h2">Relationships and work</h2>
        <h3>With someone close</h3>
        <p>{item.practice.relationship}</p>
        <h3>At work or with money</h3>
        <p>{item.practice.work}</p>
        <h3>Look back on a real moment</h3>
        {item.practice.reflection.map(question => <p key={question}>{question}</p>)}
        <p>Keep either question, change it or set both aside.</p>
      </section>

      <section id="birthdays" className="card-section">
        <h2 className="card-h2">{item.name} birth dates</h2>
        <p>These birthdays share solar value {item.number}. Choose a date to see how the calculation works and try its ruling cards.</p>
        <dl className="cb-ruling-list">
          {dates.map(d => {
            const sign = zodiacFor(d.month, d.day);
            return <div key={d.slug}>
              <dt><a href={`/born-on/${d.slug}`}>{d.label}</a><span>{sign.sign} · {sign.planet}</span></dt>
              <dd>
                <span>Ruling {d.rulingCards.length === 1 ? "card" : "cards"}</span>
                {d.rulingCards.map(r => <a key={r.code} href={`/birth-card/${r.slug}`}>{entry(r).name}</a>)}
              </dd>
            </div>;
          })}
        </dl>
        {dates.length > 1 && <p>Move one month forward and two days back. The month counts twice in the formula, so the solar value stays the same.</p>}
      </section>

      <section id="same-rank" className="card-section">
        <h2 className="card-h2">Rank {item.rank} in the other suits</h2>
        <p>{item.theme} can look different in each part of life. Pick a card to see how the same {item.rank === 1 ? "pip" : "pip pattern"} changes with the suit.</p>
        <div className="cb-rank-list">
          {related.map(c => <a key={c.code} href={`/birth-card/${c.slug}`}>
            <span className="cb-rank-example" aria-hidden="true" dangerouslySetInnerHTML={{__html: entry(c).face}} />
            <span><strong>{entry(c).name}</strong><br/>{entry(c).domain}</span>
          </a>)}
        </div>
      </section>

      <details className="cb-alternate-reading"><summary>Another interpretation from the Shadow Deck</summary>
        <p>Read this as a fictional voice. Where would you tell the story differently?</p>
        <ShadowLayer code={card.code} />
      </details>

      <CompatPairsSection card={card} />

      {card.karma && (
        <Section title="Connections in the Life Spread">
          <p className="mb-4">These positions are sometimes called karma cards. Read the first as a possible source of support and the second as a question worth asking.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {card.karma.environment && (
              <KarmaLink label="Lifetime Gift" code={card.karma.environment} />
            )}
            {card.karma.displacement && (
              <KarmaLink label="Lifetime Challenge" code={card.karma.displacement} />
            )}
          </div>
          <Link href={`/karma-cards#${card.slug}`} className="editorial-link">See these positions in the chart</Link>
        </Section>
      )}

      <FamousPeopleBlock cardLabel={item.name} people={famous} />

      {videos.length > 0 ? (
        <Section title={`Watch: ${card.label} shadow reading`}>
          <p>
            The same {card.label} pattern, read out loud. The gift, the distortion, and the
            behavior it produces. The video sits next to this page. It does not replace it.
            A mirror, not a forecast.
          </p>
          <div className="mt-4 space-y-4">
            {videos.map((v) => (
              <VideoEmbed key={v.url} videoId={youtubeId(v.url)} title={v.title} />
            ))}
          </div>
          <p className="mt-3 text-sm">
            <Link href={VIDEO_PATH} className="editorial-link">
              Browse all Cardology videos
            </Link>
          </p>
        </Section>
      ) : birthdayVideo ? (
        <Section title={`Birthday reveal: ${card.label}`}>
          <p>{birthdayVideo.description}</p>
          <div className="mt-4">
            <VideoEmbed videoId={youtubeId(birthdayVideo.url)} title={birthdayVideo.title} />
          </div>
          <a href={birthdayVideo.url} className="mt-3 inline-block editorial-link">
            Watch {birthdayVideo.title} on YouTube
          </a>
        </Section>
      ) : (
        <Section title="Related videos">
          <p>
            Watch the Card Blueprints shadow readings and explainers in the video library.
            Then come back to this {card.label} meaning page for the written version. It holds still while you reread it.
          </p>
          <Link href={VIDEO_PATH} className="mt-3 inline-block editorial-link">
            Open Cardology videos
          </Link>
        </Section>
      )}


      <Section title="Frequently asked questions">
        <FaqList faqs={faqs} />
      </Section>

      <aside className="card-aside">
        <p className="card-aside-title">Looking for your own card?</p>
        <p className="mt-1">Enter your birthday to see your birth card, ruling cards and current period.</p>
        <Link href="/birth-card-calculator" className="accent-button mt-4">Find your birth card free</Link>
      </aside>

      <nav aria-label={`More ${suitWord(card)} cards`} className="card-section">
        <h2 className="card-h2">More {suitWord(card)} cards</h2>
        <ul className="card-grid card-grid-small">
          {siblings.map((c) => (
            <li key={c.slug}>
              <Link href={`/birth-card/${c.slug}`} className="card-tile">
                <span className="deck-face" aria-hidden="true" dangerouslySetInnerHTML={{__html:guide[c.code as keyof typeof guide].face}} />
                <span className="card-tile-name">{entry(c).name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          <Link href="/cardology-compatibility" className="editorial-link">How it pairs with other cards</Link>
        </p>
      </nav>

      <EndOfPageReads card={card} siblings={siblings} />
      <p className="card-byline">
        By Cassidy Rice. Updated {updatedLabel(SEO_UPDATED)}.{" "}
        <Link href="/editorial-policy" className="editorial-link">Editorial policy</Link>
      </p>
      </div>
    </SeoShell>
  );
}

function CompatPairsSection({ card }: { card: CardSeo }) {
  const compat = compatForCard(card.slug);
  if (!compat) return null;
  return (
    <Section title="Compare two cards">
      <p>Each link pairs this card with another position in its Life Spread. Try one question together and give each other room to disagree.</p>
      <ul className="card-list mt-4">
        {compat.pairs.map((p) => (
          <li key={p.href}>
            <span>
              <a href={p.href} className="editorial-link">
                {card.label} + {p.label}
              </a>
              <span className="text-brand-ink-soft"> · {p.pos}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <a href={compat.hub} className="editorial-link">
          See how {card.label} pairs with all 52 cards
        </a>
      </p>
    </Section>
  );
}

function EndOfPageReads({ card, siblings }: { card: CardSeo; siblings: CardSeo[] }) {
  const reads = endOfPageReads(card, siblings);
  return (
    <section className="card-section" aria-labelledby="related-reads">
      <h2 id="related-reads" className="card-h2">Explore the system</h2>
      <ul className="space-y-2 text-sm">
        {reads.map((read) => (
          <li key={read.href}>
            {read.external ? (
              <a href={read.href} className="editorial-link">
                {read.label}
              </a>
            ) : (
              <Link href={read.href} className="editorial-link">
                {read.label}
              </Link>
            )}
            <span className="text-brand-ink-soft">: {read.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function KarmaLink({ label, code }: { label: string; code: string }) {
  const seo = allCardSeo().find((c) => c.code === code);
  if (!seo) return null;
  return (
    <Link href={`/birth-card/${seo.slug}`} className="card-karma">
      <span className="cb-rank-example" aria-hidden="true" dangerouslySetInnerHTML={{__html:entry(seo).face}} />
      <span className="card-karma-text">
        <span className="card-karma-label">{label}</span>
        <span>{seo.label}</span>
      </span>
    </Link>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <InView as="section" className="card-section">
      <h2 className="card-h2" data-rise style={{ "--rise-i": 0 } as React.CSSProperties}>{title}</h2>
      <div className="prose-reading">{children}</div>
    </InView>
  );
}

function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return <div className="cb-profile-faq">{faqs.map(f => <details key={f.q}>
    <summary>{f.q}</summary><p>{f.a}</p>
  </details>)}</div>;
}

function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLdForHtml(data) }} />;
}

function faqJsonLd(faqs: { q: string; a: string }[]) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}

function articleJsonLd({
  headline,
  description,
  url,
  image,
}: {
  headline: string;
  description: string;
  url: string;
  image?: string | Record<string, unknown>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline,
    description,
    url,
    image: image || `${SITE_URL}/og/default.png`,
    datePublished: "2026-09-06",
    dateModified: SEO_UPDATED,
    articleSection: "Cardology birth card meanings",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/og/default.png` },
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-ai-summary]", ".prose-reading"],
    },
  };
}

function videoJsonLd(video: CardologyVideo) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    thumbnailUrl: [youtubeThumbnail(video.url)],
    uploadDate: video.uploadDate,
    embedUrl: youtubeEmbed(video.url),
    url: video.url,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

// Standard cartomancy suit correspondence, used only to disambiguate this
// playing-card system from the 78-card deck for "in tarot" queries (not a source).
// Cardology meanings on this page come from the 52-card system, not the tarot deck.
const TAROT_SUIT: Record<Suit, string> = {
  hearts: "Cups",
  clubs: "Wands",
  diamonds: "Pentacles",
  spades: "Swords",
};

const TAROT_COURT: Record<string, string> = { J: "Page", Q: "Queen", K: "King" };

function tarotAnalogue(card: CardSeo): string {
  const rankWord = TAROT_COURT[card.rank] ?? (card.rank === "A" ? "Ace" : card.rank);
  return `${rankWord} of ${TAROT_SUIT[card.suit]}`;
}

function cardFaqs(card: CardSeo, dates: BirthdateSeo[]) {
  const item = entry(card);
  return [
    { q: `What does the ${item.name} mean in a reading?`, a: item.meaning },
    { q: `What could the ${item.name} mean in love?`, a: `Try asking each other this question. ${item.practice.relationship}` },
    { q: "How could I use it at work or with money?", a: item.practice.work },
    { q: "What could help today?", a: item.clue.help },
    { q: `What does the ${item.name} mean spiritually?`, a: `You can use the picture as a prompt for reflection. ${item.prompt}` },
    { q: `Is the ${item.name} a tarot card?`, a: `This reading uses a playing card. A familiar tarot comparison is the ${tarotAnalogue(card)}, but that deck follows a different system.` },
    { q: `Does the ${item.name} have a reversed meaning?`, a: `The birthday calculation gives the same card either way up. You can still ask where the pattern might get in the way. ${item.clue.snag}` },
    { q: `Which birthdays map to the ${item.name}?`, a: dates.map(d => d.label).join(", ") + "." },
    { q: "Can these cards tell whether two people will get along?", a: "A pair of cards offers two ways to look at the same event. Ask each person what actually happened before drawing any conclusions." },
  ];
}

function suitWord(card: CardSeo): string {
  return entry(card).suit;
}
