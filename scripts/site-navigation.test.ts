import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteHeader, WEBSITE_NAV } from "../components/seo/SiteHeader";
import { SiteFooter } from "../components/seo/SiteFooter";
import { ManualReadingOffers } from "../components/offers/ManualReadingOffers";
import { DAILY_APP_URL } from "../lib/daily-app";
import { READINGS_NAV, READING_FOLLOW_UP, READING_SUPPORT_EMAIL } from "../lib/readings-nav";

function checkAppLink(markup: string, campaign: string, content: string) {
  const links = Array.from(markup.matchAll(/href="([^"]+)"/g), ([, value]) => value.replaceAll("&amp;", "&"));
  const expected = new URL("/", DAILY_APP_URL);
  expected.search = new URLSearchParams({
    utm_source: "cardblueprints", utm_medium: "site", utm_campaign: campaign, utm_content: content,
  }).toString();
  expect(links.filter(link => link === expected.href)).toHaveLength(1);
}

const render = (component: Parameters<typeof createElement>[0]) => renderToStaticMarkup(createElement(component));
test("desktop and mobile navigation expose real links to the library dropdown, tools and approved readings", () => {
  const html = render(SiteHeader);
  expect(html).toContain('aria-label="Primary"');
  expect(html).toContain('aria-label="Mobile primary"');
  expect(html).toContain("The Library");
  expect(html).toContain("52 cards · 366 dates · 1,378 pairs");
  for (const link of WEBSITE_NAV) expect(html.split(`href="${link.href}"`).length - 1).toBeGreaterThanOrEqual(2);
  for (const offer of READINGS_NAV) {
    expect(html.split(`href="${offer.href}"`).length - 1).toBe(1);
    expect(html).toContain(offer.price);
  }
  // "Try the app" goes straight to the app on desktop and on phones.
  checkAppLink(html, "nav", "header_desktop");
  checkAppLink(html, "nav", "header_mobile");
  expect(html).toContain("Try the app");
  expect(html).not.toContain('/checkout/');
  expect(html).not.toContain('stan.store');
  expect(html).not.toMatch(/Personal Card Blueprint|One Question Reading/);
  expect(html.split('href="/my-purchases"').length - 1).toBe(2);
  expect(html).toContain('href="#main-content"');
});
test("footer preserves library disclosure, support, policy and purchase-access destinations", () => {
  const html = render(SiteFooter);
  for (const path of ['/birth-card-calculator','/what-is-cardology','/birth-card','/born-on/','/compatibility/','/faq','/contact','/my-purchases','/privacy-policy','/terms-of-service','/refund-policy']) expect(html).toContain(`href="${path}"`);
  for (const offer of READINGS_NAV) expect(html).toContain(`href="${offer.href}"`);
});
test("one offer on the home page: Card Blueprint Daily ($7/month), linking out to the app", () => {
  expect(READINGS_NAV.map(x => [x.id, x.price])).toEqual([["card-blueprint-daily", "$7/month"]]);
  const html = render(ManualReadingOffers);
  expect(html).toContain('id="card-blueprint-daily"');
  expect(DAILY_APP_URL).toBe("https://app.cardblueprints.com");
  checkAppLink(html, "home", "offer_row");
  expect(html).toContain("up to 40 text questions and 5 live voice sessions per day");
  expect(html).toContain("two text questions total");
  expect(html).not.toMatch(/data-open-question-track|\$99|Suggested Questions/);
  expect(html).not.toContain("/downloads/card-blueprint-suggested-questions.pdf");
  expect(html).toContain(READING_FOLLOW_UP);
  expect(html).toContain(`mailto:${READING_SUPPORT_EMAIL}`);
  expect(html).not.toContain("stan.store");
  expect(html).not.toMatch(/\$26|\$39|\$49|\$59|availability/);
});
