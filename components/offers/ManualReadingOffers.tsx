import { CardClue } from "@/components/bp/CardClue";
import { DAILY_APP_NAME, dailyAppUtmUrl } from "@/lib/daily-app";
import {
  DAILY_APP_FREE_LINE,
  READINGS_NAV,
  READING_FOLLOW_UP,
  READING_REPLY_TIME,
  READING_SUPPORT_EMAIL,
} from "@/lib/readings-nav";

const USES: Array<{ name: string; line: string }> = [
  { name: "Today", line: "Try a question from your current period." },
  { name: "Blueprint", line: "Try your birth card clue free. Members can explore work, money and relationships in My Life Book." },
  { name: "Year", line: "Members can follow seven periods and keep notes with each card." },
  { name: "People", line: "Compare birthdays and ask which examples fit." },
  { name: "Math", line: "See how the same number changes across four suits." },
];

function AppPreviewMedia() {
  return <div className="cb-offer-example">
    <CardClue code="5♦" label="Example · May 14" />
  </div>;
}

export function ManualReadingOffers() {
  return (
    <>
      <div className="offer-menu bp-app">
        <section className="offer-group" aria-label={DAILY_APP_NAME}>
          {READINGS_NAV.map((offer) => (
            <div id={offer.id} key={offer.id} className="offer-row bp-app-row">
              <div className="bp-app-copy">
                <div className="offer-line">
                  <h3 className="offer-name bp-app-name">{offer.title}</h3>
                  <span className="offer-price tnum">{offer.price}</span>
                </div>
                <p className="offer-who">{offer.who}</p>
                <ul className="bp-app-uses">
                  {USES.map((use) => (
                    <li key={use.name}>
                      <strong>{use.name}.</strong> {use.line}
                    </li>
                  ))}
                </ul>
                <div className="offer-actions">
                  <a
                    href={dailyAppUtmUrl("home", "offer_row")}
                    data-daily-app-link
                    data-placement={`offer-row-${offer.id}`}
                    className="accent-button offer-order"
                  >
                    Start with your birthday
                  </a>
                  <a href="#home-birthdate" className="editorial-link">
                    Find my card free first
                  </a>
                </div>
                <p className="offer-delivery">{DAILY_APP_FREE_LINE}</p>
              </div>
              <AppPreviewMedia />
            </div>
          ))}
        </section>
      </div>

      <div className="offer-footnote">
        <p>{READING_FOLLOW_UP}</p>
        <p>
          Questions before or after subscribing? Email{" "}
          <a href={`mailto:${READING_SUPPORT_EMAIL}`}>{READING_SUPPORT_EMAIL}</a>. {READING_REPLY_TIME}
        </p>
      </div>
    </>
  );
}
