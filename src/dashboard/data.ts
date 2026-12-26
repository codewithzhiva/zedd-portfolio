// Sample accounts for a fictional coffee roaster, generated from the calendar so every
// visit on the same day shows the same numbers. Money is in whole cents throughout.
import { DAY_MS, toISO, weekday } from "../lib/days.ts";

export interface Txn { id: string; day: number; name: string; category: string; cents: number; pending: boolean }
export interface Bucket { from: number; to: number; in: number; out: number; balance: number }

export const OPENING = 38_400_00;
export const HISTORY = 365;

const random = (seed: number) => {
  let x = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
};
const CAFES = ["Harbour Street Café", "Little Otter", "Fennel & Rye", "The Long Table", "Canal House Hotel", "Second Cup Books"];

export function generate(last: number): Txn[] {
  const list: Txn[] = [];
  for (let day = last - HISTORY + 1; day <= last; day++) {
    const date = new Date(day * DAY_MS), dom = date.getUTCDate(), month = date.getUTCMonth(), dow = weekday(day);
    const r = (n: number) => random(day * 31 + n);
    let n = 0;
    const add = (name: string, category: string, dollars: number) =>
      list.push({ id: `${toISO(day)}-${++n}`, day, name, category, cents: Math.round(dollars * 100), pending: day > last - 2 });

    const season = 1 + 0.28 * Math.cos(((month + 0.5) / 12) * Math.PI * 2); // coffee sells better in winter
    if (dow > 0) add("Shop card payments", "Shop sales", (dow === 6 ? 820 : 430) * season * (0.8 + r(1) * 0.4));
    if (r(2) < 0.34) add(CAFES[Math.floor(r(3) * CAFES.length)], "Wholesale", 620 + r(4) * 1500);
    if (dow === 1) add("Online subscriptions", "Online orders", 690 * season * (0.85 + r(5) * 0.3));
    if (dow === 2) add(r(6) < 0.5 ? "Finca El Mirador" : "Yirga Imports", "Green coffee", -(1350 + r(7) * 1150));
    if (day % 14 === 5) add("Staff wages", "Wages", -(5150 + r(8) * 500));
    if (dom === 1) add("Unit 4 rent", "Rent", -3200);
    if (dom === 6) add("Gas and electricity", "Utilities", -(390 + 210 * season * r(9)));
    if (dom === 12) add("Till and accounting software", "Software", -189);
    if (dom === 18) add("Bags and labels", "Packaging", -(480 + r(10) * 460));
    if (r(11) < 0.16) add("Parcel courier", "Delivery", -(85 + r(12) * 190));
    if (r(13) < 0.012) add("Roaster service", "Equipment", -(900 + r(14) * 1900));
    if (dom === 15) add("Roaster loan", "Loan", -1450);
    if (dom === 28) add("Owner's draw", "Owner", -1900);
    if (dom === 20 && month % 3 === 0) add("Quarterly tax", "Tax", -4100);
  }
  return list;
}

const sum = (txns: Txn[]) => txns.reduce((total, t) => total + t.cents, 0);
export const between = (txns: Txn[], from: number, to: number) => txns.filter((t) => t.day >= from && t.day <= to);
export const balanceOn = (txns: Txn[], day: number) => OPENING + sum(txns.filter((t) => t.day <= day));
export const moneyIn = (txns: Txn[]) => sum(txns.filter((t) => t.cents > 0));
export const moneyOut = (txns: Txn[]) => 0 - sum(txns.filter((t) => t.cents < 0));

/** Groups a range by day, week or month, whichever leaves a readable number of columns. */
export function buckets(txns: Txn[], from: number, to: number): Bucket[] {
  const days = to - from + 1, result: Bucket[] = [];
  let balance = balanceOn(txns, from - 1);
  for (let day = from; day <= to; day++) {
    const starts = days <= 31 || (days <= 120 ? weekday(day) === 1 : new Date(day * DAY_MS).getUTCDate() === 1);
    if (starts || !result.length) result.push({ from: day, to: day, in: 0, out: 0, balance });
    const b = result[result.length - 1], here = txns.filter((t) => t.day === day);
    b.to = day;
    b.in += moneyIn(here);
    b.out += moneyOut(here);
    balance += sum(here);
    b.balance = balance;
  }
  return result;
}

/** Balance at the end of every day in a range. */
export function daily(txns: Txn[], from: number, to: number) {
  const change = new Map<number, number>();
  for (const t of txns) change.set(t.day, (change.get(t.day) ?? 0) + t.cents);
  let balance = balanceOn(txns, from - 1);
  return Array.from({ length: to - from + 1 }, (_, i) => ({ day: from + i, balance: (balance += change.get(from + i) ?? 0) }));
}

export function spending(txns: Txn[]) {
  const totals = new Map<string, number>();
  for (const t of txns) if (t.cents < 0) totals.set(t.category, (totals.get(t.category) ?? 0) - t.cents);
  return [...totals].map(([category, cents]) => ({ category, cents })).sort((a, b) => b.cents - a.cents);
}

/** Quotes a CSV field. A leading = + - @ is made plain text, so a spreadsheet can't run it as a formula. */
const field = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;

export const toCSV = (txns: Txn[]) =>
  ["Date,Description,Category,Amount (USD),Status", ...txns.map((t) => [toISO(t.day), field(t.name), field(t.category), (t.cents / 100).toFixed(2), t.pending ? "Pending" : "Cleared"].join(","))].join("\r\n");

/** Round axis values that cover the range. */
export function ticks(min: number, max: number, count = 4): number[] {
  const raw = (max - min || 1) / count, power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  const start = Math.floor(min / step), end = Math.ceil(max / step);
  return Array.from({ length: end - start + 1 }, (_, i) => (start + i) * step);
}

export type Mode = "live" | "loading" | "empty" | "error";

/** Stands in for an API: a short wait, then data, nothing, or a failure. "loading" never answers. */
export function load(mode: Mode, last: number, signal: AbortSignal): Promise<Txn[]> {
  return new Promise((resolve, reject) => {
    if (mode === "loading") return;
    const timer = setTimeout(() => (mode === "error" ? reject(new Error("The bank didn't answer")) : resolve(mode === "empty" ? [] : generate(last))), 650);
    signal.addEventListener("abort", () => clearTimeout(timer));
  });
}
