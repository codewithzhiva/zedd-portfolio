import { useEffect, useRef, useState } from "react";
import { DemoBar } from "../components/DemoBar";
import { format, today } from "../lib/days";
import { clock } from "../lib/overlap";
import { Book } from "./Book";
import { RoomArt } from "./RoomArt";
import { Shore } from "./Shore";
import { ROOMS } from "./stay";
import { crossings, walkIn } from "./tide";

const PAGES = { "": "Home", rooms: "Rooms", tides: "Tides", book: "Book" };
type Page = keyof typeof PAGES;

function read(): { page: Page; room?: string } {
  const [page, room] = location.hash.replace(/^#\/?/, "").split("/");
  return { page: page in PAGES ? (page as Page) : "", room };
}

const Home = ({ day }: { day: number }) => (
  <>
    <Shore day={day} />
    <section className="wrap band intro">
      <h2>The front door moves twice a day</h2>
      <div>
        <p className="big">At low water, a stone causeway joins us to the shore. Six hours later it's under two metres of sea, and we're an island with a kettle.</p>
        <p>There's no road noise, no neighbours and nothing to be on time for except the tide. Breakfast comes to your room in a tin box.</p>
      </div>
    </section>
    <section className="wrap band peach">
      <h2>Three rooms, three windows</h2>
      <ul className="trio">
        {ROOMS.map((r) => <li key={r.id}><a href={`#/book/${r.id}`}><RoomArt id={r.id} /><b>{r.name}</b><span>{r.line}</span><span>From £{r.week} a night</span></a></li>)}
      </ul>
    </section>
    <section className="wrap band sea">
      <h2>Getting here</h2>
      <dl className="ways">
        <div><dt>On foot</dt><dd>Twelve minutes over the stones at low water. Bring shoes you don't love.</dd></div>
        <div><dt>By boat</dt><dd>Ten minutes from Sallow Quay. We'll be the ones waving.</dd></div>
        <div><dt>With luggage</dt><dd>Leave it at the quay office. It arrives before you do.</dd></div>
      </dl>
      <a className="btn" href="#/tides">See the crossing times</a>
    </section>
  </>
);

const Rooms = () => (
  <section className="wrap band peach rooms">
    <h1 tabIndex={-1}>The rooms</h1>
    {ROOMS.map((r) => (
      <article key={r.id}>
        <RoomArt id={r.id} />
        <div>
          <h2>{r.name}</h2>
          <p className="big">{r.about}</p>
          <ul>{r.has.map((h) => <li key={h}>{h}</li>)}</ul>
          <p>Sleeps {r.sleeps}. £{r.week} a night, £{r.weekend} on Friday and Saturday, with breakfast.</p>
          <a className="btn" href={`#/book/${r.id}`}>Check dates for {r.name}</a>
        </div>
      </article>
    ))}
  </section>
);

const Tides = ({ day }: { day: number }) => (
  <section className="wrap band sea">
    <h1 tabIndex={-1}>When you can walk over</h1>
    <p className="big">Yellow is dry. Start early in a yellow stretch, and never race the water back.</p>
    <table className="tides">
      <thead><tr><th scope="col">Day</th><th scope="col">Midnight to midnight</th><th scope="col">Dry between</th><th scope="col">Arriving 2 to 8 pm</th></tr></thead>
      <tbody>
        {Array.from({ length: 14 }, (_, i) => day + i).map((d) => (
          <tr key={d}>
            <th scope="row">{d === day ? "Today" : format(d, { weekday: "short", day: "numeric", month: "short" })}</th>
            <td><div className="dry" aria-hidden="true">{crossings(d).map(([a, b]) => <i key={a} style={{ left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%` }} />)}</div></td>
            <td>{crossings(d).map(([a, b]) => <span key={a}>{clock(a)} to {clock(b)}</span>)}</td>
            <td>{walkIn(d) ? "On foot" : "By boat"}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p>These times are invented for a place that doesn't exist. Please don't cross anything with them.</p>
  </section>
);

export function Site() {
  const [route, setRoute] = useState(read);
  const main = useRef<HTMLElement>(null), first = useRef(true);
  const [day] = useState(() => today());

  useEffect(() => {
    const go = () => setRoute(read());
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);

  useEffect(() => {
    document.title = `${route.page ? `${PAGES[route.page]} | ` : ""}Tern House | Concept site by Shiva Roopan`;
    if (first.current) { first.current = false; return; }
    scrollTo(0, 0);
    main.current?.querySelector("h1")?.focus({ preventScroll: true }); // tells screen readers the page changed
  }, [route]);

  return (
    <>
      <DemoBar>Tern House isn't a real place, and nothing here can be booked.</DemoBar>
      <header className="wrap top">
        <a className="mark" href="#/">Tern House</a>
        <nav aria-label="Tern House">
          {(["rooms", "tides", "book"] as const).map((p) => <a key={p} href={`#/${p}`} aria-current={route.page === p ? "page" : undefined}>{PAGES[p]}</a>)}
        </nav>
      </header>
      <main ref={main}>
        {route.page === "" && <Home day={day} />}
        {route.page === "rooms" && <Rooms />}
        {route.page === "tides" && <Tides day={day} />}
        {route.page === "book" && <Book key={route.room} day={day} start={route.room} />}
      </main>
      <footer className="wrap">
        <span className="mark">Tern House</span>
        <p>Sallow Sound, a place on no map. Designed, drawn and built by <a href="/">Shiva Roopan</a>.</p>
      </footer>
    </>
  );
}
