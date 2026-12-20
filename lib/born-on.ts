import type { Metadata } from "next";
import { buildRulingCardReference, type RulingCardReferenceRow } from "./ruling-card-reference";
import { birthdayMeta } from "./seo-cards";
import { SITE_NAME, SITE_URL } from "./site";

export const BORN_ON_INDEX_PATH = "/born-on/";

// Keep the 366 public calendar URLs. The old Worker HTML snapshot embeds
// expired offers and interpretations. Use the calculator's live table instead.
const dates = buildRulingCardReference();
const bySlug = new Map(dates.map(date => [date.id, date]));

export type BornOnPage = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  date: RulingCardReferenceRow | null;
};

export function bornOnSlugs(): string[] {
  return [...bySlug.keys()];
}

export function birthdayCalendar() {
  return dates;
}

export function bornOnPage(slug: string): BornOnPage | null {
  const canonical = SITE_URL + BORN_ON_INDEX_PATH + slug;
  if (!slug) return {
    date: null, canonical,
    title: "Birthday chart for all 366 dates | Card Blueprints",
    description: "Choose a month and day to find the birth card, see its pip pattern and explore the ruling cards for that date. Includes February 29 and December 31.",
    image: SITE_URL + "/og/cardology-birthday-chart.png",
  };
  const date = bySlug.get(slug);
  if (!date) return null;
  const { birthCard, dateLabel } = date;
  const image = birthCard.code === "Joker" ? "/og/joker.png" : `/og${birthCard.href}.png`;
  return {
    date, canonical, image: SITE_URL + image,
    ...birthdayMeta(dateLabel, birthCard.code),
  };
}

// The compatibility directory also uses this metadata shape, without a birthday.
export function bornOnMetadata(page: Pick<BornOnPage,"title" | "description" | "canonical"> & Partial<BornOnPage>): Metadata {
  const { title, description, canonical, image = SITE_URL + "/og/default.png" } = page;
  return {
    title: { absolute: title }, description, alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title, description, siteName: SITE_NAME, url: canonical,
      type: page.date === null ? "website" : "article", images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
