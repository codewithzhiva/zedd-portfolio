import { useState, type CSSProperties, type PointerEvent } from "react";
import { CITIES, STUDIO_HOURS } from "../content";
import { WORKDAY, clock, fromIndia, offsetOf, overlap, toZone, type Span } from "../lib/overlap";
import { Scene } from "./Scene";

const NINE_PM = 21 * 60;
const local = Intl.DateTimeFormat().resolvedOptions().timeZone;

const Bar = ({ kind, span: [a, b] }: { kind: string; span: Span }) => (
  <i className={kind} style={{ left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%` }} />
);

export function Hero() {
  const [x, setX] = useState(50);
  const [agency, setAgency] = useState("Northside Studio");
  const [city, setCity] = useState(() => CITIES.find((c) => c.zone === local) ?? CITIES[0]);

  const offset = offsetOf(city.zone);
  const shared = overlap(STUDIO_HOURS, offset);
  const hours = shared.reduce((sum, [a, b]) => sum + b - a, 0) / 60;
  const there = fromIndia(NINE_PM, offset);
  const daylight = there >= 6 * 60 && there < 18 * 60;

  // the native thumb is tiny, so the whole scene drags; arrow keys still work on the input
  const drag = (e: PointerEvent<HTMLInputElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setX(Math.round(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100)) * 10) / 10);
  };

  return (
    <>
      <header id="hero" style={{ "--x": `${x}%` } as CSSProperties}>
        <h1 className="sr">You design it by day. I ship it by night. White-label development for agencies, by Shiva Roopan.</h1>
        <Scene skin="night" agency={agency} />
        <Scene skin="day" agency={agency} />
        <input
          id="range" type="range" min="0" max="100" step="0.1" value={x}
          aria-label="Slide between the design by day and the live site by night" aria-valuetext={`${Math.round(x)}% design, ${100 - Math.round(x)}% live site`}
          onChange={(e) => setX(Number(e.target.value))}
          onKeyDown={(e) => {
            const move = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
            if (move) { e.preventDefault(); setX(Math.min(100, Math.max(0, x + move))); }
          }}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus({ preventScroll: true }); e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}
        />
        <div id="handle" aria-hidden="true"><i><svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M8 1L1 8l7 7M20 1l7 7-7 7" /></svg></i></div>
        <span className="when yours">{daylight ? `${clock(there)}, ${city.name}` : `Your day, ${city.name}`}</span>
        <span className="when mine">{daylight ? "9:00 pm, Bengaluru" : "My night, Bengaluru"}</span>
        <div className="bar wrap links">
          <span aria-hidden="true">Shiva Roopan</span>
          <nav aria-label="Main" className="nav"><a href="#work">Work</a><a href="#prices">Prices</a><a href="#start">Start a project</a></nav>
        </div>
      </header>

      <div id="top" className="try wrap">
        <div>
          <label htmlFor="agency">Put your agency's name on the board</label>
          <input id="agency" maxLength={22} autoComplete="off" value={agency} onChange={(e) => setAgency(e.target.value)} />
        </div>
        <div role="group" aria-labelledby="where">
          <span id="where" className="label">Where are you?</span>
          <div className="cities">
            {CITIES.map((c) => <button key={c.zone} type="button" aria-pressed={c === city} onClick={() => setCity(c)}>{c.name}</button>)}
          </div>
        </div>
      </div>

      <section id="hours" className="sec wrap">
        <div className="split end" aria-live="polite">
          <h2>{hours ? `${hours} hours a day, live together` : "You sleep. I build."}</h2>
          <p className="lead">
            {hours
              ? `From ${clock(shared[0][0])} to ${clock(shared[0][1])} in ${city.name}, we're both at our desks. That's when we talk, review and decide.`
              : `Our days barely touch in ${city.name}, so we work through written notes and a private link.`}
          </p>
        </div>
        <div className="track" aria-hidden="true">
          <Bar kind="you" span={WORKDAY} />
          {toZone(STUDIO_HOURS, offset).map((s) => <Bar key={`m${s[0]}`} kind="me" span={s} />)}
          {shared.map((s) => <Bar key={`b${s[0]}`} kind="both" span={s} />)}
        </div>
        <div className="ticks" aria-hidden="true"><span>12 am</span><span>6 am</span><span>Noon</span><span>6 pm</span><span>12 am</span></div>
        <div className="key" aria-hidden="true"><span className="k-you">Your working day</span><span className="k-me">My studio hours</span><span className="k-both">Both of us, live</span></div>
      </section>
    </>
  );
}
