import { expect, test } from "bun:test";
import {renderToStaticMarkup} from "react-dom/server";
import BirthCardPage from "../app/birth-card/[slug]/page";
import guide from "../lib/reading-guide.json";

import NOTES from "../lib/card-reading-notes.json";
import { readingNotesFor } from "../lib/card-reading-notes";
import { allCardSlugs } from "../lib/seo-cards";

const BANNED = ["fate", "meant to", "the universe", "predicts", "foretells"] as const;

const table = NOTES as Record<
  string,
  { reading: string; love: string; work: string; timing: string }
>;

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

test("every one of the 52 SEO card slugs has all four reading-note fields", () => {
  const slugs = allCardSlugs();
  expect(slugs).toHaveLength(52);
  expect(Object.keys(table).sort()).toEqual([...slugs].sort());

  for (const slug of slugs) {
    const notes = readingNotesFor(slug);
    expect(notes).not.toBeNull();
    expect(notes!.reading.trim().length).toBeGreaterThan(0);
    expect(notes!.love.trim().length).toBeGreaterThan(0);
    expect(notes!.work.trim().length).toBeGreaterThan(0);
    expect(notes!.timing.trim().length).toBeGreaterThan(0);
  }

  expect(readingNotesFor("joker")).toBeNull();
});

test("reading notes contain none of the banned words", () => {
  for (const [slug, notes] of Object.entries(table)) {
    for (const [field, text] of Object.entries(notes)) {
      const lower = text.toLowerCase();
      for (const banned of BANNED) {
        expect(lower.includes(banned), `${slug}.${field} contains "${banned}"`).toBe(false);
      }
    }
  }
});

test("no sentence appears in more than one card", () => {
  const owners = new Map<string, string>();
  for (const [slug, notes] of Object.entries(table)) {
    for (const [field, text] of Object.entries(notes)) {
      for (const sentence of sentences(text)) {
        const prior = owners.get(sentence);
        expect(
          prior,
          `duplicate sentence in ${slug}.${field} (also ${prior}): ${sentence}`,
        ).toBeUndefined();
        owners.set(sentence, `${slug}.${field}`);
      }
    }
  }
});

test("Five of Diamonds offers a relationship question while retaining the authored source notes", async () => {
  const notes = readingNotesFor("5-of-diamonds")!;
  expect(notes.love.length).toBeGreaterThan(0);
  const page = renderToStaticMarkup(await BirthCardPage({params:Promise.resolve({slug:"5-of-diamonds"})}));
  expect(page).toContain("With someone close");
  expect(page).toContain(guide["5♦"].practice.relationship);
  expect(page).not.toContain(notes.love);
});
