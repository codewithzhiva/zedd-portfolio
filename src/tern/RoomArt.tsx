import type { RoomId } from "./stay";

const Bed = ({ x, y, cover }: { x: number; y: number; cover: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path fill="#6d3423" d="M0-70h16V70H0zM250 0h14v70h-14z" /><path fill="#4d2418" d="M8 42h250v14H8z" />
    <path fill="#f7efe0" d="M16 4h238v40H16z" /><path fill="#fff" d="M22-14q34-12 62 0v22H22z" /><path fill={cover} d="M100-6h154q6 0 6 8v44H100z" />
  </g>
);
const Sea = () => (
  <><path fill="#f6cdb2" d="M0 0h600v400H0z" /><circle cx="410" cy="150" r="34" fill="#fff4dc" /><path fill="#8fa99b" d="M0 190q160-50 330-14t270-10v60H0z" /><path fill="#3c6b66" d="M0 206h600v200H0z" /><path stroke="#f8e2c4" strokeWidth="4" opacity=".6" d="M370 226h90M385 244h60" /></>
);
const FRAME: Record<RoomId, string> = {
  low: "M70 90h170v130H70z",
  gable: "M300 44L430 220H170z",
  lamp: "M20 60h170v190H20zM206 60h188v190H206zM410 60h170v190H410z",
};

/** Each room drawn around its own window. */
export const RoomArt = ({ id }: { id: RoomId }) => (
  <svg className="room-art" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <clipPath id={`w-${id}`}><path d={FRAME[id]} /></clipPath>
    <path fill={{ low: "#1c3a34", gable: "#a8452f", lamp: "#e3a24a" }[id]} d="M0 0h600v420H0z" />
    {id === "gable" && <path fill="#8a3524" d="M0 0h270L0 330zM600 0H330l270 330z" />}
    <g clipPath={`url(#w-${id})`}><Sea /></g>
    <path d={FRAME[id]} fill="none" stroke="#f7efe0" strokeWidth="9" strokeLinejoin="round" />
    <path fill={{ low: "#6d4a35", gable: "#4d2418", lamp: "#7a4a22" }[id]} d="M0 330h600v90H0z" />
    {id === "low" && <><ellipse cx="150" cy="376" rx="92" ry="25" fill="#f7efe0" /><ellipse cx="150" cy="376" rx="80" ry="19" fill="#3c6b66" /><path stroke="#cfe5dc" strokeWidth="4" d="M112 372h46M138 384h50" /><path fill="#10261f" d="M262 200h30V0h-20v180h-10z" /><Bed x={318} y={290} cover="#f2b8a0" /></>}
    {id === "gable" && <><Bed x={300} y={290} cover="#8fa99b" /><path fill="#6d3423" d="M48 300h150v12H48zM60 312h10v44H60zM178 312h10v44h-10z" /><path fill="#ffd27a" d="M96 262h44l12 26H84z" /><path fill="#f7efe0" d="M115 288h6v12h-6z" /></>}
    {id === "lamp" && <><Bed x={300} y={290} cover="#1c3a34" /><path fill="#10261f" d="M126 170h12v186h-12zM96 350h72v12H96z" /><path fill="#ffd27a" d="M92 108h80v64H92z" /><path fill="#10261f" d="M84 100l48-28 48 28v10H84zM84 170h96v10H84z" /></>}
  </svg>
);
