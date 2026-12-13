// SEO data layer for the 52 birth-card pages. Combines the app's own card data
// (engine descriptions + three-lens meanings) into stable per-card and per-date
// records. All public-facing copy is generated from deterministic local data.

import { cardology } from "./engine-core/engine.js";
import { publicBirthCardCode } from "./birth-card-truth";
import { parseCard, SUIT_GLYPH, SUIT_DOMAIN, SUIT_COLOR, type Suit } from "./cards";
import THREE_LENS from "./card-meanings.json";
import CARD_DESCRIPTIONS from "./engine-data/card-descriptions.json";
import CARD_SEO_OVERRIDES from "@/content/card-seo.json";

export interface CardSeoOverride {
  slug: string;
  priority: string;
  title: string;
  meta: string;
  quickAnswer: string;
  faqToAppend: { q: string; a: string }[];
}

const CARD_SEO_BY_SLUG = new Map<string, CardSeoOverride>(
  (CARD_SEO_OVERRIDES as CardSeoOverride[]).map((entry) => [entry.slug, entry]),
);

export function cardSeoOverrideBySlug(slug: string): CardSeoOverride | null {
  return CARD_SEO_BY_SLUG.get(slug) ?? null;
}

type ThreeLens = { name: string; under: string; sweet_spot: string; over: string };
type Description = {
  title: string;
  core_identity: string;
  gifts: string;
  shadow: string;
  life_direction: string;
  algorithm_gateway?: string;
};

const LENS = THREE_LENS as Record<string, ThreeLens>;
const DESC = CARD_DESCRIPTIONS as Record<string, Description>;

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;
const SUITS: Suit[] = ["hearts", "clubs", "diamonds", "spades"];

const RANK_SLUG: Record<string, string> = { A: "ace", J: "jack", Q: "queen", K: "king" };

const MONTHS = [
  { name: "January", slug: "january", days: 31 },
  { name: "February", slug: "february", days: 29 },
  { name: "March", slug: "march", days: 31 },
  { name: "April", slug: "april", days: 30 },
  { name: "May", slug: "may", days: 31 },
  { name: "June", slug: "june", days: 30 },
  { name: "July", slug: "july", days: 31 },
  { name: "August", slug: "august", days: 31 },
  { name: "September", slug: "september", days: 30 },
  { name: "October", slug: "october", days: 31 },
  { name: "November", slug: "november", days: 30 },
  { name: "December", slug: "december", days: 31 },
] as const;

function code(rank: string, suit: Suit): string {
  return `${rank}${SUIT_GLYPH[suit]}`;
}

export interface CardSeo {
  code: string;
  slug: string;
  label: string;
  rank: string;
  suit: Suit;
  glyph: string;
  color: string;
  suitDomain: string;
  title: string | null;
  coreIdentity: string | null;
  gifts: string[];
  shadow: string | null;
  lifeDirection: string | null;
  under: string;
  sweetSpot: string;
  over: string;
  karma?: { environment: string | null; displacement: string | null };
}

export interface BirthdateSeo {
  slug: string;
  label: string;
  month: number;
  day: number;
  card: CardSeo;
  // Primary ruling card, kept for existing call sites. Always rulingCards[0].
  rulingCard: CardSeo | null;
  // Full planetary-ruling set: 47 dates carry more than one (45 dual, 2
  // triple: 10/23, 10/24). The client calculator already renders the full
  // array (BirthCardCalculator.tsx); indexable records must agree with it.
  // Copy rule: multiple ruling cards are a fact of the PRC table; never
  // present them as a zodiac-cusp claim.
  rulingCards: CardSeo[];
}

function toBullets(text: string | undefined): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((l) => l.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

export function slugFor(rank: string, suit: Suit): string {
  return `${RANK_SLUG[rank] ?? rank}-of-${suit}`;
}

export function getCardSeo(c: string): CardSeo | null {
  const p = parseCard(c);
  if (!p) return null;
  const d = DESC[c];
  const lens = LENS[c];
  if (!lens) return null;

  const karmaRaw = cardology.getEnvironmentDisplacement(c, 1);

  return {
    code: c,
    slug: slugFor(p.rank, p.suit),
    label: p.label,
    rank: p.rank,
    suit: p.suit,
    glyph: p.glyph,
    color: p.color,
    suitDomain: SUIT_DOMAIN[p.suit],
    title: d?.title ?? lens.name ?? null,
    coreIdentity: d?.core_identity ?? null,
    gifts: toBullets(d?.gifts),
    shadow: d?.shadow ?? null,
    lifeDirection: d?.life_direction ?? null,
    under: lens.under,
    sweetSpot: lens.sweet_spot,
    over: lens.over,
    karma: karmaRaw ? { environment: karmaRaw.environment, displacement: karmaRaw.displacement } : undefined,
  };
}

let _all: CardSeo[] | null = null;
export function allCardSeo(): CardSeo[] {
  if (_all) return _all;
  const out: CardSeo[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      const seo = getCardSeo(code(rank, suit));
      if (seo) out.push(seo);
    }
  }
  _all = out;
  return out;
}

