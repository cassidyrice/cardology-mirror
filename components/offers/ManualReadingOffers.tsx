import { DAILY_APP_NAME, DAILY_APP_URL } from "@/lib/daily-app";
import {
  DAILY_APP_FREE_LINE,
  READINGS_NAV,
  READING_FOLLOW_UP,
  READING_REPLY_TIME,
  READING_SUPPORT_EMAIL,
} from "@/lib/readings-nav";

const USES: Array<{ name: string; line: string }> = [
  { name: "Plan your week", line: "Know what today\u2019s card and your period are pushing you toward." },
  { name: "Before a big talk", line: "Ask how to handle a boss, a partner or a hard call." },
  { name: "Your people", line: "Add their birthdays and see the days your cards collide." },
];

/** A drawn phone with one sample exchange, so visitors can picture the app. Sample wording, labelled as such. */
function PhoneExample() {
  return (
    <figure className="bp-phone">
      <figcaption className="bp-label">Example conversation</figcaption>
      <div className="bp-phone-frame">
        <div className="bp-phone-top" aria-hidden="true">
          <span>{DAILY_APP_NAME}</span>
          <span className="bp-mono">Mars period</span>
        </div>
        <div className="bp-phone-log">
          <p className="bp-bubble bp-bubble--me">
            My coworker keeps taking credit for my work. Do I bring it up this week?
          </p>
          <p className="bp-bubble">
            You&rsquo;re in your Mars period, the stretch for drive, effort and conflict, so this feels louder
            than it is. Bring it up. Use facts and one example, not a list. Say it in person, not by email.
          </p>
        </div>
        <div className="bp-phone-input" aria-hidden="true">Ask anything&hellip;</div>
      </div>
    </figure>
  );
}

/** The home-page offer: Card Blueprint Daily, the only product. */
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
                    href={DAILY_APP_URL}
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
              <PhoneExample />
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
