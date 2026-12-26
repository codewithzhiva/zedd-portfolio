import { useState } from "react";
import { clock } from "../lib/overlap";
import { DRY_BELOW, crossings, height } from "./tide";

// hour, sky overhead, sky at the horizon
const SKY: [number, string, string][] = [
  [0, "#0f2430", "#1f4048"], [5, "#27404f", "#c98b80"], [7, "#a5c6c6", "#f6cdb2"], [12, "#8fc0c6", "#e2efe8"],
  [17, "#a9c4c2", "#f6cdb2"], [19, "#454763", "#f2a58c"], [21, "#16303a", "#4a5f68"], [24, "#0f2430", "#1f4048"],
];
const mix = (a: string, b: string, t: number) =>
  `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join(" ")})`;

function sky(hour: number) {
  const i = SKY.findIndex(([h]) => h > hour), [a, b] = [SKY[i - 1], SKY[i]];
  const t = (hour - a[0]) / (b[0] - a[0]);
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

const STARS = Array.from({ length: 46 }, (_, i) => [(i * 397) % 1440, (i * 211) % 430, 1 + (i % 3) * 0.6]);
const STONES = Array.from({ length: 23 }, (_, i) => i * 47 - 20);
const wave = (y: number) => `M0 ${y}${Array.from({ length: 18 }, () => "q20 -7 40 0t40 0").join("")}V800H0z`;

/** The house at any minute of today: the sky, the lamps and the water all follow the clock. */
export function Shore({ day }: { day: number }) {
  const [minute, setMinute] = useState(19 * 60 + 10);
  const hour = minute / 60, level = height(day, minute), dry = level < DRY_BELOW;
  const [top, low] = sky(hour), light = hour >= 6 && hour < 18, lamps = hour < 7 || hour >= 17.5;
  const y = 760 - level * 55;
  const curve = Array.from({ length: 73 }, (_, i) => `${i * 20} ${92 - height(day, i * 20) * 21}`).join("L");
  const next = crossings(day).find(([, end]) => end > minute);

  return (
    <section className={`shore ${light ? "light" : "dark"}`}>
      <div className="stage">
      <svg className="scene" viewBox="0 0 1440 714" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <defs><linearGradient id="sky" x2="0" y2="1"><stop offset=".45" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient></defs>
        <path fill="url(#sky)" d="M0-400h1440V560H0z" /><path fill={top} d="M0-400h1440V2H0z" />
        <g fill="#fff4dc" opacity={hour < 5 || hour > 20 ? 0.9 : 0}>{STARS.map(([x, sy, r]) => <circle key={x} cx={x} cy={sy} r={r} />)}</g>
        <circle cx={300 + ((hour + 18) % 24) * 48} cy={560 - Math.sin((((hour + 18) % 12) / 12) * Math.PI) * 330} r="52" fill={hour >= 6 && hour < 18 ? "#fff4dc" : "#e9dfcf"} />
        <path fill={light ? "#8fa99b" : "#2b4a4b"} d="M0 540q190-90 420-34t470-28 550-20v140H0z" />
        <path fill={light ? "#5b8a84" : "#274f50"} d="M0 556h1440v260H0z" />
        <path fill={light ? "#dcbf95" : "#8a775f"} d="M0 640q420-26 900-4t540 16v160H0z" />
        {STONES.map((x, i) => <path key={x} fill={light ? "#7d6f5c" : "#51483d"} d={`M${x} ${662 + (i % 2) * 3}q4-10 18-10t18 10v5h-36z`} />)}
        <path stroke="#4d2418" strokeWidth="13" d="M1064 520v210M1160 520v210M1262 520v210M1362 520v210" />
        <path stroke="#4d2418" strokeWidth="6" d="M1064 640l96-90M1262 550l100 90M1018 520v150M1044 520v150M1018 548h26M1018 576h26M1018 604h26M1018 632h26" />
        <path fill="#6d3423" d="M1006 508h404v17h-404z" />
        <path fill={light ? "#f7efe0" : "#d9cfc2"} d="M1050 272h232v236h-232z" /><path fill={light ? "#cdbfa6" : "#a1947f"} d="M1282 272l86 38v198h-86z" />
        <path fill="#a8452f" d="M1022 276l144-104 144 104 84 40-84-18h-288z" /><path fill="#6d3423" d="M1226 172h26v60h-26z" />
        <path fill={lamps ? "#ffd27a" : "#5b8a84"} d="M1080 306h44v58h-44zM1144 306h44v58h-44zM1208 306h44v58h-44zM1080 404h44v58h-44zM1208 404h44v58h-44zM1306 340h36v52h-36z" />
        <path fill={lamps ? "#f0b04f" : "#1c3a34"} d="M1144 400h44v108h-44z" />
        <path fill={light ? "#3c6b66" : "#1b4144"} opacity=".9" d={wave(y)} />
        {lamps && <path stroke="#ffd27a" strokeWidth="5" opacity=".6" d={`M1080 ${y + 22}h100M1112 ${y + 42}h120M1090 ${y + 62}h70`} />}
      </svg>
      <h1 className="wrap" tabIndex={-1}>Sleep above the tide</h1>
      </div>
      <div className="wrap tidebar">
        <div className="pitch">
          <p>Three rooms on stilts in Sallow Sound. Walk over when the water's out. Take the boat when it isn't.</p>
          <a className="btn" href="#/book">Check dates</a>
        </div>
        <p className="now" aria-live="polite"><b>{clock(minute)}</b> {dry ? "The causeway is dry. Walk over." : next ? `The sea's in. You can walk from ${clock(next[0])}.` : "The sea's in for the night. We'll fetch you by boat."}</p>
        <div className="curve">
          <svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#5b8a84" d={`M0 100L${curve}L1440 100z`} />
            {crossings(day).map(([a, b]) => <path key={a} fill="#ffd27a" d={`M${a} 88H${b}V100H${a}z`} />)}
          </svg>
          <i style={{ left: `${minute / 14.4}%` }} aria-hidden="true" />
          <input type="range" min={0} max={1430} step={10} value={minute} aria-label="Time of day" aria-valuetext={`${clock(minute)}, water ${level.toFixed(1)} metres`} onChange={(e) => setMinute(Number(e.target.value))} />
        </div>
        <div className="hint"><span>Drag through today</span><span><i /> Dry causeway</span></div>
      </div>
    </section>
  );
}
