import { readCheckoutBirthdate } from "@/lib/checkout-birthdate";
import { DAILY_APP_URL } from "@/lib/daily-app";

/** The app's handoff endpoint. It takes a POST body and never a query string. */
export const APP_START_URL = `${DAILY_APP_URL}/start`;
export const APP_QUESTION_MAX = 200;

/**
 * Opens Card Blueprint Daily with the birthday this tab already has, plus an
 * optional first question, so sign-up is prefilled. Both travel in a form
 * POST body: never in a URL, never in a cookie on this site. The app keeps
 * them in a ten-minute cookie on its own host and deletes it once read.
 *
 * Returns false when the tab has no birthday, so the caller lets the plain
 * link open the app as usual.
 */
export function openAppWithBirthday(question = ""): boolean {
  if (typeof document === "undefined") return false;
  const birthdate = readCheckoutBirthdate();
  if (!birthdate) return false;
  const form = document.createElement("form");
  form.method = "post";
  form.action = APP_START_URL;
  form.hidden = true;
  const fields: Record<string, string> = {
    bd: birthdate,
    q: question.replace(/\s+/g, " ").trim().slice(0, APP_QUESTION_MAX),
  };
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  return true;
}