export function cardBySlug(slug: string): CardSeo | null {
  return allCardSeo().find((c) => c.slug === slug) ?? null;
}

export function allCardSlugs(): string[] {
  return allCardSeo().map((c) => c.slug);
}

export function cardsBySuit(): { suit: Suit; domain: string; cards: CardSeo[] }[] {
  return SUITS.map((suit) => ({ suit, domain: SUIT_DOMAIN[suit], cards: allCardSeo().filter((c) => c.suit === suit) }));
}

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function archetypeNickname(title: string | null): string | null {
  if (!title) return null;
  // lens.name fallbacks look like "9 OF HEARTS", not an archetype nickname.
  if (/\bof\s+(hearts|clubs|diamonds|spades)\b/i.test(title)) return null;
  const nickname = title.replace(/^the\s+/i, "").trim().toLowerCase();
  return nickname || null;
}

function formatBirthDate(date: BirthdateSeo): string {
  return `${MONTH_ABBR[date.month - 1]} ${date.day}`;
}

function birthDateRange(card: CardSeo): string | null {
  const dates = birthDatesForCard(card);
  if (dates.length === 0) return null;
  const first = dates[0];
  const last = dates[dates.length - 1];
  if (first.month === last.month && first.day === last.day) {
    return formatBirthDate(first);
  }
  return `${formatBirthDate(first)} to ${formatBirthDate(last)}`;
}

export function cardMeta(card: CardSeo): { title: string; description: string } {
  const override = cardSeoOverrideBySlug(card.slug);
  if (override) {
    return { title: override.title, description: override.meta };
  }
  // Template for all 52 /birth-card/{slug} pages. GSC 2026-09: "{card} meaning",
  // "{card} meaning love" and "{card} cartomancy" queries show these pages at
  // positions 9-30 with no clicks, so the title now names all three intents.
  // Root layout does not append a brand suffix.
  const title = `${card.label} Meaning: Birth Card, Love & Cartomancy`;
  const nickname = archetypeNickname(card.title);
  const range = birthDateRange(card);
  // Google truncates snippets past ~160 chars; trim the longest templates step by step.
  const fit = (d: string) =>
    [
      d,
      d.replace(" you avoid,", ","),
      d.replace(" you avoid,", ",").replace(" as a birth card and in a reading:", " as a birth card:"),
    ].find((v) => v.length <= 160) ?? d;
  const description = fit(
    nickname && range
      ? `${card.label} meaning as a birth card and in a reading: ${nickname}, the shadow you avoid, love, work, ${range}. Playing cards, not tarot. Free calculator.`
      : `${card.label} meaning as a birth card and in a reading: the pattern, the shadow you avoid, love, work, exact birth dates. Playing cards, not tarot. Free calculator.`,
  );
  return { title, description };
}

let _dates: BirthdateSeo[] | null = null;
export function allBirthdateSeo(): BirthdateSeo[] {
  if (_dates) return _dates;
  const out: BirthdateSeo[] = [];
  MONTHS.forEach((m, monthIndex) => {
    for (let day = 1; day <= m.days; day++) {
      const month = monthIndex + 1;
      const birthCode = publicBirthCardCode(month, day);
      const prcRaw = cardology.getPlanetaryRulingCard(month, day) as string | string[] | null;
      const prcCodes = Array.isArray(prcRaw) ? prcRaw : prcRaw ? [prcRaw] : [];
      const card = getCardSeo(birthCode);
      if (!card) continue;
      const rulingCards = prcCodes
        .map((code) => getCardSeo(code))
        .filter((seo): seo is CardSeo => seo !== null);
      out.push({
        slug: `${m.slug}-${day}`,
        label: `${m.name} ${day}`,
        month,
        day,
        card,
        rulingCard: rulingCards[0] ?? null,
        rulingCards,
      });
    }
  });
  _dates = out;
  return out;
}

