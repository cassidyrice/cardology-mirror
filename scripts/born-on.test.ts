import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { BornOnPageView } from "../components/seo/BornOnPageView";
import { bornOnMetadata, bornOnPage, bornOnSlugs } from "../lib/born-on";
import { allBirthdateSeo } from "../lib/seo-cards";
import { legacyBirthdayPath } from "../lib/worker-seo-routes";
import { middleware } from "../middleware";
import guide from "../lib/reading-guide.json";

const ROOT = "https://cardblueprints.com/born-on/";
const MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SLUGS = MONTHS.flatMap((m,i) => Array.from({length:DAYS[i]}, (_,d) => `${m}-${d+1}`));

test("all 366 public URLs, leap day, and canonical legacy redirects", () => {
  expect(bornOnSlugs()).toEqual(SLUGS);
  const index = bornOnPage("")!;
  expect(index.canonical).toBe(ROOT);
  const html = renderToStaticMarkup(createElement(BornOnPageView, {page:index}));
  const nav = html.split('aria-label="Birthday chart"')[1].split("</nav>")[0];
  expect(nav.match(/href="\/born-on\//g)).toHaveLength(366);
  for (const slug of SLUGS) {
    expect(nav).toContain(`href="/born-on/${slug}"`);
    expect(legacyBirthdayPath(`\/birth-card/${slug}`)).toBe(`\/born-on/${slug}`);
  }
  for (const slug of ["__proto__", "february-30", "april-31", "march-0", "march-32", "jun-12"]) {
    expect(bornOnPage(slug)).toBeNull();
    expect(legacyBirthdayPath("/birth-card/"+slug)).toBeNull();
  }
  const res = middleware(new NextRequest("https://cardblueprints.com/birth-card/february-29?email=secret")) as Response;
  expect(res.status).toBe(301);
  expect(res.headers.get("location")).toBe(ROOT+"february-29");
});

test("every birthday shares the public profile, pips, ruling set and metadata without old offers", () => {
  const expectedDays = new Map(allBirthdateSeo().map(day => [day.slug, day]));
  let multiple=0, triple=0, repeats=0;
  for (const slug of ["", ...SLUGS]) {
    const page = bornOnPage(slug)!;
    const meta = bornOnMetadata(page);
    expect(page.canonical).toBe(ROOT+slug);
    expect(meta.alternates?.canonical).toBe(page.canonical);
    expect(meta.openGraph?.description).toBe(page.description);
    expect(meta.twitter?.title).toBe(page.title);
    expect(existsSync("public"+new URL(page.image).pathname)).toBe(true);
    const html = renderToStaticMarkup(createElement(BornOnPageView,{page}));
    expect(html).toContain('data-try-app');
    expect(html).toContain('href="/#readings"');
    expect(html).toContain('type="application/ld+json"');
    expect(html).not.toMatch(/\$20(?:\/mo| per month| a month)|\$(24|26|39|97|99|137|179)\b|Card Blueprint Reading|data-open-question-track|stan\.store|free-course|Family Snapshot|Collector Pack|you \+ 3 family|inbox within 7 days/);
    if (!slug) continue;
    const body = html.split('data-born-on="')[1].split("</article>")[0];
    if (slug === "december-31") {
      expect(body).toContain("Solar value 0");
      expect(body).toContain('href="/birth-card/joker"');
      expect(body).not.toMatch(/data-ruler=|href="\/your-year"|data-period-card/);
      expect(html).not.toContain('class="cb-app-invite"');
      continue;
    }
    const expected = expectedDays.get(slug)!;
    const item = guide[expected.card.code as keyof typeof guide];
    expect(page.title).toContain(item.name);
    expect(body).toContain(`data-card="${expected.card.code}"`);
    expect(body).toContain(`Solar value ${55-2*expected.month-expected.day} · Rank ${item.rank}`);
    expect(body).toContain(`href="/birth-card/${expected.card.slug}"`);
    expect(body).toContain("Neither fits");
    expect(body).toContain('href="/your-year"');
    expect(html).toContain("$7/month");
    const rulers = [...body.matchAll(/data-ruler="([^"]+)"/g)].map(m=>m[1]);
    expect(rulers).toEqual(expected.rulingCards.map(c=>c.code));
    for (const c of expected.rulingCards) expect(body).toContain(`href="/birth-card/${c.slug}"`);
    if (rulers.length>1) multiple++;
    if (rulers.length===3) triple++;
    if (rulers.includes(expected.card.code)) {
      repeats++;
      expect(body).toContain("the same card in both positions");
    }
  }
  expect([multiple,triple,repeats]).toEqual([47,2,23]);
}, 30000);
