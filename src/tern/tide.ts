// A simplified tide: the moon's twice-daily pull plus the sun's, which gives real-looking
// spring and neap tides. Invented for a fictional place, so never use it to plan a walk.
export type Span = [start: number, end: number];

export const DRY_BELOW = 1.4; // metres; the causeway is walkable under this
const TAU = Math.PI * 2;

/** Water height in metres, `minute` minutes into the given day. */
export function height(day: number, minute: number): number {
  const t = day * 1440 + minute;
  return 2.1 + 1.25 * Math.cos((TAU * t) / 745.236) + 0.45 * Math.cos((TAU * t) / 720);
}

/** When the causeway is dry, as spans of minutes after midnight, to the nearest 5 minutes. */
export function crossings(day: number): Span[] {
  const spans: Span[] = [];
  let start = -1;
  for (let m = 0; m <= 1440; m += 5) {
    const dry = m < 1440 && height(day, m) < DRY_BELOW;
    if (dry && start < 0) start = m;
    if (!dry && start >= 0) { spans.push([start, m]); start = -1; }
  }
  return spans;
}

const CHECK_IN: Span = [14 * 60, 20 * 60];
const overlap = ([a, b]: Span) => Math.min(b, CHECK_IN[1]) - Math.max(a, CHECK_IN[0]);

/** The crossing that gives guests the most time during check-in, or null when they need the boat. */
export function walkIn(day: number): Span | null {
  const best = crossings(day).sort((x, y) => overlap(y) - overlap(x))[0];
  return best && overlap(best) >= 45 ? best : null;
}
