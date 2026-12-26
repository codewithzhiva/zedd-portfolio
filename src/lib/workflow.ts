// A small simulation of how Durable Workflows runs a graph: steps start when their
// dependencies finish, and a failing step retries with a doubling wait.
export type StepState = "waiting" | "running" | "retrying" | "done";
export interface Step { id: string; name: string; after: string[] }
export interface Event { at: number; step: string; state: StepState; note: string }

export const STEPS: Step[] = [
  { id: "check", name: "Check order", after: [] },
  { id: "charge", name: "Charge card", after: ["check"] },
  { id: "stock", name: "Reserve stock", after: ["check"] },
  { id: "receipt", name: "Send receipt", after: ["charge", "stock"] },
];

const WORK = 600, FIRST_WAIT = 700;

/** The full timeline of a run, in order. Steps in `broken` fail twice before they succeed. */
export function timeline(broken: ReadonlySet<string>): Event[] {
  const events: Event[] = [], finished: Record<string, number> = {};
  for (const step of STEPS) {
    let t = Math.max(0, ...step.after.map((id) => finished[id]));
    events.push({ at: t, step: step.id, state: "running", note: `${step.name} started` });
    if (broken.has(step.id)) {
      for (const wait of [FIRST_WAIT, FIRST_WAIT * 2]) {
        events.push({ at: t + WORK, step: step.id, state: "retrying", note: `${step.name} failed, trying again in ${wait / 1000}s` });
        t += WORK + wait;
        events.push({ at: t, step: step.id, state: "running", note: `${step.name} trying again` });
      }
    }
    finished[step.id] = t + WORK;
    events.push({ at: t + WORK, step: step.id, state: "done", note: `${step.name} done` });
  }
  return events.sort((a, b) => a.at - b.at);
}
