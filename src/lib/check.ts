// Self-checks for the logic behind the site and both demos. Run with: npm test
import assert from "node:assert/strict";
import { clock, offsetOf, overlap, toZone, type Span } from "./overlap.ts";
import { STEPS, timeline } from "./workflow.ts";
import { fromISO, today, toISO, weekday } from "./days.ts";
import { DRY_BELOW, crossings, height, walkIn } from "../tern/tide.ts";
import { ROOMS, booked, canArrive, canLeave, nights, price } from "../tern/stay.ts";
import { OPENING, balanceOn, between, buckets, daily, generate, moneyIn, moneyOut, spending, ticks, toCSV } from "../dashboard/data.ts";

const studio: Span[] = [[360, 540], [1140, 1380]];
const winter = new Date("2026-01-15T12:00:30Z"), summer = new Date("2026-07-15T12:00:30Z");

assert.equal(offsetOf("America/New_York", winter), -300);
assert.equal(offsetOf("America/New_York", summer), -240);
assert.equal(offsetOf("Australia/Sydney", winter), 660);
assert.deepEqual(overlap(studio, -300), [[540, 750]]); // 9:00 to 12:30
assert.deepEqual(overlap(studio, 0), [[810, 1050]]); // London, 1:30 to 5:30
assert.deepEqual(toZone([[1140, 1380]], 660), [[30, 270]]);
assert.deepEqual(toZone([[1080, 1380]], 660), [[1410, 1440], [0, 270]]); // crosses midnight
assert.equal(clock(0), "12:00 am");
assert.equal(clock(750), "12:30 pm");

const at = (events: ReturnType<typeof timeline>, step: string, state: string) => events.filter((e) => e.step === step && e.state === state);
for (const broken of [new Set<string>(), new Set(["charge"]), new Set(STEPS.map((s) => s.id))]) {
  const run = timeline(broken);
  for (const step of STEPS) {
    assert.equal(at(run, step.id, "done").length, 1);
    assert.equal(at(run, step.id, "retrying").length, broken.has(step.id) ? 2 : 0);
    for (const dep of step.after) assert.ok(at(run, step.id, "running")[0].at >= at(run, dep, "done")[0].at);
  }
}

// Days
assert.equal(toISO(fromISO("2028-02-29")), "2028-02-29");
assert.ok(Number.isNaN(fromISO("")));
assert.equal(weekday(fromISO("2026-12-26")), 6);
assert.equal(toISO(today(new Date(2026, 11, 26, 23, 59))), "2026-12-26");

// Tern House
const day = fromISO("2026-12-26");
for (let d = day; d < day + 60; d++) {
  for (const [a, b] of crossings(d)) assert.ok(b > a && height(d, a) < DRY_BELOW && height(d, b - 5) < DRY_BELOW);
  const walk = walkIn(d);
  if (walk) assert.ok(Math.min(walk[1], 1200) - Math.max(walk[0], 840) >= 45 && crossings(d).some((c) => c[0] === walk[0] && c[1] === walk[1]));
  for (const { id } of ROOMS) {
    if (!canArrive(id, d, day)) continue;
    assert.ok(canLeave(id, d, d + 2) && !canLeave(id, d, d + 1) && !canLeave(id, d, d + 15));
    for (let end = d + 2; end <= d + 14; end++) assert.equal(canLeave(id, d, end), !nights(d, end).some((n) => booked(id, n)));
  }
}
assert.equal(canArrive("low", day - 1, day), false);
assert.equal(price(ROOMS[0], fromISO("2026-12-31"), fromISO("2027-01-04")), 140 + 175 + 175 + 140); // Thu to Mon

// Dashboard: every view of the money must agree to the cent
const txns = generate(day);
assert.deepEqual(generate(day), txns);
assert.equal(new Set(txns.map((t) => t.id)).size, txns.length);
for (const length of [1, 7, 30, 31, 32, 90, 120, 121, 365]) {
  const start = day - length + 1, inside = between(txns, start, day), flow = buckets(txns, start, day);
  assert.equal(flow.reduce((s, b) => s + b.in, 0), moneyIn(inside));
  assert.equal(flow.reduce((s, b) => s + b.out, 0), moneyOut(inside));
  assert.equal(flow.at(-1).balance, balanceOn(txns, day));
  assert.equal(daily(txns, start, day).at(-1).balance, balanceOn(txns, day));
  assert.equal(spending(inside).reduce((s, c) => s + c.cents, 0), moneyOut(inside));
  assert.equal(balanceOn(txns, start - 1) + moneyIn(inside) - moneyOut(inside), balanceOn(txns, day));
  assert.ok(flow.length <= 31);
}
assert.equal(balanceOn(txns, 0), OPENING);
assert.deepEqual(ticks(0, 40), [0, 10, 20, 30, 40]);
assert.ok(ticks(-733, 912)[0] <= -733 && ticks(-733, 912).at(-1) >= 912);
assert.equal(
  toCSV([{ id: "1", day, name: '=SUM(A1) "x", y', category: "Rent", cents: -320050, pending: true }]).split("\r\n")[1],
  `2026-12-26,"'=SUM(A1) ""x"", y","Rent",-3200.50,Pending`,
);

console.log("All checks passed");
