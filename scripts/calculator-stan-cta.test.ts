import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StanReadingCta } from "../components/seo/StanReadingCta";
import { READINGS_NAV } from "../lib/readings-nav";

test("calculator result CTA links to Card Blueprint Daily, the $20/month app", () => {
  const html = renderToStaticMarkup(createElement(StanReadingCta));
  expect(html).toContain("$20/month");
  expect(html).toContain("Card Blueprint Daily");
  expect(html).toContain('href="https://app.cardblueprints.com"');
  expect(html).not.toContain("data-open-question-track");
  expect(html).not.toMatch(/\$26|\$39|\$99/);
  expect(html).not.toMatch(/<h[1-6]/);
  expect(html).not.toContain("stan.store");
});

test("zero stan.store URLs remain anywhere in app, components, or lib", () => {
  expect(READINGS_NAV.map((r) => [r.id, r.price, r.href])).toEqual([
    ["card-blueprint-daily", "$20/month", "/#readings"],
  ]);
  const files = ["app", "components", "lib"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(?:ts|tsx|mjs)$/.test(f) && !f.includes(".test."))
      .map((f) => `${dir}/${f}`),
  );
  const links = files.flatMap((f) => readFileSync(f, "utf8").match(/https:\/\/stan\.store\/[^"'`\s]*/g) ?? []);
  expect(links).toEqual([]);
});
