import { DAILY_APP_DAILY_QUESTIONS, DAILY_APP_HREF, DAILY_APP_NAME, DAILY_APP_PRICE, DAILY_APP_URL } from "@/lib/daily-app";
import type { QuestionTrack } from "@/lib/question-reading-facts";

export const CALCULATOR_QUESTION_CTA_HREF = DAILY_APP_HREF;

/**
 * Paid next step under the calculators: Card Blueprint Daily, the subscription app.
 * (Name kept from the Stan Store era so callers and tests don't churn.)
 */
export function StanReadingCta({
  className = "",
  defaultTrack = "card-blueprint-reading",
}: {
  className?: string;
  defaultTrack?: QuestionTrack;
}) {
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
          href={DAILY_APP_URL}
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
