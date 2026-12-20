import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  LIFE_PATH_ROLES,
  buildLifePathProfile,
  compareLifePathProfiles,
} from "../lib/life-path";

const root = join(import.meta.dir, "..");
const source = readFileSync(
  join(root, "components", "seo", "CompatibilityCalculator.tsx"),
  "utf8",
);

test("Life Path board has 14 seats from the engine, not a hardcoded 13", () => {
  expect(LIFE_PATH_ROLES).toHaveLength(14);
  expect(source).toContain("p.allCards.slice(0,9)");
  expect(source).toContain("pair.first.allCards.slice(9)");
  expect(source).not.toMatch(/13-seat|13 seats/);
});

test("hit seat on A's board matches compareLifePathProfiles.aSeesB", () => {
  const a = buildLifePathProfile("1991-02-17", "First person");
  const b = buildLifePathProfile("1990-08-15", "Second person");
  expect(a).toBeTruthy();
  expect(b).toBeTruthy();
  if (!a || !b) return;
  const comparison = compareLifePathProfiles(a, b);
  const hit = a.allCards.find((seat) => seat.card === b.birthCard) ?? null;
  expect(hit?.position).toBe(comparison.aSeesB?.position);
  expect(a.allCards).toHaveLength(14);
});

test("a change of pair resets the conversation without sending birthdays to checkout", () => {
  expect(source).toContain("key={pair.cards.map");
  expect(source).toContain("PairConversation paths={pair.paths}");
  expect(source).not.toMatch(/DeepDiveCta|personalCheckoutHref|birthdateA=|Get My Blueprint/);
});

test("share uses just the first nine seats, and only card codes", () => {
  expect(source).toContain("firstLifePathSeatCodes={pair.paths[0]}");
  expect(source).toContain("firstBirthCard={pair.first.birthCard}");
  expect(source).toContain("secondBirthCard={pair.second.birthCard}");
});
