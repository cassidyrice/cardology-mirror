import {expect,test} from "bun:test";
import {renderToStaticMarkup} from "react-dom/server";
import BirthCardPage from "../app/birth-card/[slug]/page";
import {allCardSeo,birthDatesForCard} from "../lib/seo-cards";
import guide from "../lib/reading-guide.json";

test("each card has its own practical questions, calendar and three same-rank comparisons", async () => {
  const work=new Set<string>(), love=new Set<string>(), dates=new Set<string>();
  for(const card of allCardSeo()) {
    const item=guide[card.code as keyof typeof guide];
    const html=renderToStaticMarkup(await BirthCardPage({params:Promise.resolve({slug:card.slug})}));
    const section=html.split('<section id="practice"')[1].split("</section>")[0];
    for(const line of [item.practice.relationship,item.practice.work,...item.practice.reflection]) {
      expect(section).toContain(line);
    }
    expect(html).toContain(item.clue.help);
    expect(html).toContain(item.clue.snag);
    expect(html).toContain(item.secondLook);
    const rankLinks=html.split('id="same-rank"')[1].split("</section>")[0];
    expect(rankLinks.match(/<a href=/g)).toHaveLength(3);
    for(const other of allCardSeo().filter(c=>c.rank===card.rank && c.code!==card.code))
      expect(rankLinks).toContain(`href="/birth-card/${other.slug}"`);
    for (const date of birthDatesForCard(card)) {
      dates.add(date.slug);
      expect(html).toContain(`href="/born-on/${date.slug}"`);
    }
    work.add(item.practice.work);
    love.add(item.practice.relationship);
  }
  expect([work.size,love.size,dates.size]).toEqual([52,52,365]);
});
