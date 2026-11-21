import { DAILY_APP_NAME, DAILY_APP_PRICE, DAILY_APP_URL } from "@/lib/daily-app";
import { READINGS_NAV, READING_FOLLOW_UP, READING_RESPONSE_TIME, READING_SUPPORT_EMAIL } from "@/lib/readings-nav";

/** The home-page offer: Card Blueprint Daily, the only product. */
export function ManualReadingOffers() {
  return (
    <>
      <div className="offer-menu">
        <section className="offer-group" aria-label={DAILY_APP_NAME}>
          <ul className="offer-list">
            {READINGS_NAV.map((offer) => (
              <li id={offer.id} key={offer.id} className="offer-row">
                <div className="offer-line">
                  <h3 className="offer-name">{offer.title}</h3>
                  <span className="offer-price tnum">{offer.price}</span>
                </div>
                <p className="offer-who">{offer.who}</p>
                <p className="offer-desc">{offer.description}</p>
                <ul className="offer-includes">
                  {offer.includes.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p className="offer-delivery">{offer.delivery}</p>
                <div className="offer-actions">
                  <a
                    href={offer.checkoutHref}
                    data-daily-app-link
                    data-placement={`offer-row-${offer.id}`}
                    className="accent-button offer-order"
                  >
                    Open {DAILY_APP_NAME} · {DAILY_APP_PRICE}
                  </a>
                  <a href="#home-birthdate" className="editorial-link">
                    Find my card free first
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="offer-footnote">
        <p>{READING_FOLLOW_UP}</p>
        <p>
          Questions before or after subscribing? Email{" "}
          <a href={`mailto:${READING_SUPPORT_EMAIL}`}>{READING_SUPPORT_EMAIL}</a>. {READING_RESPONSE_TIME}
        </p>
      </div>
    </>
  );
}
