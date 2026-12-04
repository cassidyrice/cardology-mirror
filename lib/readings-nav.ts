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
export const DAILY_APP_FREE_LINE = `Your cards and your people list are free. Asking questions is ${DAILY_APP_PRICE}. Cancel anytime.`;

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
    who: `Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day · Your cards and your people`,
    description:
      "A daily assistant built on your exact spread. It knows today's card, your week, your 52-day period and your year. Ask a real question and get a plain answer. Add the people who matter and it flags the days your cards collide.",
    includes: [
      `Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day, answered from the cards you hold that day`,
      "An important-people list with alerts when your cards meet theirs",
      "Any date, any year of your life, any card",
    ],
    delivery: "Opens on your phone. Cancel anytime.",
  },
];
