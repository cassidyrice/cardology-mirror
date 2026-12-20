"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";

import { trackClientFunnelEventOnce } from "@/components/analytics/AnalyticsCapture";
import { buildCycle } from "@/components/timing/cycle";
import { birthCardSlug } from "@/lib/birth-card-calculator";
import { DAILY_APP_NAME, DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";
import { parseCard, todayISO } from "@/lib/cards";
import { buildReading } from "@/lib/reading";
import type { PlanetName } from "@/lib/types";
import { useBirthday } from "@/lib/use-birthday";

import { BirthdayField } from "./BirthdayField";
import { CardClue } from "./CardClue";
import guide from "@/lib/reading-guide.json";
import { Gem, gemSuitFromCode } from "./Gem";
import { PlanetGlyph } from "./PlanetGlyph";

const EXAMPLE_BIRTHDATE = "1990-05-15";
const EXAMPLE_LABEL = "Example · May 15";
const SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function label(code: string | null | undefined): string {
  if (!code) return "";
  return code === "Joker" ? "The Joker" : guide[code as keyof typeof guide]?.name ?? parseCard(code)?.label ?? code;
}

/** One question per period, in the period's own register. Sample wording a visitor can tap to ask. */
const PERIOD_QUESTION: Record<PlanetName, string> = {
  Mercury: "What decision should I stop sitting on?",
  Venus: "What is this stretch doing to my relationship?",
  Mars: "Why am I clashing with people lately?",
  Jupiter: "How could I prepare for a conversation about pay?",
  Saturn: "What is this stretch trying to teach me?",
  Uranus: "Should I make the change I keep thinking about?",
  Neptune: "What should I let go of right now?",
};

function askQuestions(planet: PlanetName, periodEnds: string): string[] {
  return [
    "What could I try differently at work this week?",
    PERIOD_QUESTION[planet],
    `What should I focus on before ${periodEnds}?`,
  ];
}

function CardLink({ code }: { code: string }) {
  const slug = birthCardSlug(code);
  const suit = gemSuitFromCode(code);
  const body = (
    <>
      {suit ? <Gem suit={suit} size={18} /> : null}
      <span>{label(code)}</span>
    </>
  );
  return slug ? (
    <Link href={`/birth-card/${slug}`} className="bp-cardlink">
      {body}
    </Link>
  ) : (
    <span className="bp-cardlink">{body}</span>
  );
}

type Readout =
  | { kind: "joker" }
  | {
      kind: "card";
      birthCard: string;
      day: number;
      length: number;
      ruling: string[];
      planet: PlanetName;
      periodCard: string;
      periodEnds: string;
      weekCard: string | null;
      karma: [string, string] | null;
    };

function readoutFor(birthdate: string): Readout | null {
  const [, m, d] = birthdate.split("-").map(Number);
  if (m === 12 && d === 31) return { kind: "joker" };
  try {
    const today = todayISO();
    const r = buildReading(birthdate, today);
    const cycle = buildCycle(birthdate, new Date(`${today}T12:00:00`));
    const window = cycle.windows[cycle.currentIndex];
    const lastDay = new Date(window.end);
    lastDay.setDate(lastDay.getDate() - 1);
    const karma = r.karma?.bc_lifetime;
    return {
      kind: "card",
      birthCard: r.archetype.birth_card,
      day: cycle.daysIntoCurrent + 1,
      length: window.durationDays,
      ruling: r.archetype.ruling_cards ?? [],
      planet: r.active_period.planet,
      periodCard: r.active_period.bc_card,
      periodEnds: SHORT.format(lastDay),
      weekCard: r.daily?.bc?.card ?? null,
      karma: karma?.environment && karma?.displacement ? [karma.environment, karma.displacement] : null,
    };
  } catch {
    return null;
  }
}

export function BlueprintHero() {
  const { birthdate, ready, setBirthdate } = useBirthday();
  const tracked = useRef(false);
  const isExample = !birthdate;
  const active = birthdate || EXAMPLE_BIRTHDATE;
  const readout = useMemo(() => readoutFor(active), [active]);

  function onValid(iso: string) {
    if (!tracked.current) {
      tracked.current = true;
      trackClientFunnelEventOnce("calculator_started", { placement: "home-landing" });
      trackClientFunnelEventOnce("calculator_completed", { placement: "home-landing" });
    }
    setBirthdate(iso);
  }

  return (
    <section className="bp-hero" data-ready={ready} aria-labelledby="home-purpose-title">
      <div className="bp-hero-copy">
        <h1 id="home-purpose-title" className="bp-display">
          Find your <span className="bp-red">birth card.</span>
        </h1>
        <p className="bp-lead">Enter your birthday for a card and a clue to try today. No account needed.</p>
        <BirthdayField id="home-birthdate" ready={ready} label="Your birthday" value={ready ? birthdate : ""}
          onValid={onValid} onClear={() => setBirthdate("")}
          hint="Saved in this tab and shared when you open the app." />
      </div>

      <div className="bp-hero-readout" aria-live="polite">
        {readout?.kind === "joker" ? (
          <div className="bp-panel">
            <p className="bp-label">December 31</p>
            <p className="bp-h3">The Joker · 0</p>
            <p>
              December 31 is the one birthday outside the 52 cards. It has no spread or periods, so the timing
              tools don&rsquo;t apply. <Link href="/birth-card/joker">Read the Joker</Link>.
            </p>
          </div>
        ) : readout ? (
          <>
            <CardClue key={active} code={readout.birthCard} label={isExample ? EXAMPLE_LABEL : "Your birth card · " + readout.birthCard} />

            <dl className="bp-table" data-period-card={readout.periodCard}>
              <div>
                <dt className="bp-label">Ruling {readout.ruling.length > 1 ? "cards" : "card"}</dt>
                <dd>
                  {readout.ruling.map((code) => (
                    <CardLink key={code} code={code} />
                  ))}
                </dd>
              </div>
              <div>
                <dt className="bp-label">Current period</dt>
                <dd>
                  <span className="bp-planet is-now">
                    <PlanetGlyph planet={readout.planet} size={18} />
                    {readout.planet}
                  </span>
                  <CardLink code={readout.periodCard} />
                  <span className="bp-quiet bp-mono">Day {readout.day} of {readout.length} · through {readout.periodEnds}</span>
                </dd>
              </div>
              {readout.weekCard ? (
                <div>
                  <dt className="bp-label">This week</dt>
                  <dd>
                    <CardLink code={readout.weekCard} />
                  </dd>
                </div>
              ) : null}
              {readout.karma ? (
                <div>
                  <dt className="bp-label">Karma cards</dt>
                  <dd>
                    <CardLink code={readout.karma[0]} />
                    <CardLink code={readout.karma[1]} />
                  </dd>
                </div>
              ) : null}
            </dl>

            {isExample ? null : (
              <div className="bp-panel bp-ask" role="group" aria-labelledby="home-ask-lead">
                <p id="home-ask-lead" className="bp-ask-lead">
                  Pick a question to bring into the app. You can edit it before asking the Coach.
                </p>
                <ul className="bp-ask-chips" aria-label="Tap a question to ask it">
                  {askQuestions(readout.planet, readout.periodEnds).map((question) => (
                    <li key={question}>
                      <a
                        href={dailyAppUtmUrl("home", "result_ask")}
                        className="bp-chip"
                        data-daily-app-link
                        data-placement="home-result-ask"
                        data-question={question}
                      >
                        {question}
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={dailyAppUtmUrl("home", "result_ask_button")}
                  className="bp-button bp-ask-go"
                  data-daily-app-link
                  data-placement="home-result-ask-button"
                >
                  Open {DAILY_APP_NAME}
                </a>
                <p className="bp-quiet bp-ask-fine">
                  Your birthday transfers when you open the app. A free account includes two text questions total. Membership is {DAILY_APP_PRICE}.
                </p>
              </div>
            )}

            <nav className="bp-next" aria-label="Go further">
              <Link href={`/birth-card/${birthCardSlug(readout.birthCard) ?? ""}`}>Full profile →</Link>
              <Link href="/your-year">Your year →</Link>
              <Link href="/birth-card-compatibility-calculator">Compare with someone →</Link>
            </nav>
          </>
        ) : null}
      </div>
    </section>
  );
}
