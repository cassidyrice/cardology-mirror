import { DAILY_APP_NAME, dailyAppUtmUrl } from "@/lib/daily-app";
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

/** Real app preview media slot: screenshot placeholder (/images/app-dashboard.png) with room for an optional short looping video. */
function AppPreviewMedia() {
  return (
    <figure className="bp-app-media">
      <figcaption className="bp-label">Inside {DAILY_APP_NAME}</figcaption>
      <div className="bp-app-media-frame">
        <img
          src="/images/app-dashboard.png"
          alt="Card Blueprint Daily app dashboard showing your birth card, active 52-day period, and daily AI companion"
          className="bp-app-screenshot"
          loading="lazy"
        />
        {/* Optional short looping video slot: replace/enable once a short loop MP4 is added at /videos/app-dashboard-loop.mp4
        <video
          className="bp-app-loop-video"
          autoPlay
          loop
          muted
          playsInline
          poster="/images/app-dashboard.png"
          aria-label="Short walkthrough of Card Blueprint Daily"
        >
          <source src="/videos/app-dashboard-loop.mp4" type="video/mp4" />
        </video>
        */}
      </div>
      <div className="bp-app-video-slot" data-optional-video-slot="true" hidden />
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
