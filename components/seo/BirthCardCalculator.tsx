"use client";

import { startTransition, useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import Link from "next/link";
import {
  StanReadingCta,
  calculatorStickyHeadline,
  type CalculatorCtaVariant,
} from "./StanReadingCta";
import dynamic from "next/dynamic";
import {
  trackClientFunnelEvent,
  trackClientFunnelEventOnce,
} from "@/components/analytics/AnalyticsCapture";
import { BirthShareHero } from "@/components/share/BirthShareHero";
import { parseCard, todayISO } from "@/lib/cards";
import {
  birthdayWorkerLinkForReveal,
  birthCardSlug,
  calculateBirthCardRevealFromIsoDate,
  type BirthCardReveal,
} from "@/lib/birth-card-calculator";
import { CardClue } from "@/components/bp/CardClue";
import guide from "@/lib/reading-guide.json";
import { readCheckoutBirthdate, storeCheckoutBirthdate } from "@/lib/checkout-birthdate";
import { dailyAppUtmUrl } from "@/lib/daily-app";
import { CycleShiftOptIn } from "@/components/seo/CycleShiftOptIn";
import {
  CALCULATOR_PRIVACY_MICROCOPY,
} from "@/lib/deep-dive";
import { testimonialByline, testimonialForCard } from "@/lib/testimonials";


// Result-only UI: loaded on demand so it stays out of the first-paint bundle.
const CurrentPeriod = dynamic(() => import("./CurrentPeriod").then((m) => m.CurrentPeriod));

/** The card in the shell's rail follows the calculator through this event. */
const CALC_EVENT = "cb:calculator-card";
const CTA_VARIANT_STORAGE_KEY = "cb_calc_cta_variant_v1";
const STICKY_DISMISSED_STORAGE_KEY = "cb_calc_sticky_dismissed_v1";
const CTA_VARIANTS: readonly CalculatorCtaVariant[] = ["a", "b", "c"];

function readOrPickSessionVariant(): CalculatorCtaVariant {
  if (typeof window === "undefined") return "a";
  try {
    const existing = window.sessionStorage.getItem(CTA_VARIANT_STORAGE_KEY);
    if (existing === "a" || existing === "b" || existing === "c") {
      return existing;
    }
    const picked = CTA_VARIANTS[Math.floor(Math.random() * CTA_VARIANTS.length)] ?? "a";
    window.sessionStorage.setItem(CTA_VARIANT_STORAGE_KEY, picked);
    return picked;
  } catch {
    return "a";
  }
}

function announceCard(birthCard: string | null) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string | null>(CALC_EVENT, { detail: birthCard }));
}

/**
 * The pinned card beside the reading on desktop (SeoShell's `stage`). It is
 * face down until the calculator reports a birthday, then it turns.
 */
export function CalculatorStage() {
  const [birthCard, setBirthCard] = useState<string | null>(null);
  useEffect(() => {
    const onCard = (event: Event) => setBirthCard((event as CustomEvent<string | null>).detail);
    window.addEventListener(CALC_EVENT, onCard);
    return () => window.removeEventListener(CALC_EVENT, onCard);
  }, []);
  return <BirthShareHero birthCard={birthCard ?? undefined} compact />;
}

