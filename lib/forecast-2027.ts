import { cardology } from "./engine-core/engine.js";
import {
  allCardSeo,
  birthDatesForCard,
  cardBySlug,
  getCardSeo,
  type BirthdateSeo,
  type CardSeo,
} from "./seo-cards";

export const FORECAST_2027_UPDATED = "2026-12-16";

export interface ForecastPlanetCard {
  planet: string;
  theme: string;
  card: CardSeo;
}

export interface Forecast2027CycleWindow {
  planet: string;
  startLabel: string;
  endLabel: string;
  days: number;
}

export interface Forecast2027CardData {
  card: CardSeo;
  birthdates: BirthdateSeo[];
  lifePathPlanets: ForecastPlanetCard[];
  sampleBirthday: BirthdateSeo;
  sample2027Windows: Forecast2027CycleWindow[];
  challengingKarma: CardSeo | null;
  supportingKarma: CardSeo | null;
  title: string;
  description: string;
  quickAnswer: string;
  faqs: { q: string; a: string }[];
}

const PLANET_META: { name: string; theme: string }[] = [
  { name: "Mercury", theme: "Decisions, plans, messages, and mental focus" },
  { name: "Venus", theme: "Love, family, comfort, and what you attract" },
  { name: "Mars", theme: "Action, ambition, friction, and physical drive" },
  { name: "Jupiter", theme: "Expansion, money, opportunity, and risk" },
  { name: "Saturn", theme: "Discipline, structure, health, and overdue bills" },
  { name: "Uranus", theme: "Sudden shifts, freedom, work pivots, and breakthroughs" },
  { name: "Neptune", theme: "Long-range vision, endings, travel, and intuition" },
];

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function addUtcDays(year: number, month: number, day: number, offset: number): Date {
  return new Date(Date.UTC(year, month - 1, day + offset));
}

function formatUtcDate(d: Date): string {
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/**
 * Computes the exact 7x52-day planetary chapters starting on a given 2027 birthday
 * (6 periods of 52 days + final Neptune period of 53 days = 365 days in non-leap 2027).
 */
export function build2027CycleWindows(month: number, day: number): Forecast2027CycleWindow[] {
  const safeDay = month === 2 && day === 29 ? 28 : day;
  return PLANET_META.map((p, idx) => {
    const startOffset = idx * 52;
    const days = idx === 6 ? 53 : 52;
    const start = addUtcDays(2027, month, safeDay, startOffset);
    const end = addUtcDays(2027, month, safeDay, startOffset + days - 1);
    return {
      planet: p.name,
      startLabel: formatUtcDate(start),
      endLabel: formatUtcDate(end),
      days,
    };
  });
}

function trimMeta(text: string, max = 158): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export function forecast2027ForSlug(slug: string): Forecast2027CardData | null {
  const card = cardBySlug(slug);
  if (!card) return null;

  const spread1 = cardology.getSpread(1);
  const extracted = (cardology.extractCards(card.code, spread1, 7) || []) as string[];
  const lifePathPlanets: ForecastPlanetCard[] = PLANET_META.map((meta, idx) => {
    const code = extracted[idx] ?? card.code;
    const resolved = getCardSeo(code) ?? card;
    return { planet: meta.name, theme: meta.theme, card: resolved };
  });

  const birthdates = birthDatesForCard(card);
  const sampleBirthday = birthdates[0] ?? {
    slug: "january-1",
    label: "January 1",
    month: 1,
    day: 1,
    cardCode: card.code,
  };
  const sample2027Windows = build2027CycleWindows(sampleBirthday.month, sampleBirthday.day);

  const challengingKarma = card.karma?.environment ? getCardSeo(card.karma.environment) : null;
  const supportingKarma = card.karma?.displacement ? getCardSeo(card.karma.displacement) : null;

  const mercuryCard = lifePathPlanets[0]?.card;
  const jupiterCard = lifePathPlanets[3]?.card;
  const saturnCard = lifePathPlanets[4]?.card;

  const title = `${card.label} 2027 Forecast: 52-Day Cycles & Cardology Timing`;
  const description = trimMeta(
    `${card.label} 2027 Cardology forecast: exact 52-day planetary chapters, ${card.suitDomain.toLowerCase()} timing, shadow traps, and free 2027 yearly spread calculator.`,
  );

  const quickAnswer = `In 2027, every ${card.label} runs seven 52-day planetary chapters starting on their 2027 birthday (from Mercury through Neptune). Your fixed 7-card blueprint opens with ${mercuryCard.label} in Mercury, expands through ${jupiterCard.label} in Jupiter, and gets tested by ${saturnCard.label} in Saturn — while your exact 2027 yearly spread shifts based on the age you turn in 2027.`;

  const faqs = [
    {
      q: `How does the ${card.label} 2027 forecast work in Cardology?`,
      a: `Cardology divides your 2027 solar year into seven 52-day chapters starting on your birthday: Mercury, Venus, Mars, Jupiter, Saturn, Uranus, and Neptune. Your fixed Life Spread shows the baseline pattern for every ${card.label}, and your exact age in 2027 selects your personal yearly spread from the 90-spread cycle.`,
    },
    {
      q: `Why do two ${card.label} people get different 2027 yearly cards?`,
      a: `Month and day lock in your Birth Card (${card.label}), but your birth year determines your age on your 2027 birthday. Each age activates a different yearly spread (Long Range, Pluto, Result, and seven 52-day period cards), which is why entering your full birthday gives your exact 2027 dates.`,
    },
    {
      q: `What is the biggest shadow trap for the ${card.label} in 2027?`,
      a: card.shadow
        ? `${card.shadow} Watching for that pattern during your 52-day Mars and Saturn chapters keeps 2027 from repeating old friction.`
        : `Overplaying ${card.over.toLowerCase()} or underplaying ${card.under.toLowerCase()} during high-pressure 52-day Mars and Saturn windows.`,
    },
  ];

  return {
    card,
    birthdates,
    lifePathPlanets,
    sampleBirthday,
    sample2027Windows,
    challengingKarma,
    supportingKarma,
    title,
    description,
    quickAnswer,
    faqs,
  };
}

export function allForecast2027Slugs(): string[] {
  return allCardSeo().map((c) => c.slug);
}
