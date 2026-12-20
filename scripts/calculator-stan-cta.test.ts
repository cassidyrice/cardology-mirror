import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StanReadingCta } from "../components/seo/StanReadingCta";
import { READINGS_NAV } from "../lib/readings-nav";

test("default StanReadingCta links to Card Blueprint Daily with UTM tags", () => {
  const html = renderToStaticMarkup(createElement(StanReadingCta));
  expect(html).toContain("$7/month");
  expect(html).toContain("Card Blueprint Daily");
  expect(html).toContain(
    'href="https://app.cardblueprints.com/?utm_source=cardblueprints&amp;utm_medium=site&amp;utm_campaign=tool_page&amp;utm_content=result"',
  );
  expect(html).not.toContain("data-open-question-track");
  expect(html).not.toMatch(/\$26|\$39|\$99/);
  expect(html).not.toMatch(/<h[1-6]/);
  expect(html).not.toContain("stan.store");
});

test("calculator result pitch block renders personalized card copy, variants, Joker override, and UTM tags", () => {
  const htmlA = renderToStaticMarkup(
    createElement(StanReadingCta, {
      calculatorCard: { cardName: "8 of Diamonds", variant: "a" },
    }),
  );
  expect(htmlA).toContain("Your 8 of Diamonds, day by day");
  expect(htmlA).toContain("See my 8 of Diamonds in the app");
  expect(htmlA).toContain("Membership is $7/month");
  expect(htmlA).toContain("two text questions in total");
  expect(htmlA).toContain("The Analog Algorithm Video Course (6 free lessons)");
  expect(htmlA.match(/<a[^>]*data-placement="calculator-cta-primary"[^>]*>/)?.[0]).toMatch(/data-daily-app-link/);
  expect(htmlA.match(/<a[^>]*data-placement="calculator-cta-primary"[^>]*>/)?.[0]).not.toContain("data-skip-handoff");
  expect(htmlA).toContain("utm_campaign=calculator_result&amp;utm_content=headline_a");
  expect(htmlA).toContain("utm_campaign=calculator_result&amp;utm_content=course_link");
  expect(htmlA).not.toMatch(/<h[1-6]/);

  const htmlJoker = renderToStaticMarkup(
    createElement(StanReadingCta, {
      calculatorCard: { cardName: "The Joker", isJoker: true, variant: "b" },
    }),
  );
  expect(htmlJoker).toContain("/birth-card/joker");
  expect(htmlJoker).not.toContain("data-daily-app-link");
});

test("zero stan.store URLs remain anywhere in app, components, or lib", () => {
  expect(READINGS_NAV.map((r) => [r.id, r.price, r.href])).toEqual([
    ["card-blueprint-daily", "$7/month", "/#readings"],
  ]);
  const files = ["app", "components", "lib"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(?:ts|tsx|mjs)$/.test(f) && !f.includes(".test."))
      .map((f) => `${dir}/${f}`),
  );
  const links = files.flatMap((f) => readFileSync(f, "utf8").match(/https:\/\/stan\.store\/[^"'`\s]*/g) ?? []);
  expect(links).toEqual([]);
});
