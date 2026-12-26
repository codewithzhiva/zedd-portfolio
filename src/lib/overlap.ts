// Time-zone maths. All times are minutes after midnight.
export type Span = [start: number, end: number];

const DAY = 1440;
const INDIA = 330; // UTC+5:30, no daylight saving
export const WORKDAY: Span = [9 * 60, 18 * 60];

export const wrap = (m: number) => ((m % DAY) + DAY) % DAY;

/** Minutes a zone is ahead of UTC at the given moment, daylight saving included. */
export function offsetOf(zone: string, at = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(at);
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  const minute = Math.floor(at.getTime() / 6e4);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 6e4 - minute;
}

/** Converts spans in Indian time to another zone, splitting any that cross midnight. */
export function toZone(spans: Span[], offset: number): Span[] {
  return spans.flatMap(([a, b]): Span[] => {
    const start = wrap(a - INDIA + offset), end = start + b - a;
    return end > DAY ? [[start, DAY], [0, end - DAY]] : [[start, end]];
  });
}

/** Parts of the local working day that fall inside the studio hours, longest first. */
export function overlap(studio: Span[], offset: number): Span[] {
  return toZone(studio, offset)
    .map(([a, b]): Span => [Math.max(a, WORKDAY[0]), Math.min(b, WORKDAY[1])])
    .filter(([a, b]) => b > a)
    .sort((x, y) => y[1] - y[0] - (x[1] - x[0]));
}

export const fromIndia = (minutes: number, offset: number) => wrap(minutes - INDIA + offset);

export function clock(minutes: number): string {
  const m = wrap(minutes), h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
