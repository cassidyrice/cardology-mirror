import {expect,test} from "bun:test";
import {renderToStaticMarkup} from "react-dom/server";
import BirthCardPage from "../app/birth-card/[slug]/page";
import {allCardSeo} from "../lib/seo-cards";
import guide from "../lib/reading-guide.json";

test("the visible FAQ and search markup have the same personal, non-predictive answers for every card", async () => {
  const suits={hearts:"Cups", clubs:"Wands", diamonds:"Pentacles", spades:"Swords"};
  for(const card of allCardSeo()){
    const item = guide[card.code as keyof typeof guide];
    const html = renderToStaticMarkup(await BirthCardPage({params:Promise.resolve({slug:card.slug})}));
    const faq = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .flatMap(m=>JSON.parse(m[1])).find(obj=>obj["@type"]==="FAQPage");
    const visible = html.split('class="cb-profile-faq"')[1].split("</div>")[0];
    expect(faq.mainEntity).toHaveLength(9);
    for (const q of faq.mainEntity) {
      expect(visible).toContain(q.name);
      expect(visible).toContain(q.acceptedAnswer.text);
    }
    expect(visible).toContain("mean spiritually?");
    expect(visible).toContain(item.prompt);
    expect(visible).toContain("reversed meaning?");
    expect(visible).toContain("same card either way up");
    expect(visible).toContain(item.clue.snag);
    expect(visible).toContain(suits[card.suit]);
    expect(visible).toContain(item.practice.work);
  }
});
