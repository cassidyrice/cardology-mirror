// Timing math for the 7-period planetary year.
// Each period is ~PERIOD_DAYS (52) days, starting Mercury on the most recent birthday.
import { PLANET_ORDER, PERIOD_DAYS, type PlanetName } from "@/lib/types";

const MS_PER_DAY = 86_400_000;

export interface PeriodWindow {
  planet: PlanetName;
  index: number; // 0..6
  start: Date;
  end: Date; // exclusive boundary of next period
  durationDays: number;
}

export interface CycleInfo {
  birthdayThisCycle: Date; // the birthday that opened this birthday year
  windows: PeriodWindow[];
  // index of the period containing `today` (0..6); clamped to range.
  currentIndex: number;
  daysIntoCurrent: number;
}

// Parse a "YYYY-MM-DD" birthdate into month/day (year ignored for cycle math).
function parseBirthdate(birthdate: string): { month: number; day: number } {
  const [y, m, d] = birthdate.split("-").map((n) => parseInt(n, 10));
  // Guard against malformed input.
  if (!y || !m || !d) {
    const now = new Date();
    return { month: now.getMonth() + 1, day: now.getDate() };
  }
  return { month: m, day: d };
}

function atMidnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function birthday(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, Math.min(day, new Date(year, month, 0).getDate()));
}

function ordinal(d: Date): number {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_PER_DAY;
}

export function buildCycle(birthdate: string, today: Date = new Date()): CycleInfo {
  const { month, day } = parseBirthdate(birthdate);
  const year = today.getFullYear() - Number(birthday(today.getFullYear(), month, day) > atMidnight(today));
  const birthdayThisCycle = birthday(year, month, day);
  const windows = PLANET_ORDER.map((planet, index) => {
    const start = new Date(birthdayThisCycle);
    start.setDate(start.getDate() + index * PERIOD_DAYS);
    const end = index === PLANET_ORDER.length - 1 ? birthday(year + 1, month, day) : new Date(start);
    if (index !== PLANET_ORDER.length - 1) end.setDate(start.getDate() + PERIOD_DAYS);
    return { planet, index, start, end, durationDays: ordinal(end) - ordinal(start) };
  });
  const currentIndex = windows.findIndex(w => today >= w.start && today < w.end);
  const daysIntoCurrent = ordinal(today) - ordinal(windows[currentIndex].start);
  return { birthdayThisCycle, windows, currentIndex, daysIntoCurrent };
}

const FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatRange(w: PeriodWindow): string {
  const lastDay = new Date(w.end);
  lastDay.setDate(lastDay.getDate() - 1);
  return `${FMT.format(w.start)} – ${FMT.format(lastDay)}`;
}
