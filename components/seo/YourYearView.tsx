"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { trackClientFunnelEventOnce } from "@/components/analytics/AnalyticsCapture";
import { BirthdayField } from "@/components/bp/BirthdayField";
import { CardClue } from "@/components/bp/CardClue";
import guide from "@/lib/reading-guide.json";
import { CardSpecimen } from "@/components/bp/CardSpecimen";
import { PlanetGlyph } from "@/components/bp/PlanetGlyph";
import { buildCycle } from "@/components/timing/cycle";
import { birthCardSlug } from "@/lib/birth-card-calculator";
import { parseCard, todayISO } from "@/lib/cards";
import { buildReading, JokerNotSupportedError } from "@/lib/reading";
import type { PlanetName } from "@/lib/types";
import { PLANET_ORDER } from "@/lib/types";
import { useBirthday } from "@/lib/use-birthday";

const SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const LONG = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function cardLabel(code: string): string {
  return guide[code as keyof typeof guide]?.name ?? parseCard(code)?.label ?? code;
}

function CardName({ code }: { code: string }) {
  const slug = birthCardSlug(code);
  const inner = cardLabel(code);
  return slug ? (
    <Link href={`/birth-card/${slug}`} className="bp-cardlink">
      {inner}
    </Link>
  ) : (
    <span className="bp-cardlink">{inner}</span>
  );
}

type Period = {
  planet: PlanetName;
  card: string;
  range: string;
  line: string | null;
  duration: number;
  isCurrent: boolean;
  isPast: boolean;
};

type Year =
  | { kind: "joker" }
  | {
      kind: "year";
      day: number;
      periods: Period[];
      current: Period;
      weekCard: string | null;
      weekLine: string | null;
    };

/**
 * Your year as one timeline. The birthday comes from the shared field (entered
 * once on any tool) and the year redraws the moment the date is complete.
 * Your birthday is never stored on our servers: everything runs on this page.
 */
