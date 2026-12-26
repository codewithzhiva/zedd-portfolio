import { memo } from "react";

// The Bengaluru rooftops are generated once from a fixed seed, so both skins match exactly.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function buildTown(): string {
  let far = "", near = "", windows = "";
  for (let x = -20; x < 1460; ) {
    const w = 60 + random() * 90, h = 80 + random() * 70;
    far += `<path fill="#4a2358" d="M${x} ${300 - h}h${w}v${h}H${x}z"/>`;
    x += w;
  }
  for (let x = -10; x < 1460; ) {
    const w = 110 + random() * 90, h = 56 + random() * 50, y = 300 - h;
    if (random() > 0.4) near += `<path fill="#1a1026" d="M${x + 22} ${y - 12}h5v14h-5zM${x + 48} ${y - 12}h5v14h-5zM${x + 18} ${y - 34}q0-7 7-7h26q7 0 7 7v24h-40z"/>`;
    near += `<path fill="#1a1026" d="M${x} ${y}h${w}v${h}H${x}z"/>`;
    for (let i = 0; i < Math.floor((w - 30) / 32); i++) windows += `<rect x="${x + 18 + i * 32}" y="${y + 20}" width="16" height="22" fill="${random() < 0.5 ? "#ffd27a" : "#352347"}"/>`;
    x += w + 3;
  }
  const palm = (x: number, s: number) =>
    `<g transform="translate(${x} 300) scale(${s})"><path fill="#1a1026" d="M-4 0Q4-60 0-120h7Q12-60 6 0z"/>${[-160, -125, -90, -55, -20, 15, 165]
      .map((a) => `<path fill="#1a1026" d="M3-120q30-22 62 6-34-8-62-6z" transform="rotate(${a + 20} 3 -120)"/>`)
      .join("")}</g>`;
  return far + palm(560, 1.5) + palm(615, 1.15) + near + windows;
}
const TOWN = { __html: buildTown() };

const Board = ({ agency }: { agency: string }) => (
  <svg viewBox="0 0 640 500">
    <path fill="#0f0918" d="M90 380h16v120H90zM312 380h16v120h-16zM534 380h16v120h-16z" />
    <path fill="#0f0918" d="M100 392l216 100-6 8L96 402zM544 392L328 492l6 8 214-98z" />
    <path fill="#0f0918" d="M0 26h640v362H0z" />
    <g className="paint">
      <path fill="#1c3a34" d="M10 36h620v342H10z" />
      <svg x="300" y="92" width="330" height="286" viewBox="0 60 600 520" preserveAspectRatio="xMidYMid slice">
        <path fill="#f2b8a0" d="M0 0h600v600H0z" />
        <path fill="#f6cdb2" d="M0 190h600v400H0z" />
        <circle cx="440" cy="190" r="56" fill="#fff4dc" />
        <path fill="#8fa99b" d="M0 300q120-60 260-20t340-40v360H0z" />
        <path fill="#3c6b66" d="M0 390h600v220H0z" />
        <path stroke="#f8e2c4" strokeWidth="6" opacity=".6" d="M380 430h170M400 466h180M390 502h110" />
        <path fill="#f7efe0" d="M90 222h180v190H90z" />
        <path fill="#cdbfa6" d="M270 222l70 30v160h-70z" />
        <path fill="#a8452f" d="M70 224l110-76 110 76 66 30-66-14H70z" />
        <path fill="#ffd27a" d="M116 250h34v46h-34zM168 250h34v46h-34zM220 250h28v46h-28zM116 324h34v46h-34zM168 324h34v88h-34zM220 324h28v46h-28z" />
        <path fill="#6d3423" d="M60 412h300v14H60z" />
        <path stroke="#4d2418" strokeWidth="10" d="M96 426v174M186 426v174M276 426v174M340 426v174" />
      </svg>
      <path fill="#ffd27a" d="M118 6h44l-10 18h-24zM298 6h44l-10 18h-24zM478 6h44l-10 18h-24z" />
    </g>
    <g className="ink">
      <path fill="#fff" d="M10 36h620v342H10zM300 92h330v286H300zM118 6h44l-10 18h-24zM298 6h44l-10 18h-24zM478 6h44l-10 18h-24z" />
      <path d="M300 92l330 286M630 92L300 378M10 92h620" stroke="#f0145a" strokeWidth="1.5" />
    </g>
    <text x="34" y="73" fontSize="23" fontWeight="600" fill="#f3eee2">Tern House, by {agency.trim() || "your agency"}</text>
    <g fontFamily="Gloock, Georgia, serif" fontSize="59">
      <text className="big" fill="#f3eee2" x="32" y="186">Sleep</text>
      <text className="big" fill="#f3eee2" x="32" y="242">above</text>
      <text className="big" fill="#f3eee2" x="32" y="298">the tide</text>
    </g>
    <path fill="#ffd27a" d="M34 324h140v38H34z" />
    <text x="56" y="349" fontSize="19" fontWeight="600" fill="#1a1026">Check dates</text>
  </svg>
);

/** One drawing, two skins: "day" is the design file, "night" is the finished site. */
export const Scene = memo(({ skin, agency }: { skin: "day" | "night"; agency: string }) => (
  <div className={`skin ${skin}`} aria-hidden="true">
    <div className="bar wrap">
      <span>Shiva Roopan</span>
      <span className="nav"><span>Work</span><span>Prices</span><span>Start a project</span></span>
    </div>
    <div className="wrap words">
      <div className="title">You design it by day.<br />I ship it by night.</div>
      <p className="say">White-label development for agencies with more signed work than developers.</p>
    </div>
    <div className="moon" />
    <svg className="town" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={TOWN} />
    <div className="board"><Board agency={agency} /></div>
  </div>
));
Scene.displayName = "Scene";
