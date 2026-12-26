import { useEffect, useRef, useState } from "react";
import { DEMOS, GITHUB, PROJECTS } from "../content";
import { STEPS, timeline, type Event, type StepState } from "../lib/workflow";

const FIRST_RUN = timeline(new Set(["charge"]));
const LABEL: Record<StepState, string> = { waiting: "Waiting", running: "Running", retrying: "Failed, will retry", done: "Done" };

function Workflow() {
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set(["charge"]));
  const [log, setLog] = useState<Event[]>(FIRST_RUN); // opens on a finished run
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [log]);

  const stateOf = (id: string): StepState => log.filter((e) => e.step === id).at(-1)?.state ?? "waiting";
  const toggle = (id: string) => setBroken((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });

  function run() {
    timers.current.forEach(clearTimeout);
    const events = timeline(broken);
    setLog([]);
    setRunning(true);
    timers.current = events.map((e, i) => window.setTimeout(() => {
      setLog((old) => [...old, e]);
      if (i === events.length - 1) setRunning(false);
    }, e.at + 150));
  }

  const finished = !running && log.length > 0;
  return (
    <div className="flow">
      <div>
        <div className="graph">
          {STEPS.map((s) => (
            <div key={s.id} className={`step ${s.id} ${stateOf(s.id)}`}>
              <b>{s.name}</b><span>{LABEL[stateOf(s.id)]}</span>
              <label><input type="checkbox" checked={broken.has(s.id)} disabled={running} onChange={() => toggle(s.id)} /> Break it</label>
            </div>
          ))}
        </div>
        <button type="button" className="btn glow" onClick={run} disabled={running}>{running ? "Running" : "Run the order"}</button>
      </div>
      <div>
        <ol className="log" ref={list} tabIndex={0} aria-label="Run log">{log.map((e, i) => <li key={i} className={e.state}>{e.note}</li>)}</ol>
        <p role="status">{finished ? (log.some((e) => e.state === "retrying") ? "Finished anyway. Nothing was charged twice." : "Finished first time.") : ""}</p>
      </div>
    </div>
  );
}

export const Work = () => (
  <section id="work" className="sec wrap">
    <div className="split end">
      <h2>Break this.<br />It finishes anyway.</h2>
      <p className="lead">Real systems fail halfway. Choose a step to break, run the order, and watch it recover. It's a simulation of how my Durable Workflows engine behaves.</p>
    </div>
    <Workflow />
    <h3 className="mid">Two clients I made up</h3>
    <p className="lead">Concept work, built the way I'd build yours. The businesses are fictional and the data is sample data, but every control works.</p>
    <ul className="demos">
      {DEMOS.map((d) => <li key={d.href}><a href={d.href}><img src={d.image} width="1200" height="630" loading="lazy" alt="" /><b>{d.name}</b><span>{d.kind}, concept. {d.does}</span></a></li>)}
    </ul>
    <h3 className="mid">What I've built, and what it taught me</h3>
    <ul className="projects">
      {PROJECTS.map((p) => (
        <li key={p.repo}>
          <a href={`${GITHUB}/${p.repo}`} target="_blank" rel="noreferrer">
            <b>{p.name}</b>
            <span>{p.does}<small>{p.stack}</small></span>
            <em>{p.learned}</em>
          </a>
        </li>
      ))}
    </ul>
  </section>
);