export function YourYearView() {
  const { birthdate, ready, setBirthdate } = useBirthday();

  const [today, setToday] = useState(() => todayISO());
  useEffect(() => {
    const refresh = () => { if (!document.hidden) setToday(todayISO()); };
    refresh();
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const year = useMemo<Year | null>(() => {
    if (!birthdate) return null;
    const [, m, d] = birthdate.split("-").map(Number);
    if (m === 12 && d === 31) return { kind: "joker" };
    try {
      const reading = buildReading(birthdate, today);
      const cycle = buildCycle(birthdate, new Date(`${today}T12:00:00`));
      const periods = PLANET_ORDER.map((planet, index) => {
        const window = cycle.windows[index]!;
        const last = new Date(window.end);
        last.setDate(last.getDate() - 1);
        const card = reading.birth_card_spread.periods[planet];
        return {
          planet,
          card,
          range: `${(window.start.getFullYear() === last.getFullYear() ? SHORT : LONG).format(window.start)} – ${LONG.format(last)}`,
          line: guide[card as keyof typeof guide]?.clue.watch ?? null,
          duration: window.durationDays,
          isCurrent: index === cycle.currentIndex,
          isPast: index < cycle.currentIndex,
        };
      });
      const weekCard = reading.daily?.bc?.card ?? null;
      return {
        kind: "year",
        day: cycle.daysIntoCurrent + 1,
        periods,
        current: periods[cycle.currentIndex]!,
        weekCard,
        weekLine: weekCard ? guide[weekCard as keyof typeof guide]?.clue.watch ?? null : null,
      };
    } catch (error) {
      if (error instanceof JokerNotSupportedError) return { kind: "joker" };
      return null;
    }
  }, [birthdate, today]);

  useEffect(() => {
    if (year?.kind === "year") trackClientFunnelEventOnce("year_viewed", { placement: "your-year" });
  }, [year]);

  return (
    <div className="bp-tool">
      <div className="bp-tool-inputs">
        <div className="bp-panel bp-reg">
          <BirthdayField
            id="your-year-bd"
            ready={ready}
            label="Birthday, with the year"
            value={ready ? birthdate : ""}
            onValid={setBirthdate}
            onClear={() => setBirthdate("")}
            hint="Saved in this tab. Clear the date to remove it."
          />
        </div>
        {year?.kind === "year" ? (
          <div className="bp-panel" aria-live="polite">
            <p className="bp-label">Now</p>
            <p className="bp-h3">
              <span className="bp-planet is-now">
                <PlanetGlyph planet={year.current.planet} size={22} /> {year.current.planet}
              </span>
            </p>
            <p className="bp-mono bp-quiet">{year.current.range}</p>
          </div>
        ) : null}
      </div>

      {!ready ? null : !birthdate ? (
        <p className="bp-quiet">Enter your birthday and your seven periods appear here.</p>
      ) : year?.kind === "joker" ? (
        <div className="bp-panel">
          <p className="bp-h3">December 31 is the Joker · 0.</p>
          <p>
            The formula leaves this date outside the 52-card map, so there is no yearly period sequence to show.{" "}
            <Link href="/birth-card/joker">Read the Joker</Link>.
          </p>
        </div>
      ) : !year ? (
        <p className="bp-red">That isn&rsquo;t a full date. Year, month and day.</p>
      ) : (
        <>
          <PeriodExplorer key={`${birthdate}-${today}`} year={year} />

          <section aria-labelledby="year-periods-heading">
            <div className="bp-rule-head">
              <h2 id="year-periods-heading" className="bp-label">
                All seven dates and cards
              </h2>
            </div>
            <ol className="bp-timeline">
              {year.periods.map((p) => (
                <li key={p.planet} className={p.isCurrent ? "is-now" : undefined} aria-current={p.isCurrent ? "date" : undefined}>
                  <div className="cb-year-art" aria-hidden="true"><CardSpecimen code={p.card} size="sm" /></div>
                  <strong>{p.planet}</strong>
                  <span className="cb-year-dates">{p.range}</span>
                  <CardName code={p.card} />
                  <span className="bp-label">{p.isCurrent ? "Now" : p.isPast ? "Past" : "Ahead"}</span>
                  {p.line && (
                    <details>
                      <summary>Clue for {p.planet}</summary>
                      <p>{p.line}</p>
                    </details>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <p className="bp-quiet">
            The seven periods are free to explore here. In the Year tab, members can compare past years, keep notes, download a printable yearbook and create calendar reminders.{" "}
            <Link href="/#readings">See what membership includes</Link>.
          </p>
        </>
      )}
    </div>
  );
}

function PeriodExplorer({ year }: { year: Extract<Year, { kind: "year" }> }) {
  const [selected, setSelected] = useState(year.current);
  return (
    <section className="cb-year-current" aria-label="Explore a period" data-period-card={selected.card}>
      <div className="cb-year-head">
        <h2>Your seven periods</h2>
        <button type="button" disabled={selected.isCurrent} onClick={() => setSelected(year.current)}>
          {selected.isCurrent ? "Today" : "Back to today"}
        </button>
      </div>
      <div className="cb-year-jumps" role="group" aria-label="Choose a period">
        {year.periods.map((period, i) => (
          <button type="button" key={period.planet} aria-pressed={selected.planet === period.planet}
            aria-current={period.isCurrent ? "date" : undefined}
            aria-label={`${period.planet}, ${cardLabel(period.card)}, ${period.range}${period.isCurrent ? ", current period" : ""}`}
            onClick={() => setSelected(period)}>
            <span>{i + 1}</span><strong>{period.card}</strong>
          </button>
        ))}
      </div>
      <div className="cb-year-range" aria-live="polite" aria-atomic="true">
        <span>{selected.range}</span>
        <strong>{selected.isCurrent ? `Day ${year.day} of ${selected.duration}` :
          `${selected.isPast ? "Past" : "Ahead"} · ${selected.duration} days`}</strong>
      </div>
      <CardClue key={selected.planet} code={selected.card}
        label={`${selected.planet} · Period ${PLANET_ORDER.indexOf(selected.planet) + 1} of 7`} />
      {selected.isCurrent && year.weekCard && (
        <p className="bp-quiet">This week · <CardName code={year.weekCard} />
          {year.weekLine ? ` ${year.weekLine}` : ""}</p>
      )}
    </section>
  );
}
