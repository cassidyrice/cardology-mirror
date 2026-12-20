import {
  DAILY_APP_DAILY_QUESTIONS,
  DAILY_APP_HREF,
  DAILY_APP_NAME,
  DAILY_APP_PRICE,
  dailyAppUtmUrl,
} from "@/lib/daily-app";
import type { QuestionTrack } from "@/lib/question-reading-facts";

export const CALCULATOR_QUESTION_CTA_HREF = DAILY_APP_HREF;

export type CalculatorCtaVariant = "a" | "b" | "c";

export function calculatorPanelHeadline(
  cardName: string,
  isJoker: boolean,
  variant: CalculatorCtaVariant,
): string {
  if (isJoker) return "The Joker, day by day";
  if (variant === "b") return `What is your ${cardName} doing today?`;
  if (variant === "c") return `Your ${cardName} has a year ahead. See what's next.`;
  return `Your ${cardName}, day by day`;
}

export function calculatorStickyHeadline(
  cardName: string,
  isJoker: boolean,
  variant: CalculatorCtaVariant,
): string {
  if (isJoker) return "The Joker, day by day";
  if (variant === "b") return `What is your ${cardName} doing today?`;
  if (variant === "c") return `Your ${cardName}: see what's next.`;
  return `Your ${cardName}, day by day`;
}

export function calculatorPrimaryButtonLabel(cardName: string, isJoker: boolean): string {
  if (isJoker) return "See The Joker in the app";
  return `See my ${cardName} in the app`;
}

const CALCULATOR_BENEFITS = [
  "Return to your birth card, ruling cards and current period.",
  "Compare two birthdays.",
  "Try two text questions in total with a free account.",
] as const;

/**
 * Paid next step under the calculators: Card Blueprint Daily, the subscription app.
 * (Name kept from the Stan Store era so callers and tests don't churn.)
 * When `calculatorCard` is passed (only on /birth-card-calculator), renders the
 * personalized result-panel pitch block from cta-copy.md; otherwise renders the
 * existing generic CTA (e.g. on /birth-card-compatibility-calculator).
 */
export function StanReadingCta({
  className = "",
  defaultTrack = "card-blueprint-reading",
  utmCampaign = "tool_page",
  utmContent = "result",
  calculatorCard,
}: {
  className?: string;
  defaultTrack?: QuestionTrack;
  utmCampaign?: string;
  utmContent?: string;
  calculatorCard?: {
    cardName: string;
    isJoker?: boolean;
    variant?: CalculatorCtaVariant;
  };
}) {
  if (calculatorCard) {
    const isJoker = Boolean(calculatorCard.isJoker);
    if (isJoker) return <a href="/birth-card/joker" className="editorial-link">Read about the Joker</a>;
    const variant: CalculatorCtaVariant = calculatorCard.variant ?? "a";
    const headline = calculatorPanelHeadline(calculatorCard.cardName, isJoker, variant);
    const buttonText = calculatorPrimaryButtonLabel(calculatorCard.cardName, isJoker);
    const primaryHref = dailyAppUtmUrl("calculator_result", `headline_${variant}`);
    const courseHref = dailyAppUtmUrl("calculator_result", "course_link");

    return (
      <div
        className={`calc-stan calc-pitch ${className}`.trim()}
        data-testid="calculator-stan-cta"
        data-cta-variant={variant}
      >
        <p className="calc-pitch-eyebrow">Card Blueprint Daily</p>
        <p className="calc-pitch-headline">{headline}</p>
        <ul className="calc-pitch-benefits">
          {CALCULATOR_BENEFITS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="calc-pitch-actions">
          <a
            href={primaryHref}
            data-daily-app-link
            data-placement="calculator-cta-primary"
            className="accent-button calc-pitch-btn text-center"
          >
            {buttonText}
          </a>
          <p className="calc-pitch-sub">
            Opening the app sends your birthday to it. Membership is {DAILY_APP_PRICE} for My Life Book, the full Year, journaling, compatibility and daily Coach access.
          </p>
          <p className="calc-pitch-course-line">
            Rather learn it yourself?{" "}
            <a
              href={courseHref}
              data-daily-app-link
              data-skip-handoff
              data-placement="calculator-course"
              className="editorial-link calc-pitch-course"
            >
              The Analog Algorithm Video Course (6 free lessons)
            </a>
          </p>
        </div>
      </div>
    );
  }

  const withPartner = defaultTrack === "chemistry-check";
  return (
    <div className={`calc-stan ${className}`} data-testid="calculator-stan-cta">
      <p className="calc-stan-line">
        {withPartner
          ? `Want both spreads read, any day you ask? ${DAILY_APP_NAME} (${DAILY_APP_PRICE}) reads the two of you together. Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day.`
          : `Want your spread read, any day you ask? ${DAILY_APP_NAME} (${DAILY_APP_PRICE}) answers from the cards you hold that day. Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day.`}
      </p>
      <div className="flex flex-wrap gap-2.5">
        <a
          href={dailyAppUtmUrl(utmCampaign, utmContent)}
          data-daily-app-link
          data-placement="calculator-cta-primary"
          className="accent-button large-button flex-1 text-center"
        >
          Open {DAILY_APP_NAME} · {DAILY_APP_PRICE}
        </a>
      </div>
    </div>
  );
}