export function allBirthdateSlugs(): string[] {
  return allBirthdateSeo().map((d) => d.slug);
}

export function birthdateBySlug(slug: string): BirthdateSeo | null {
  return allBirthdateSeo().find((d) => d.slug === slug) ?? null;
}

export function birthDatesForCard(card: CardSeo): BirthdateSeo[] {
  return allBirthdateSeo().filter((d) => d.card.slug === card.slug);
}

export function dateMeta(date: BirthdateSeo): { title: string; description: string } {
  return {
    title: `${date.label} Birth Card: ${date.card.label}`,
    description: clamp(
      `Born on ${date.label}? Your Cardology birth card is the ${date.card.label}${date.card.title ? ` (${date.card.title})` : ""}. Meaning, ruling card, the shadow you avoid. Not tarot.`,
      155,
    ),
  };
}

function clamp(s: string, n: number): string {
  s = s.replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  return s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "") + "…";
}

export const SUIT_LIST = SUITS;
export { SUIT_COLOR };

// --- Zodiac layer (date-specific context for birthday pages) ---

export interface ZodiacInfo {
  sign: string;
  planet: string;
  planetMeaning: string;
}

const ZODIAC: { sign: string; planet: string; planetMeaning: string; from: [number, number]; to: [number, number] }[] = [
  { sign: "Capricorn", planet: "Saturn", planetMeaning: "structure, discipline, and long-term accountability", from: [12, 22], to: [1, 19] },
  { sign: "Aquarius", planet: "Uranus", planetMeaning: "independence, originality, and sudden clarity", from: [1, 20], to: [2, 18] },
  { sign: "Pisces", planet: "Neptune", planetMeaning: "imagination, sensitivity, and dissolving boundaries", from: [2, 19], to: [3, 20] },
  { sign: "Aries", planet: "Mars", planetMeaning: "drive, initiative, and direct action", from: [3, 21], to: [4, 19] },
  { sign: "Taurus", planet: "Venus", planetMeaning: "value, attraction, and what gets kept", from: [4, 20], to: [5, 20] },
  { sign: "Gemini", planet: "Mercury", planetMeaning: "language, learning, and quick connection", from: [5, 21], to: [6, 20] },
  { sign: "Cancer", planet: "the Moon", planetMeaning: "feeling, memory, and emotional rhythm", from: [6, 21], to: [7, 22] },
  { sign: "Leo", planet: "the Sun", planetMeaning: "identity, expression, and visibility", from: [7, 23], to: [8, 22] },
  { sign: "Virgo", planet: "Mercury", planetMeaning: "analysis, refinement, and useful precision", from: [8, 23], to: [9, 22] },
  { sign: "Libra", planet: "Venus", planetMeaning: "balance, partnership, and aesthetic judgment", from: [9, 23], to: [10, 22] },
  { sign: "Scorpio", planet: "Pluto", planetMeaning: "intensity, depth, and transformation under pressure", from: [10, 23], to: [11, 21] },
  { sign: "Sagittarius", planet: "Jupiter", planetMeaning: "expansion, belief, and the long view", from: [11, 22], to: [12, 21] },
];

export function zodiacFor(month: number, day: number): ZodiacInfo {
  for (const z of ZODIAC) {
    const [fm, fd] = z.from;
    const [tm, td] = z.to;
    if (fm <= tm) {
      if ((month > fm || (month === fm && day >= fd)) && (month < tm || (month === tm && day <= td))) {
        return { sign: z.sign, planet: z.planet, planetMeaning: z.planetMeaning };
      }
    } else {
      // wraps the year boundary (Capricorn)
      if ((month === fm && day >= fd) || (month === tm && day <= td)) {
        return { sign: z.sign, planet: z.planet, planetMeaning: z.planetMeaning };
      }
    }
  }
  return { sign: "Capricorn", planet: "Saturn", planetMeaning: "structure, discipline, and long-term accountability" };
}

// Previous/next calendar dates for a birthday page (wraps the year).
export function neighborDates(date: BirthdateSeo): { prev: BirthdateSeo; next: BirthdateSeo } {
  const all = allBirthdateSeo();
  const i = all.findIndex((d) => d.slug === date.slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  return { prev, next };
}

// Other birthdays that share this date's birth card (excluding itself).
export function sameCardDates(date: BirthdateSeo): BirthdateSeo[] {
  return allBirthdateSeo().filter((d) => d.card.slug === date.card.slug && d.slug !== date.slug);
}
