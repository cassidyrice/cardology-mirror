"use client";

import { useState, type FormEvent } from "react";
import { getClientAttributionContext } from "@/components/analytics/AnalyticsCapture";
import { DAILY_APP_URL } from "@/lib/daily-app";

export function CycleShiftOptIn({
  birthdate,
  birthCardLabel,
}: {
  birthdate: string;
  birthCardLabel: string;
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ nextShiftDate: string; nextPlanet: string } | null>(null);

  if (!birthdate || !birthCardLabel) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const attr = getClientAttributionContext();
      const res = await fetch(`${DAILY_APP_URL}/api/leads/cycle-alert`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          birthdate,
          utm_source: attr.utmSource || "cardblueprints",
          utm_medium: attr.utmMedium || "calculator",
          utm_campaign: attr.utmCampaign || "cycle_shift_optin",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        nextShiftDate?: string;
        nextPlanet?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save alert right now. Try again.");
      } else {
        setDone({
          nextShiftDate: data.nextShiftDate || "your next 52-day shift",
          nextPlanet: data.nextPlanet || "next planetary",
        });
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside
      className="card-surface mt-5 p-5"
      aria-label="Free 52-day cycle shift email alert"
    >
      <p className="qr-eyebrow">Free 52-Day Cycle Shift Alert</p>
      {done ? (
        <p className="mt-2 text-sm leading-relaxed text-brand-ink">
          Locked in. Your next <strong>{done.nextPlanet}</strong> chapter starts{" "}
          <strong>{done.nextShiftDate}</strong> — we&rsquo;ll email you 3 days before it flips.
        </p>
      ) : (
        <>
          <p className="mt-1.5 text-sm leading-relaxed text-brand-ink-soft">
            Your <strong>{birthCardLabel}</strong> year shifts every 52 days. Want a free 3-day heads-up email before your next planetary chapter flips?
          </p>
          <form onSubmit={onSubmit} className="mt-3 flex flex-wrap items-center gap-2.5">
            <label htmlFor="cycle-alert-email" className="sr-only">
              Email for 52-day cycle shift alerts
            </label>
            <input
              id="cycle-alert-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-w-[220px] flex-1 rounded border border-brand-line bg-white px-3 py-2 text-sm text-brand-ink"
              disabled={busy}
            />
            <button type="submit" className="ink-button small-button" disabled={busy}>
              {busy ? "Saving…" : "Send me the 3-day alert"}
            </button>
          </form>
          {error && <p className="mt-2 text-xs text-brand-oxblood">{error}</p>}
        </>
      )}
    </aside>
  );
}
