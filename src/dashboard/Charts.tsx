import { useEffect, useRef, useState, type ReactNode } from "react";
import { format } from "../lib/days";
import { ticks, type Bucket } from "./data";
import { short, usd } from "./money";

const LEFT = 52, RIGHT = 14, TOP = 12, FOOT = 28;
const date = (d: number) => format(d, { day: "numeric", month: "short" }, "en-US");
const range = (b: Bucket) => (b.from === b.to ? date(b.from) : `${date(b.from)} to ${date(b.to)}`);

interface PlotProps {
  label: string;
  height: number;
  count: number;
  scale: number[];
  xLabel: (i: number) => string;
  /** Lines sit on points across the full width. Columns sit in the middle of equal bands. */
  banded?: boolean;
  tip: (i: number) => ReactNode;
  children: (x: (i: number) => number, y: (v: number) => number, hover: number | null, band: number) => ReactNode;
}

/** Axes, grid, crosshair and tooltip shared by both charts. Arrow keys work like the pointer. */
function Plot({ label, height, count, scale, xLabel, banded, tip, children }: PlotProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setHover] = useState<number | null>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const hover = active === null ? null : Math.min(active, count - 1);
  const inner = width - LEFT - RIGHT, band = inner / (banded ? count : Math.max(1, count - 1));
  const low = scale[0], high = scale[scale.length - 1];
  const x = (i: number) => LEFT + band * (banded ? i + 0.5 : i);
  const y = (v: number) => TOP + ((high - v) / (high - low)) * (height - TOP - FOOT);
  const every = Math.ceil(count / Math.max(2, Math.floor(inner / 84)));

  return (
    <div
      className="plot" ref={box} tabIndex={0} role="group" aria-label={`${label}. Use the left and right arrow keys to read values.`}
      onPointerMove={(e) => { const at = (e.clientX - box.current!.getBoundingClientRect().left - LEFT) / band; setHover(Math.max(0, Math.min(count - 1, banded ? Math.floor(at) : Math.round(at)))); }}
      onPointerLeave={() => setHover(null)}
      onBlur={() => setHover(null)}
      onKeyDown={(e) => {
        const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (move) { e.preventDefault(); setHover(Math.max(0, Math.min(count - 1, (hover ?? (move > 0 ? -1 : count)) + move))); }
        if (e.key === "Escape") setHover(null);
      }}
    >
      <svg width={width} height={height} aria-hidden="true">
        {scale.map((v) => <g key={v}><path className={v === 0 ? "zero" : "grid"} d={`M${LEFT} ${y(v)}H${width - RIGHT}`} /><text x={LEFT - 10} y={y(v) + 5} textAnchor="end">{short(v)}</text></g>)}
        {Array.from({ length: count }, (_, i) => i).filter((i) => i % every === 0 && x(i) < width - 26).map((i) => <text key={i} x={x(i)} y={height - 6} textAnchor={banded || i ? "middle" : "start"}>{xLabel(i)}</text>)}
        {hover !== null && <path className="hair" d={`M${x(hover)} ${TOP}V${height - FOOT}`} />}
        {children(x, y, hover, band)}
      </svg>
      <div className="tip" role="status" hidden={hover === null} style={hover === null ? undefined : { left: Math.max(0, Math.min(width - 190, x(hover) + (x(hover) > width / 2 ? -204 : 14))) }}>
        {hover !== null && tip(hover)}
      </div>
    </div>
  );
}

export function BalanceChart({ points }: { points: { day: number; balance: number }[] }) {
  const values = points.map((p) => p.balance), lowest = values.indexOf(Math.min(...values)), last = points.length - 1;
  return (
    <Plot label="Balance at the end of each day" height={300} count={points.length} scale={ticks(Math.min(0, ...values), Math.max(...values))} xLabel={(i) => date(points[i].day)}
      tip={(i) => <><b>{usd(points[i].balance)}</b><span>{date(points[i].day)}</span></>}>
      {(x, y, hover) => (
        <>
          <path className="wash" d={`M${points.map((p, i) => `${x(i)} ${y(p.balance)}`).join("L")}V${y(0)}H${x(0)}z`} />
          <path className="line" d={`M${points.map((p, i) => `${x(i)} ${y(p.balance)}`).join("L")}`} />
          {lowest !== last && <><circle className="dot" cx={x(lowest)} cy={y(values[lowest])} r="5" /><text className="mark" x={x(lowest)} y={y(values[lowest]) + 24} textAnchor={x(lowest) < 130 ? "start" : lowest > last * 0.85 ? "end" : "middle"}>Lowest {usd(values[lowest], true)}</text></>}
          <circle className="dot" cx={x(last)} cy={y(values[last])} r="5" />
          {hover !== null && <circle className="dot" cx={x(hover)} cy={y(values[hover])} r="6" />}
        </>
      )}
    </Plot>
  );
}

export function FlowChart({ data }: { data: Bucket[] }) {
  // a bar from zero, square at the baseline and rounded at the far end
  const bar = (cx: number, w: number, zero: number, end: number) => {
    const up = end < zero, r = Math.min(4, w / 2, Math.abs(end - zero)), s = up ? 1 : -1;
    return `M${cx - w / 2} ${zero}V${end + r * s}q0 ${-r * s} ${r} ${-r * s}h${w - 2 * r}q${r} 0 ${r} ${r * s}V${zero}z`;
  };
  return (
    <Plot label="Money in and money out" banded height={400} count={data.length} scale={ticks(-Math.max(...data.map((b) => b.out)), Math.max(...data.map((b) => b.in)))}
      xLabel={(i) => (data[i].to - data[i].from > 7 ? format(data[i].from, { month: "short" }, "en-US") : date(data[i].from))}
      tip={(i) => <><b><i className="in" />{usd(data[i].in)}</b><span>in</span><b><i className="out" />{usd(data[i].out)}</b><span>out</span><span className="when">{range(data[i])}</span></>}>
      {(x, y, hover, band) => data.map((b, i) => {
        const w = Math.max(2, Math.min(24, band - 2));
        return <g key={b.from} opacity={hover === null || hover === i ? 1 : 0.45}>{b.in > 0 && <path className="in" d={bar(x(i), w, y(0) - 1, y(b.in))} />}{b.out > 0 && <path className="out" d={bar(x(i), w, y(0) + 1, y(-b.out))} />}</g>;
      })}
    </Plot>
  );
}

/** The same numbers as both charts, for anyone who would rather read than hover. */
export const FlowTable = ({ data }: { data: Bucket[] }) => (
  <details className="as-table">
    <summary>Show these charts as a table</summary>
    <div className="scroll" tabIndex={0} role="region" aria-label="Chart data">
      <table>
        <thead><tr><th scope="col">Period</th><th scope="col" className="n">In</th><th scope="col" className="n">Out</th><th scope="col" className="n">Closing balance</th></tr></thead>
        <tbody>{data.map((b) => <tr key={b.from}><th scope="row">{range(b)}</th><td className="n">{usd(b.in)}</td><td className="n">{usd(b.out)}</td><td className="n">{usd(b.balance)}</td></tr>)}</tbody>
      </table>
    </div>
  </details>
);
