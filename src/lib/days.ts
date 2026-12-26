// Calendar days as whole numbers since 1 January 1970, so no time zone can shift them.
export const DAY_MS = 864e5;

export const today = (now = new Date()) => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
export const toISO = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);
export const fromISO = (iso: string) => Date.parse(`${iso}T00:00Z`) / DAY_MS; // NaN when invalid
/** 0 is Sunday, 6 is Saturday. */
export const weekday = (day: number) => new Date(day * DAY_MS).getUTCDay();

export function format(day: number, options: Intl.DateTimeFormatOptions, locale = "en-GB") {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(day * DAY_MS);
}
