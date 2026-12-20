// Canonical paid offer (Cass, 2026-11): Card Blueprint Daily, the subscription app.
// It is the only product for sale. The $99 Card Blueprint Reading is retired from
// every public page; fulfillment for past buyers stays intact (reading pass, webhook,
// /checkout/success, /my-purchases).
import {
  DAILY_APP_DAILY_QUESTIONS,
  DAILY_APP_HREF,
  DAILY_APP_NAME,
  DAILY_APP_PRICE,
  DAILY_APP_URL,
} from "./daily-app";

export const CARD_BLUEPRINT_READING_HREF = DAILY_APP_HREF;
// Aliases kept so any caller importing these constants lands on the app section.
export const TIMING_MAP_HREF = CARD_BLUEPRINT_READING_HREF;
export const CHEMISTRY_CHECK_HREF = CARD_BLUEPRINT_READING_HREF;

export const READING_FOLLOW_UP =
  "Card Blueprint Daily answers from your exact Cardology spread, computed for the day you ask.";
export const READING_SUPPORT_EMAIL = "52xseven@mail.grokbot.com";
export const READING_REPLY_TIME = "Email replies usually arrive within 48 hours.";
/** Full line for the FAQ and contact pages; the home page shows only READING_REPLY_TIME. */
export const READING_RESPONSE_TIME = `${READING_REPLY_TIME} Past reading orders are still answered.`;
/** What the app gives free, and what costs money. Matches the app's own paywall. */
export const DAILY_APP_FREE_LINE = `Free accounts include your cards, birthday comparisons and two text questions total. Membership is ${DAILY_APP_PRICE} for My Life Book, the full Year, compatibility readings, journaling and up to ${DAILY_APP_DAILY_QUESTIONS} text questions and 5 live voice sessions per day.`;

export type ManualReading = {
  id: "card-blueprint-daily";
  title: string;
  price: string;
  href: string;
  checkoutHref: string;
  who: string;
  description: string;
  includes: readonly string[];
  delivery: string;
};

export const READINGS_NAV: readonly ManualReading[] = [
  {
    id: "card-blueprint-daily",
    title: DAILY_APP_NAME,
    price: DAILY_APP_PRICE,
    href: DAILY_APP_HREF,
    checkoutHref: DAILY_APP_URL,
    who: "Keep your cards handy and check what you notice over time.",
    description: "See your current period, try a clue, compare birthdays or ask the Coach a question about your cards.",
    includes: [
      `Up to ${DAILY_APP_DAILY_QUESTIONS} text questions a day with membership`,
      "My Life Book chapters about work, money and relationships",
      "A birthday year in seven periods",
      "Journal entries linked to your cards",
    ],
    delivery: "Opens on your phone. Cancel anytime.",
  },
];
