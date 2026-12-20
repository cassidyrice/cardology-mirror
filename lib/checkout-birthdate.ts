/** Tab-scoped checkout birth date. Never put this value in a URL. */

import { todayISO } from "./cards";
import { sanitizeBirthdateISO } from "@/lib/birthdate";

export const CHECKOUT_BIRTHDATE_KEY = "cb_checkout_birthdate";
export function storeCheckoutBirthdate(value: string): string {
  const iso = sanitizeBirthdateISO(value);
  if (typeof window === "undefined") return "";
  if (!iso || iso > todayISO()) {
    try { window.sessionStorage.removeItem(CHECKOUT_BIRTHDATE_KEY); } catch { /* storage unavailable */ }
    return "";
  }
  try {
    window.sessionStorage.setItem(CHECKOUT_BIRTHDATE_KEY, iso);
  } catch {
    // Private mode / quota — checkout can still collect the date at Stripe.
  }
  return iso;
}

export function readCheckoutBirthdate(): string {
  if (typeof window === "undefined") return "";
  try {
    const iso = sanitizeBirthdateISO(window.sessionStorage.getItem(CHECKOUT_BIRTHDATE_KEY));
    return iso <= todayISO() ? iso : "";
  } catch {
    return "";
  }
}
