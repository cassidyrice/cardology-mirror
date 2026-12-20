"use client";

import { useMemo } from "react";

import { todayISO } from "@/lib/cards";
import { currentPeriodFor } from "@/lib/current-period";

export function CurrentPeriod({ birthdate }: { birthdate: string }) {
  const period = useMemo(
    () => currentPeriodFor(birthdate, todayISO()),
    [birthdate],
  );
  if (!period) return null;

  return (
    <p className="calc-period" data-period-card={period.card}>
      <strong>Current period · {period.planet}</strong> {period.cardLabel}
    </p>
  );
}
