import { expect, test } from "bun:test";
import { generateMetadata } from "../app/birth-card/[slug]/page";
import { allCardSeo, cardMeta } from "../lib/seo-cards";
import guide from "../lib/reading-guide.json";

test("all 52 profile previews agree with the visible meaning, including search and social cards", async () => {
  const cards = allCardSeo();
  expect(cards).toHaveLength(52);
  for (const card of cards) {
    const {title, description} = cardMeta(card);
    const live = await generateMetadata({ params:Promise.resolve({slug:card.slug}) });
    const item = guide[card.code as keyof typeof guide];
    expect(live.title).toBe(`${item.name} meaning | Birth dates, love and work`);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description).toBe(item.meaning);
    expect(title+description).not.toMatch(/\$(9|13|19|20)\b|Deep Dive|Personal Card Blueprint|shadow you avoid/);
    expect(live.alternates?.canonical).toBe(`\/birth-card/${card.slug}`);
    for (const preview of [live,live.twitter,live.openGraph]) {
      expect(preview?.title).toBe(title);
      expect(preview?.description).toBe(description);
    }
  }
});
