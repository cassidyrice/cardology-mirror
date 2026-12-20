import "@/app/born-on/born-on.css";
import { CardClue } from "@/components/bp/CardClue";
import { CardSpecimen } from "@/components/bp/CardSpecimen";
import { SeoShell } from "@/components/seo/SeoShell";
import { birthdayCalendar, BORN_ON_INDEX_PATH, type BornOnPage } from "@/lib/born-on";
import { RULING_CARD_MONTHS, type RulingCardReferenceRow } from "@/lib/ruling-card-reference";
import guide from "@/lib/reading-guide.json";
import { serializeJsonLdForHtml } from "@/lib/structured-data";

const dates = birthdayCalendar();
const record = (code: string) => guide[code as keyof typeof guide];
const url = (date: RulingCardReferenceRow) => BORN_ON_INDEX_PATH + date.id;

function BirthdayDirectory() {
  return (
    <>
      <h1>Find a birthday</h1>
      <p className="bo-lead">Pick a month, then a day. The year only matters when you want to see how the cards change over time.</p>
      <nav aria-label="Birthday chart" className="bo-months">
        {RULING_CARD_MONTHS.map((month, index) => (
          <details key={month} id={month.toLowerCase()}>
            <summary>{month}</summary>
            <div className="bo-grid">
              {dates.filter(date => date.month === index + 1).map(date => {
                const { code } = date.birthCard;
                return (
                  <a key={date.id} href={url(date)} aria-label={`${date.dateLabel}, ${record(code)?.name ?? "The Joker"}`}>
                    <span>{date.day}</span>
                    <strong className={/[♥♦]/.test(code) ? "bo-red" : undefined}>{code}</strong>
                  </a>
                );
              })}
            </div>
          </details>
        ))}
      </nav>
      <p>Have a card in mind? <a href="/birth-card">Browse the deck</a></p>
    </>
  );
}

function RulingClues({date}: {date: RulingCardReferenceRow}) {
  const multiple = date.rulingCards.length > 1;
  return (
    <section className="bo-rulers" aria-labelledby="bo-ruling">
      <h2 id="bo-ruling">{multiple ? "Ruling cards" : "Ruling card"} for {date.dateLabel}</h2>
      <p>{multiple ? "This birthday has several ruling cards. Pick one and see if its clue changes your first impression." : "A ruling card gives you a second clue to try. Does it change your first impression?"}</p>
      {date.rulingCards.map(({code, href}) => {
        const card = record(code);
        const repeat = date.birthCard.code === code;
        return (
          <section className="bo-ruler" data-ruler={code} key={code}>
            <div className="bo-card">
              <CardSpecimen code={code} size="sm" />
              <div>
                <h3><a href={href}>{card.name}</a></h3>
                <p>{card.theme}</p>
                <p>{card.domain}</p>
              </div>
            </div>
            {repeat && <p>This date has the same card in both positions. Try it in two different situations and see what changes.</p>}
            <p>{card.secondLook}</p>
          </section>
        );
      })}
    </section>
  );
}

function BirthdayReading({date}: {date: RulingCardReferenceRow}) {
  const { birthCard, dateLabel, month, day } = date;
  const item = record(birthCard.code);
  const index = dates.indexOf(date);
  const prev = dates[(index + dates.length - 1) % dates.length];
  const next = dates[(index + 1) % dates.length];
  return (
    <>
      <h1><span className="bo-whole">{dateLabel}</span> <span className="bo-whole">birth card</span></h1>
      <div className="bo-layout">
        <div>
          {item ? (
            <CardClue key={date.id} code={birthCard.code} label={`Solar value ${item.number} · Rank ${item.rank}`} />
          ) : (
            <section className="bo-joker">
              <div className="bo-card">
                <CardSpecimen code="Joker" size="sm" />
                <div><h2>The Joker</h2><p>Solar value 0</p></div>
              </div>
              <p>December 31 sits outside the 52-card sequence. There’s no ruling card or annual spread for this birthday.</p>
              <h3>Try a question of your own</h3>
              <p>Think of a family tradition you skipped once. What did you miss, and what were you relieved to leave out?</p>
            </section>
          )}
          <a className="bo-profile" href={birthCard.href}>Read about the {item?.name ?? "Joker"} <span aria-hidden="true">→</span></a>
          <details className="bo-math">
            <summary>How does {dateLabel} give {item?.number ?? 0}?</summary>
            <p>Double the month number, add the day and subtract that sum from 55.</p>
            <p className="bo-equation">55 − (2 × {month} + {day}) = {item?.number ?? 0}</p>
            <p>Hearts run from 1 to 13, Clubs from 14 to 26, Diamonds from 27 to 39 and Spades from 40 to 52. Each suit starts with the Ace and ends with the King. The Joker is 0.</p>
          </details>
        </div>
        <div>
          {item && <RulingClues date={date} />}
          <section className="bo-more">
            {item ? (
              <>
                <h2>What changes with the year?</h2>
                <p>The birth card stays the same. Use your full birthday to find the current period and when the next one begins. Check the date if you’re looking up someone else.</p>
                <a href="/your-year">Explore the year</a>
              </>
            ) : <a href="/birth-card">Browse all 52 cards</a>}
          </section>
        </div>
      </div>
      <nav className="bo-neighbors" aria-label="Other birthdays">
        <a href={url(prev)} rel="prev"><span aria-hidden="true">← </span>{prev.dateLabel}</a>
        <a href={BORN_ON_INDEX_PATH}>All birthdays</a>
        <a href={url(next)} rel="next">{next.dateLabel}<span aria-hidden="true"> →</span></a>
      </nav>
    </>
  );
}

export function BornOnPageView({ page }: { page: BornOnPage }) {
  const { date, title, description, canonical, image } = page;
  const structured = {
    "@context": "https://schema.org",
    "@type": date ? "Article" : "CollectionPage",
    name: title, headline: title, description, image, url: canonical,
    ...(date ? {about: record(date.birthCard.code)?.name ?? "The Joker"} : {}),
  };
  return (
    <SeoShell pageGroup="birthday_page" hideTopAppBanner={!date || date.birthCard.code === "Joker"} showRelatedOffer={false}
      crumb={[
        {label: "Home", href: "/"},
        {label: "Birthdays", href: BORN_ON_INDEX_PATH},
        ...(date ? [{label: date.dateLabel, href: url(date)}] : []),
      ]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: serializeJsonLdForHtml(structured)}} />
      <div className="bo" data-born-on={date?.id ?? "index"}>
        {date ? <BirthdayReading date={date} /> : <BirthdayDirectory />}
      </div>
    </SeoShell>
  );
}