export function BirthCardCalculator() {
  const [ready, setReady] = useState(false);
  const [date, setDate] = useState("");
  const [reveal, setReveal] = useState<BirthCardReveal | null>(null);
  const [touched, setTouched] = useState(false);
  const [ctaVariant, setCtaVariant] = useState<CalculatorCtaVariant>("a");
  const [stickyDismissed, setStickyDismissed] = useState(false);
  const [stickyPastPitch, setStickyPastPitch] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);
  const mobilePitchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReady(true);
    setCtaVariant(readOrPickSessionVariant());
    try {
      if (window.sessionStorage.getItem(STICKY_DISMISSED_STORAGE_KEY) === "1") {
        setStickyDismissed(true);
      }
    } catch {
      // Ignore storage access errors in restricted modes.
    }
  }, []);

  useEffect(() => {
    if (ready && window.location.hash === "#bd") {
      dateRef.current?.focus();
    }
  }, [ready]);

  // Legacy ?birthdate= links: consume the date, then strip it from the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("birthdate") || params.get("bd") || params.get("dob");
    if (!q) {
      setDate(readCheckoutBirthdate());
      return;
    }
    const calculated = calculateBirthCardRevealFromIsoDate(q);
    window.history.replaceState({}, "", window.location.pathname);
    if (!calculated || !storeCheckoutBirthdate(q)) return;
    setDate(q);
    setReveal(calculated);
    setTouched(true);
    announceCard(calculated.result.birthCard);
    trackClientFunnelEventOnce("calculator_started", {
      placement: "search-prefill",
    });
    trackClientFunnelEvent("calculator_completed", {
      placement: "search-prefill",
    });
    window.__cardBlueprintsElroyBirthdate = q;
    window.dispatchEvent(
      new CustomEvent("elroy:birth-card-revealed", {
        detail: { birthdate: q },
      }),
    );
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    trackClientFunnelEventOnce("calculator_started", {
      placement: "calculator-form",
    });
    const calculated = calculateBirthCardRevealFromIsoDate(date);
    // INP: paint the click feedback first; the result subtree renders in a
    // transition and the elroy listener runs in its own task.
    startTransition(() => setReveal(calculated));
    announceCard(calculated?.result.birthCard ?? null);
    if (calculated) {
      storeCheckoutBirthdate(date);
      trackClientFunnelEvent("calculator_completed", {
        placement: "calculator-form",
      });
      window.__cardBlueprintsElroyBirthdate = date;
      setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("elroy:birth-card-revealed", {
            detail: { birthdate: date },
          }),
        );
      }, 0);
    }
  }

  const birthCard = reveal?.result.birthCard;
  const isJokerResult = birthCard === "Joker";
  const resolvedCardName = birthCard
    ? isJokerResult
      ? "The Joker"
      : parseCard(birthCard)?.label ?? birthCard
    : "";

  // Show the sticky mobile bar (<768px) only after the user has scrolled past
  // the mobile result pitch block, and hide it whenever the pitch block is back on screen.
  useEffect(() => {
    if (!reveal || !birthCard || stickyDismissed) {
      setStickyPastPitch(false);
      return;
    }

    function updateVisibility() {
      if (typeof window === "undefined" || window.innerWidth >= 768) {
        setStickyPastPitch(false);
        return;
      }
      const el = mobilePitchRef.current;
      if (!el) {
        setStickyPastPitch(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.height === 0) {
        setStickyPastPitch(false);
        return;
      }
      setStickyPastPitch(rect.bottom <= 0);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, [reveal, birthCard, stickyDismissed]);

  const showStickyBar = Boolean(reveal && birthCard && !isJokerResult && !stickyDismissed && stickyPastPitch);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.toggleAttribute("data-calc-sticky-open", showStickyBar);
    return () => {
      document.documentElement.removeAttribute("data-calc-sticky-open");
    };
  }, [showStickyBar]);

  function dismissStickyForSession() {
    setStickyDismissed(true);
    setStickyPastPitch(false);
    try {
      window.sessionStorage.setItem(STICKY_DISMISSED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors.
    }
  }

  return (
    <div className="calc">
      <form
        onSubmit={onSubmit}
        className="calc-form"
        hidden={Boolean(reveal)}
        aria-hidden={reveal ? true : undefined}
      >
        <label htmlFor="bd" className="calc-label">
          Enter your birthday
        </label>
        <div className="calc-row">
          <input
            ref={dateRef}
            id="bd"
            type="date"
            disabled={!ready}
            aria-busy={!ready}
            value={date}
            min="1900-01-01"
            max={todayISO()}
            onFocus={() =>
              trackClientFunnelEventOnce("calculator_started", {
                placement: "calculator-input",
              })
            }
            onChange={(e) => {
              setDate(e.target.value);
              storeCheckoutBirthdate("");
              delete window.__cardBlueprintsElroyBirthdate;
            }}
            aria-describedby="calculator-privacy"
            className="calc-field scroll-mt-24"
            required
          />
          <button type="submit" disabled={!ready} className="accent-button calc-submit">
            Show me my birth card
          </button>
        </div>
        <noscript><a href="/born-on/">Look up a birthday by month and day</a></noscript>
        <p id="calculator-privacy" className="calc-privacy">
          {CALCULATOR_PRIVACY_MICROCOPY}
        </p>
      </form>

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {touched && !reveal
          ? "Enter a full date, including year, month, and day."
          : reveal
            ? `Your birth card is ${parseCard(reveal.result.birthCard)?.label ?? reveal.result.birthCard}.`
            : ""}
      </p>
      {touched && !reveal && (
        <p className="calc-error">
          Enter a full date (year, month, and day) to calculate your card.
        </p>
      )}
      {reveal && (
        <>
          <BirthCardResultCard
            key={`${reveal.result.birthCard}|${reveal.result.rulingCards.join(",")}`}
            reveal={reveal}
            date={date}
            ctaVariant={ctaVariant}
            onReset={() => {
              setReveal(null);
              setDate("");
              storeCheckoutBirthdate("");
              delete window.__cardBlueprintsElroyBirthdate;
              setTouched(false);
              setStickyPastPitch(false);
              announceCard(null);
              setTimeout(() => dateRef.current?.focus(), 0);
            }}
          />
      {/* The same card, inline, where the rail is not shown (below 1024px). */}
      <div className="calc-inline-card" data-has-card={birthCard ? "true" : "false"}>
        <BirthShareHero
          birthCard={birthCard}
          action={
            reveal && birthCard && !isJokerResult ? (
              <CalculatorNextStep
                containerRef={mobilePitchRef}
                cardName={resolvedCardName}
                isJoker={isJokerResult}
                variant={ctaVariant}
              />
            ) : undefined
          }
        />
      </div>

          {!isJokerResult && <CycleShiftOptIn birthdate={date} birthCardLabel={resolvedCardName} />}
        </>
      )}
      {reveal && birthCard && !isJokerResult && !stickyDismissed ? (
        <div
          className="calc-sticky-bar"
          data-testid="calculator-sticky-bar"
          data-visible={showStickyBar ? "true" : "false"}
          aria-hidden={showStickyBar ? undefined : true}
        >
          <p className="calc-sticky-text">
            {calculatorStickyHeadline(resolvedCardName, isJokerResult, ctaVariant)}
          </p>
          <div className="calc-sticky-actions">
            <a
              href={dailyAppUtmUrl("calculator_result", `sticky_${ctaVariant}`)}
              data-daily-app-link
              data-placement="calculator-sticky"
              className="accent-button calc-sticky-btn"
              tabIndex={showStickyBar ? undefined : -1}
            >
              Open the app
            </a>
            <button
              type="button"
              className="calc-sticky-dismiss"
              aria-label="Dismiss app bar"
              onClick={dismissStickyForSession}
              tabIndex={showStickyBar ? undefined : -1}
            >
              ×
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function BirthdayWorkerAnchor({
  reveal,
  todayIso,
}: {
  reveal: BirthCardReveal;
  todayIso: string;
}) {
  const birthdayLink = birthdayWorkerLinkForReveal(
    reveal.birthdate,
    todayIso,
  );
  if (!birthdayLink) return null;

  return (
    <a href={birthdayLink.href} className="editorial-link">
      Read the {birthdayLink.label} birth-card page
    </a>
  );
}

/** The result continues to Card Blueprint Daily or a free exercise. */
function CalculatorNextStep({
  cardName,
  isJoker,
  variant,
  containerRef,
}: {
  cardName: string;
  isJoker: boolean;
  variant: CalculatorCtaVariant;
  containerRef?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="calc-next" ref={containerRef}>
      <StanReadingCta
        calculatorCard={{
          cardName,
          isJoker,
          variant,
        }}
      />
      <a href="#use-your-card" className="editorial-link">
        Try a free exercise before you screenshot this
      </a>
    </div>
  );
}

function BirthCardResultCard({
  reveal,
  date,
  ctaVariant,
  onReset,
}: {
  reveal: BirthCardReveal;
  date: string;
  ctaVariant: CalculatorCtaVariant;
  onReset: () => void;
}) {
  const { result } = reveal;
  const isJoker = result.birthCard === "Joker";
  const bc = parseCard(result.birthCard);
  const cardName = guide[result.birthCard as keyof typeof guide]?.name ?? bc?.label ?? "The Joker";
  const slug = birthCardSlug(result.birthCard);
  const t = testimonialForCard(bc?.label);
  let i = 0;
  const rise = () => ({ "data-rise": "", style: { "--rise-i": i++ } as React.CSSProperties });

  return (
    <div className="calc-result" data-in-view="true">
      {isJoker ? (
        <section><h2>The Joker · 0</h2><p>December 31 sits outside the 52-card deck. There is no annual spread for this birthday.</p></section>
      ) : <CardClue key={reveal.birthdate} code={result.birthCard} label={`Your birth card · ${result.birthCard}`} />}
      <div className="calc-result-head">
        {!isJoker && result.rulingCards.length > 0 && (
          <p className="calc-ruling" {...rise()}>
            Ruling card{result.rulingCards.length > 1 ? "s" : ""}:{" "}
            {result.rulingCards.map((c, index) => (
              <span key={c}>
                {index > 0 ? ", " : ""}
                <span className={paperSuitClass(c)}>{guide[c as keyof typeof guide]?.name ?? parseCard(c)?.label ?? c}</span>
              </span>
            ))}
          </p>
        )}
      </div>
      {!isJoker && <CurrentPeriod birthdate={date || reveal.birthdate} />}
      {!isJoker && <div className="calc-desktop-next" {...rise()}>
        <CalculatorNextStep cardName={cardName} isJoker={false} variant={ctaVariant} />
      </div>}
      <nav aria-label="What to do next" className="calc-now" {...rise()}>
        <p className="calc-now-title">Now what</p>
        <ol>
          {isJoker && <li><Link href="/birth-card/joker" className="editorial-link">Explore the Joker</Link></li>}
          {slug && (
            <li>
              <Link href={`/birth-card/${slug}`} className="editorial-link">
                Read the full {cardName} profile
              </Link>
            </li>
          )}
          {!isJoker && <li>
            <Link href="/birth-card-compatibility-calculator#da" className="editorial-link">
              Compare two birthdays
            </Link>
          </li>}
          {!isJoker && (
            <li>
              <Link
                href="/your-year"
                className="editorial-link"
                data-placement="birth-card-calculator-result"
                onClick={() =>
                  trackClientFunnelEvent("year_link_clicked", {
                    placement: "birth-card-calculator-result",
                  })
                }
              >
                See all seven periods
              </Link>
            </li>
          )}
          <li>
            <BirthdayWorkerAnchor reveal={reveal} todayIso={todayISO()} />
          </li>
        </ol>
      </nav>
      {!isJoker && <figure className="calc-quote" {...rise()}>
        <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
        <figcaption>
          <span aria-label="5 out of 5 stars">★★★★★</span> {testimonialByline(t)}
          <span className="calc-quote-note">Real customer words, shared with permission. Individual reflections, not typical-results claims.</span>
        </figcaption>
      </figure>}
      <p className="calc-reset" {...rise()}>
        <button type="button" className="editorial-link" onClick={onReset}>
          Wrong birthday? Change it
        </button>
      </p>
    </div>
  );
}



function paperSuitClass(code: string): string {
  const card = parseCard(code);
  return card?.suit === "hearts" || card?.suit === "diamonds"
    ? "text-brand-oxblood"
    : "text-brand-ink";
}
