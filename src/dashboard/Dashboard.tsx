import { useEffect, useMemo, useState } from "react";
import { DemoBar } from "../components/DemoBar";
import { format, fromISO, toISO, today } from "../lib/days";
import { BalanceChart, FlowChart, FlowTable } from "./Charts";
import { HISTORY, balanceOn, between, buckets, daily, load, moneyIn, moneyOut, spending, toCSV, type Mode, type Txn } from "./data";
import { usd } from "./money";

const PRESETS = [["7 days", 7], ["30 days", 30], ["90 days", 90], ["12 months", HISTORY]] as const;
const MODES: [Mode, string][] = [["live", "Normal"], ["loading", "Loading"], ["empty", "Empty"], ["error", "Error"]];
const PAGE = 12;
type Sort = "day" | "cents";

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/csv;charset=utf-8" })); // the mark makes Excel read accents
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Transactions({ txns, from, to, category, setCategory }: { txns: Txn[]; from: number; to: number; category: string; setCategory: (c: string) => void }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [sort, setSort] = useState<Sort>("day");
  const [down, setDown] = useState(true);
  const [shown, setShown] = useState(PAGE);

  const words = search.trim().toLowerCase();
  const rows = txns
    .filter((t) => (kind === "all" || (kind === "in") === t.cents > 0) && (!category || t.category === category) && (!words || `${t.name} ${t.category}`.toLowerCase().includes(words)))
    .sort((a, b) => (down ? -1 : 1) * (a[sort] - b[sort] || a.id.localeCompare(b.id, "en", { numeric: true })));
  useEffect(() => setShown(PAGE), [search, kind, category, from, to]);

  const clear = () => { setSearch(""); setKind("all"); setCategory(""); };
  const by = (s: Sort) => { setDown(s === sort ? !down : true); setSort(s); };
  const header = (s: Sort, text: string) => (
    <th scope="col" className={s === "cents" ? "n" : ""} aria-sort={sort === s ? (down ? "descending" : "ascending") : undefined}>
      <button type="button" onClick={() => by(s)}>{text}<span aria-hidden="true">{sort === s ? (down ? " ↓" : " ↑") : " ↕"}</span></button>
    </th>
  );

  return (
    <section className="txns">
      <div className="head">
        <h2>Transactions</h2>
        <p role="status">{rows.length === txns.length ? `${rows.length} in this period` : `${rows.length} of ${txns.length} in this period`}</p>
        <button type="button" className="btn" disabled={!rows.length} onClick={() => download(`rook-lane-${toISO(from)}-to-${toISO(to)}.csv`, toCSV(rows))}>Export CSV</button>
      </div>
      <div className="tools">
        <label>Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or category" /></label>
        <label>Show<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="all">In and out</option><option value="in">Money in</option><option value="out">Money out</option></select></label>
        <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{[...new Set([...txns.map((t) => t.category), ...(category ? [category] : [])])].sort().map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      {rows.length ? (
        <>
          <table>
            <thead><tr>{header("day", "Date")}<th scope="col">Description</th><th scope="col">Category</th><th scope="col">Status</th>{header("cents", "Amount")}</tr></thead>
            <tbody>
              {rows.slice(0, shown).map((t) => (
                <tr key={t.id}><td>{format(t.day, { day: "numeric", month: "short", year: "numeric" }, "en-US")}</td><td><b>{t.name}</b></td><td>{t.category}</td><td>{t.pending ? "Pending" : "Cleared"}</td><td className="n">{t.cents > 0 && "+"}{usd(t.cents)}</td></tr>
              ))}
            </tbody>
          </table>
          {rows.length > shown && <button type="button" className="btn plain" onClick={() => setShown(shown + PAGE * 2)}>Show {Math.min(PAGE * 2, rows.length - shown)} more</button>}
        </>
      ) : (
        <div className="none"><h3>Nothing matches</h3><p>No transactions in this period fit those filters.</p><button type="button" className="btn" onClick={clear}>Clear filters</button></div>
      )}
    </section>
  );
}

export function Dashboard() {
  const [now] = useState(() => today());
  const [mode, setMode] = useState<Mode>("live");
  const [attempt, setAttempt] = useState(0);
  const [txns, setTxns] = useState<Txn[] | null>(null);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const [from, setFrom] = useState(now - 89);
  const [to, setTo] = useState(now);
  const [category, setCategory] = useState("");

  useEffect(() => {
    const stop = new AbortController();
    setBusy(true);
    setFailed(false);
    load(mode, now, stop.signal).then(setTxns, () => setFailed(true)).finally(() => setBusy(false));
    return () => stop.abort();
  }, [mode, attempt, now]);

  const start = now - HISTORY + 1;
  const view = useMemo(() => {
    if (!txns?.length) return null;
    const inside = between(txns, from, to);
    return { inside, closing: balanceOn(txns, to), in: moneyIn(inside), out: moneyOut(inside), flow: buckets(txns, from, to), days: daily(txns, from, to), spent: spending(inside) };
  }, [txns, from, to]);

  // an unfinished or out-of-range date is ignored, and the two ends can never cross
  const setDate = (iso: string, set: (d: number) => void, min: number, max: number) => { const d = fromISO(iso); if (d >= min && d <= max) set(d); };
  const most = view?.spent[0]?.cents ?? 1;

  return (
    <>
      <DemoBar>Rook Lane Coffee is fictional, and every number here is sample data.</DemoBar>
      <header className="wrap top">
        <b className="name">Rook Lane Coffee</b>
        <fieldset className="seg modes"><legend>Preview a state</legend>{MODES.map(([m, text]) => <label key={m}><input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} /><span>{text}</span></label>)}</fieldset>
      </header>

      <main className="wrap" aria-busy={busy}>
        <h1 className="sr">Cash dashboard</h1>
        {failed ? (
          <div className="none tall" role="alert"><h2>We couldn't reach the bank</h2><p>Your accounts are fine. The connection timed out before any numbers arrived.</p><button type="button" className="btn" onClick={() => { setMode("live"); setAttempt(attempt + 1); }}>Try again</button></div>
        ) : !txns || (busy && !txns.length) ? (
          <div className="bones"><p role="status">Loading your accounts</p><i /><i /><i /></div>
        ) : !view ? (
          <div className="none tall"><h2>No transactions yet</h2><p>Once your bank is connected, money in and out will show up here, usually within a day.</p><button type="button" className="btn" onClick={() => setMode("live")}>Load the sample data</button></div>
        ) : (
          <div className={busy ? "stale" : ""}>
            <div className="period">
              <fieldset className="seg"><legend>Period</legend>{PRESETS.map(([text, n]) => <label key={n}><input type="radio" name="period" checked={to === now && from === now - n + 1} onChange={() => { setFrom(now - n + 1); setTo(now); }} /><span>{text}</span></label>)}</fieldset>
              <div className="dates">
              <label>From<input type="date" value={toISO(from)} min={toISO(start)} max={toISO(to)} onChange={(e) => setDate(e.target.value, setFrom, start, to)} /></label>
              <label>To<input type="date" value={toISO(to)} min={toISO(from)} max={toISO(now)} onChange={(e) => setDate(e.target.value, setTo, from, now)} /></label>
              </div>
            </div>

            <div className="lead">
              <div><p>{to === now ? "In the bank today" : `In the bank on ${format(to, { day: "numeric", month: "long" }, "en-US")}`}</p><p className="hero">{usd(view.closing, true)}</p></div>
              <dl>
                <div><dt>Money in</dt><dd>{usd(view.in, true)}</dd></div>
                <div><dt>Money out</dt><dd>{usd(view.out, true)}</dd></div>
                <div><dt>{view.in >= view.out ? "Up by" : "Down by"}</dt><dd>{usd(Math.abs(view.in - view.out), true)}</dd></div>
              </dl>
            </div>

            <section><h2>Balance</h2><BalanceChart points={view.days} /></section>
            <div className="pair">
              <section>
                <div className="head"><h2>In and out</h2><p className="legend"><i className="in" /> In <i className="out" /> Out</p></div>
                <FlowChart data={view.flow} />
              </section>
              <section>
                <h2>Where it went</h2>
                {view.spent.length ? (
                  <ul className="spent">
                    {view.spent.map((s) => (
                      <li key={s.category}><button type="button" aria-pressed={category === s.category} onClick={() => setCategory(category === s.category ? "" : s.category)}><span>{s.category}</span><span>{usd(s.cents, true)}</span><i style={{ width: `${(s.cents / most) * 100}%` }} /></button></li>
                    ))}
                  </ul>
                ) : <p>Nothing was spent in this period.</p>}
                <p className="tiny">Choose a category to filter the transactions below.</p>
              </section>
            </div>
            <FlowTable data={view.flow} />
            <Transactions txns={view.inside} from={from} to={to} category={category} setCategory={setCategory} />
          </div>
        )}
      </main>
      <footer className="wrap">Designed and built by <a href="/">Shiva Roopan</a>. Balances include pending payments.</footer>
    </>
  );
}
