import { useEffect, useRef, useState, type FormEvent } from "react";
import { DAY_MS, format, weekday } from "../lib/days";
import { clock } from "../lib/overlap";
import { MAX_NIGHTS, MIN_NIGHTS, ROOMS, canArrive, canLeave, price, type RoomId } from "./stay";
import { walkIn } from "./tide";

const long = (d: number) => format(d, { weekday: "long", day: "numeric", month: "long" });
const MONTHS_AHEAD = 11;

/** First day of the month `n` months after the one containing `day`. */
function monthStart(day: number, n: number) {
  const d = new Date(day * DAY_MS);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1) / DAY_MS;
}

export function Book({ day, start }: { day: number; start?: string }) {
  const [id, setId] = useState<RoomId>(() => ROOMS.find((r) => r.id === start)?.id ?? "low");
  const [month, setMonth] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (done) { scrollTo(0, 0); heading.current?.focus(); } }, [done]);

  const room = ROOMS.find((r) => r.id === id)!;
  const choosingEnd = from !== null && to === null;
  const first = monthStart(day, month), length = monthStart(day, month + 1) - first;
  const lead = (weekday(first) + 6) % 7; // weeks start on Monday
  const walk = from !== null ? walkIn(from) : null;
  const count = from !== null && to !== null ? to - from : 0;

  const clear = () => { setFrom(null); setTo(null); };
  function pickRoom(next: RoomId) {
    setId(next);
    setGuests((g) => Math.min(g, ROOMS.find((r) => r.id === next)!.sleeps));
    clear(); // each room has its own free nights
  }
  function pick(d: number) {
    if (choosingEnd && d > from) setTo(d);
    else { setFrom(d); setTo(null); }
  }
  const open = (d: number) => (choosingEnd && d > from ? canLeave(id, from, d) : canArrive(id, d, day));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (count) setDone(true);
  }

  const journey = walk
    ? `Walk over. The causeway is dry from ${clock(walk[0])} to ${clock(walk[1])}, and check-in is 2 to 8 pm.`
    : "Come by boat. The sea's in, so we'll meet you at Sallow Quay at 4:00 pm.";

  if (done && from !== null && to !== null) {
    return (
      <section className="wrap band peach done">
        <h1 ref={heading} tabIndex={-1}>That's how it would feel, {name.trim()}</h1>
        <p className="big">Tern House is a concept, so nothing was booked, charged or sent. A real guest would now have {room.name} for {count} nights from {long(from)}.</p>
        <p>{journey}</p>
        <button className="btn" type="button" onClick={() => { setDone(false); clear(); }}>Start again</button>
      </section>
    );
  }

  return (
    <section className="wrap band peach">
      <h1 tabIndex={-1}>Pick your nights</h1>
      <form className="book" onSubmit={submit}>
        <div>
          <fieldset className="pick-room">
            <legend>Room</legend>
            {ROOMS.map((r) => (
              <label key={r.id}><input type="radio" name="room" checked={r.id === id} onChange={() => pickRoom(r.id)} /><span><b>{r.name}</b>From £{r.week}</span></label>
            ))}
          </fieldset>

          <div className="cal-head">
            <h2 aria-live="polite">{format(first, { month: "long", year: "numeric" })}</h2>
            <button type="button" onClick={() => setMonth(month - 1)} disabled={month === 0} aria-label="Previous month">Back</button>
            <button type="button" onClick={() => setMonth(month + 1)} disabled={month === MONTHS_AHEAD} aria-label="Next month">Next</button>
          </div>
          <div className="cal" role="group" aria-label="Choose your dates">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} aria-hidden="true">{d}</span>)}
            {Array.from({ length }, (_, i) => first + i).map((d) => {
              const end = d === from || d === to, inside = from !== null && to !== null && d > from && d < to;
              const label = `${long(d)}${d === from ? ", arriving" : d === to ? ", leaving" : ""}${open(d) ? (walkIn(d) ? ", arrive on foot" : ", arrive by boat") : ", not available"}`;
              return (
                <button key={d} type="button" style={d === first ? { gridColumnStart: lead + 1 } : undefined} className={end ? "end" : inside ? "inside" : ""} aria-pressed={end || inside} aria-label={label} disabled={!open(d) && !end && !inside} onClick={() => pick(d)}>
                  {d - first + 1}{d >= day && walkIn(d) && <i />}
                </button>
              );
            })}
          </div>
          <p className="cal-key"><i /> You can walk over that afternoon. Stays are {MIN_NIGHTS} to {MAX_NIGHTS} nights.</p>
        </div>

        <div className="slip">
          <h2>{room.name}</h2>
          <div aria-live="polite">
            {from === null && <p>Choose the day you arrive.</p>}
            {from !== null && <p><b>{long(from)}</b>{to === null ? ". Now choose the day you leave." : <> to <b>{long(to)}</b></>}</p>}
            {from !== null && <p>{journey}</p>}
            {count > 0 && <p className="cost">£{price(room, from!, to!).toLocaleString("en-GB")}<span>{count} nights, breakfast included</span></p>}
          </div>
          <label>Guests
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{Array.from({ length: room.sleeps }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
          </label>
          <label>Your first name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} autoComplete="given-name" /></label>
          <button className="btn" disabled={!count}>{count ? "Finish the demo booking" : "Choose dates first"}</button>
          <small>Nothing you type here leaves your browser.</small>
        </div>
      </form>
    </section>
  );
}
