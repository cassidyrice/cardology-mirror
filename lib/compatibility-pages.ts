import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./site";
import routing from "./compat-routing.json";
import guide from "./reading-guide.json";

export type PairCard = { code: string; name: string; suit: string; slug: string };
export type CompatPage = { title: string; description: string; canonical: string; cards: PairCard[] };

export const pairCards = Object.entries(guide).map(([code, {name, suit, number}]) =>
  ({ code, name, suit, slug: routing.order[number - 1] })
).sort((a,b) => routing.order.indexOf(a.slug) - routing.order.indexOf(b.slug));
const bySlug = new Map(pairCards.map(card => [card.slug,card]));
export const cardForSlug = (slug: string) => bySlug.get(slug);

export function compatSlugs(): string[] {
  const hubs = routing.order;
  return [...hubs,...hubs.flatMap((a,i) => hubs.slice(i).map(b => a + "-and-" + b))];
}

const directory = SITE_URL + "/compatibility/";
export function compatIndexPage(): CompatPage {
  return {
    title: "Birth card compatibility by card",
    description: "Choose two birth cards. Explore a real situation together and see where the nine positions in your Life Paths overlap.",
    canonical: directory,
    cards: []
  };
}

export function compatPage(slug: string): CompatPage | null {
  const parts = slug.split("-and-");
  const a = bySlug.get(parts[0]);
  if (!a || parts.length > 2) return null;
  if (parts.length === 1) return {
    title: a.name + " compatibility",
    description: `Compare the ${a.name} with any of the 52 birth cards, including another ${a.name}. Try a conversation about a moment you both remember.`,
    canonical: directory + slug, cards: [a]
  };
  const b = bySlug.get(parts[1]);
  if (!b || routing.order.indexOf(a.slug) > routing.order.indexOf(b.slug)) return null;
  return {
    title: a === b ? `Sharing the ${a.name} birth card` : `${a.name} and ${b.name} compatibility`,
    description: `Compare the ${a.name} and ${b.name} through eight everyday situations. Take turns asking a question and explore nine Life Path positions.`,
    canonical: directory + slug, cards: [a,b]
  };
}

export function compatMetadata({title,description,canonical}: CompatPage): Metadata {
  const images = [SITE_URL + "/og/cardology-compatibility.png"];
  return {
    title, description, alternates: {canonical},
    openGraph: {siteName:SITE_NAME, title, description, url:canonical, images},
    twitter: {card:"summary_large_image", title, description, images}
  };
}
