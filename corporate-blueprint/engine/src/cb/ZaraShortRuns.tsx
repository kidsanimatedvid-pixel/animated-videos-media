// Corporate Blueprint #012 — How Zara really makes money: short runs made close to home, more of the winners mid-season
// (Inditex Annual Report 2025: surplus 0.57% of articles sold in 2024; "short runs that are fully adapted to demand";
//  "a significant portion of our garments are manufactured in proximity markets, such as Spain, Portugal, Morocco and Türkiye";
//  10 supplier clusters; FY2025 net sales €39,864m, gross profit 58.3%)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './zara-short-runs.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const ZARA_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9€.,]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const DIM = 'rgba(244,241,234,0.6)';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (original, generic garments: no brand marks) ----------
type G = {x: number; y: number; s?: number; p?: number; col?: string; fillO?: number};
// T-shirt on a hanger (x,y = hanger hook top)
const Shirt: React.FC<G> = ({x, y, s = 1, p = 1, col = C.white, fillO = 0.9}) => {
  const k = s;
  const top = y + 30 * k;
  const d = `M${x - 22 * k} ${top} Q${x} ${top + 14 * k} ${x + 22 * k} ${top} L${x + 62 * k} ${top + 14 * k} L${x + 80 * k} ${top + 52 * k} L${x + 52 * k} ${top + 62 * k} L${x + 46 * k} ${top + 48 * k} L${x + 46 * k} ${top + 130 * k} L${x - 46 * k} ${top + 130 * k} L${x - 46 * k} ${top + 48 * k} L${x - 52 * k} ${top + 62 * k} L${x - 80 * k} ${top + 52 * k} L${x - 62 * k} ${top + 14 * k} Z`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x} ${y + 10 * k} q0 -10 8 -10 q8 0 8 8 q0 6 -8 10 L${x} ${y + 18 * k} L${x - 44 * k} ${top + 4 * k} L${x + 44 * k} ${top + 4 * k} Z`} stroke={C.gold} strokeWidth={2.5} opacity={cl(p * 3)} />
      <path d={d} stroke={col} strokeWidth={3} fill="rgba(12,23,38,0.9)" fillOpacity={fillO * cl(p * 2 - 0.8)} {...draw(p)} />
      <path d={`M${x - 30 * k} ${top + 100 * k} L${x + 30 * k} ${top + 100 * k}`} stroke={C.gold} strokeWidth={2} opacity={0.6 * cl(p * 2 - 1)} />
    </g>
  );
};
const Dress: React.FC<G> = ({x, y, s = 1, p = 1, col = C.white, fillO = 0.9}) => {
  const k = s, top = y + 30 * k;
  const d = `M${x - 18 * k} ${top} Q${x} ${top + 18 * k} ${x + 18 * k} ${top} L${x + 30 * k} ${top + 6 * k} L${x + 26 * k} ${top + 50 * k} L${x + 22 * k} ${top + 62 * k} L${x + 64 * k} ${top + 160 * k} L${x - 64 * k} ${top + 160 * k} L${x - 22 * k} ${top + 62 * k} L${x - 26 * k} ${top + 50 * k} L${x - 30 * k} ${top + 6 * k} Z`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x} ${y + 10 * k} q0 -10 8 -10 q8 0 8 8 q0 6 -8 10 L${x} ${y + 18 * k} L${x - 40 * k} ${top + 4 * k} L${x + 40 * k} ${top + 4 * k} Z`} stroke={C.gold} strokeWidth={2.5} opacity={cl(p * 3)} />
      <path d={d} stroke={col} strokeWidth={3} fill="rgba(12,23,38,0.9)" fillOpacity={fillO * cl(p * 2 - 0.8)} {...draw(p)} />
      <path d={`M${x - 22 * k} ${top + 62 * k} L${x + 22 * k} ${top + 62 * k}`} stroke={C.gold} strokeWidth={2} opacity={0.7 * cl(p * 2 - 1)} />
    </g>
  );
};
const Jacket: React.FC<G> = ({x, y, s = 1, p = 1, col = C.white, fillO = 0.9}) => {
  const k = s, top = y + 30 * k;
  const d = `M${x - 24 * k} ${top} L${x + 24 * k} ${top} L${x + 66 * k} ${top + 16 * k} L${x + 84 * k} ${top + 140 * k} L${x + 62 * k} ${top + 142 * k} L${x + 52 * k} ${top + 60 * k} L${x + 52 * k} ${top + 150 * k} L${x - 52 * k} ${top + 150 * k} L${x - 52 * k} ${top + 60 * k} L${x - 62 * k} ${top + 142 * k} L${x - 84 * k} ${top + 140 * k} L${x - 66 * k} ${top + 16 * k} Z`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x} ${y + 10 * k} q0 -10 8 -10 q8 0 8 8 q0 6 -8 10 L${x} ${y + 18 * k} L${x - 46 * k} ${top + 4 * k} L${x + 46 * k} ${top + 4 * k} Z`} stroke={C.gold} strokeWidth={2.5} opacity={cl(p * 3)} />
      <path d={d} stroke={col} strokeWidth={3} fill="rgba(12,23,38,0.9)" fillOpacity={fillO * cl(p * 2 - 0.8)} {...draw(p)} />
      <path d={`M${x - 24 * k} ${top} L${x} ${top + 64 * k} L${x + 24 * k} ${top} M${x} ${top + 64 * k} L${x} ${top + 150 * k}`} stroke={C.gold} strokeWidth={2} opacity={0.8 * cl(p * 2 - 1)} />
      {[90, 115].map((yy) => <circle key={yy} cx={x + 8 * k} cy={top + yy * k} r={3 * k} fill={C.gold} opacity={cl(p * 2 - 1)} />)}
    </g>
  );
};
// carton box (x,y = bottom-left)
const Box: React.FC<{x: number; y: number; w?: number; h?: number; o?: number; col?: string}> = ({x, y, w = 70, h = 50, o = 1, col = C.gold}) => (
  <g opacity={o} fill="none" strokeLinejoin="round">
    <rect x={x} y={y - h} width={w} height={h} rx={3} stroke={col} strokeWidth={3} fill="rgba(12,23,38,0.95)" />
    <path d={`M${x + w * 0.4} ${y - h} L${x + w * 0.4} ${y - h * 0.55} L${x + w * 0.6} ${y - h * 0.55} L${x + w * 0.6} ${y - h}`} stroke={col} strokeWidth={2} opacity={0.7} />
  </g>
);
const Rail: React.FC<{x: number; y: number; w: number; p?: number}> = ({x, y, w, p = 1}) => (
  <g fill="none" strokeLinecap="round">
    <path d={`M${x} ${y + 260} L${x} ${y} L${x + w} ${y} L${x + w} ${y + 260}`} stroke={C.line} strokeWidth={6} {...draw(p)} />
    <path d={`M${x - 24} ${y + 260} L${x + 24} ${y + 260} M${x + w - 24} ${y + 260} L${x + w + 24} ${y + 260}`} stroke={C.line} strokeWidth={6} opacity={cl(p * 2 - 1)} />
  </g>
);

// ---------- scenes ----------
// S1 · hook: "6 left over for every 1,000 sold" — a 1,000-dot grid of sold items with 6 gold leftovers, a rail of garments selling off
const GOLD6 = [77, 231, 412, 538, 706, 893];
const S1: React.FC<{tSix: number; tLeft: number}> = ({tSix, tLeft}) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.06 * Math.max(0, 1 - Math.abs(f - tSix) / 9);
  const sweep = (f * 9) % 1300 - 150; // a light wave of "sold" ticks running over the grid
  const ring = prog(f, tLeft - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="ZARA'S OWNER · 2024" at={-20} />
      <div style={{position: 'absolute', left: 66, top: 372, fontFamily: SERIF, fontSize: 250, lineHeight: 1, color: C.goldHi, transform: `scale(${pulse})`, transformOrigin: '10% 70%', textShadow: '0 0 30px rgba(243,223,169,0.35)'}}>6</div>
      <div style={{position: 'absolute', left: 205, top: 500, fontFamily: SANS, fontWeight: 700, fontSize: 64, color: C.white}}>/ 1,000</div>
      <Label x={72} y={628} w={480} align="left" size={22} color={C.white} text={'ITEMS LEFT OVER\nFOR EVERY 1,000 SOLD'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* garment rail: hangers slide right and drop off as they sell */}
        <Rail x={585} y={420} w={340} />
        {Array.from({length: 5}, (_, i) => {
          const q = ((f * 1.3 + i * 30) % 150) / 150;
          const x = 610 + q * 300;
          const drop = interpolate(q, [0.85, 1], [0, 60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const o = interpolate(q, [0, 0.08, 0.85, 1], [0, 1, 1, 0]);
          const sw = 4 * Math.sin(f / 9 + i);
          const G = [Shirt, Dress, Jacket][i % 3];
          return <g key={i} opacity={o} transform={`rotate(${sw} ${x} ${420}) translate(0 ${drop})`}><G x={x} y={412} s={0.62} /></g>;
        })}
        {/* 1,000 dots = 1,000 items sold; 6 are left over */}
        {Array.from({length: 1000}, (_, i) => {
          const c = i % 40, r = Math.floor(i / 40);
          const cx = 82 + c * 21.8, cy = 735 + r * 15.6;
          const gold = GOLD6.includes(i);
          const near = Math.max(0, 1 - Math.abs(cx + cy * 0.4 - sweep) / 90);
          if (gold) return null;
          return <circle key={i} cx={cx} cy={cy} r={4.2} fill={C.white} opacity={0.32 + 0.45 * near} />;
        })}
        {GOLD6.map((i, j) => {
          const c = i % 40, r = Math.floor(i / 40);
          const cx = 82 + c * 21.8, cy = 735 + r * 15.6;
          const b = 1 + 0.35 * Math.max(0, Math.sin(f / 6 + j));
          return (
            <g key={i} style={{filter: GLOW}}>
              <circle cx={cx} cy={cy} r={8.5 * b} fill={C.goldHi} />
              <circle cx={cx} cy={cy} r={22} stroke={C.gold} strokeWidth={3} fill="none" opacity={ring} {...draw(ring)} />
            </g>
          );
        })}
      </svg>
      <Label x={70} y={1118} w={870} align="left" size={20} color={DIM} text="1 DOT = 1 ITEM SOLD" o={1} ls={3} />
      <Source text="SURPLUS = 0.57% OF ARTICLES SOLD IN 2024 · INDITEX ANNUAL REPORT 2025 (ALL GROUP BRANDS)" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

// S2 · "isn't guessing better — it's guessing less": a forecast cone that shrinks as the horizon shortens
const S2: React.FC<{tBetter: number; tLess: number}> = ({tBetter, tLess}) => {
  const f = useCurrentFrame();
  const pDraw = prog(f, -4, 16);
  const pShrink = prog(f, tLess - 2, 16);
  const pStrike = prog(f, tBetter, 10);
  const ox = 140, oy = 800;
  const ex = interpolate(pShrink, [0, 1], [900, 420]);
  const spread = interpolate(pShrink, [0, 1], [250, 70]) * (1 + 0.04 * Math.sin(f / 8));
  return (
    <AbsoluteFill>
      <Kicker text="THE TRICK" at={-10} />
      <div style={{position: 'absolute', left: 70, top: 400, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: C.white, opacity: 1 - 0.5 * pStrike}}>GUESS BETTER</div>
      <div style={{position: 'absolute', left: 64, top: 432, width: 420 * pStrike, height: 6, background: C.gold}} />
      <div style={{position: 'absolute', left: 70, top: 480, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: C.goldHi, opacity: prog(f, tLess - 2, 10), transform: `translateY(${(1 - prog(f, tLess - 2, 10)) * 16}px)`}}>GUESS LESS</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M${ox} ${oy} L${ex} ${oy - spread} M${ox} ${oy} L${ex} ${oy + spread}`} stroke={C.gold} strokeWidth={4} fill="none" {...draw(pDraw)} />
        {[0.25, 0.5, 0.75].map((k) => (
          <path key={k} d={`M${ox} ${oy} L${ex} ${oy - spread + 2 * spread * k}`} stroke={C.line} strokeWidth={2} strokeDasharray="10 10" strokeDashoffset={-f} fill="none" opacity={pDraw} />
        ))}
        <path d={`M${ex} ${oy - spread} Q${ex + 30} ${oy} ${ex} ${oy + spread}`} stroke={C.gold} strokeWidth={3} fill="none" opacity={pDraw} />
        <line x1={ox} y1={oy} x2={ex + 10} y2={oy} stroke={C.white} strokeWidth={4} opacity={pDraw} />
        <circle cx={ox} cy={oy} r={12} fill={C.goldHi} />
        {Array.from({length: 9}, (_, i) => {
          const qx = ox + 140 + (i % 3) * 230 + 20 * Math.sin(f / 15 + i);
          const qy = oy + ((Math.floor(i / 3) - 1) * 0.55) * 250 * (qx - ox) / 760 + 10 * Math.cos(f / 12 + i);
          const inside = qx < ex - 20;
          return <text key={i} x={qx} y={qy + 14} textAnchor="middle" fontFamily={SERIF} fontSize={52} fill={C.white} opacity={(inside ? 0.7 : 0) * pDraw}>?</text>;
        })}
      </svg>
      <Label x={70} y={oy + 36} w={160} align="left" size={20} color={C.gold} text="TODAY" o={pDraw} />
      <Label x={ex - 260} y={oy + spread + 18} w={280} align="right" size={20} color={DIM} text={pShrink > 0.5 ? 'A SHORTER BET' : 'MONTHS AHEAD'} o={pDraw} />
      <Label x={70} y={1100} w={870} align="left" size={20} color={DIM} text="WIDER CONE = MORE UNCERTAINTY · ILLUSTRATIVE" o={pDraw} ls={2} />
    </AbsoluteFill>
  );
};

// S3 · proximity: HQ with Spain, Portugal, Morocco, Türkiye close by; Asian clusters farther away (dim); a van shuttles fast, a ship crawls
const S3: React.FC<{tSpain: number; tPort: number; tMor: number; tTur: number; tHome: number}> = ({tSpain, tPort, tMor, tTur, tHome}) => {
  const f = useCurrentFrame();
  const pAxis = prog(f, -4, 16);
  const hx = 150, ay = 980;
  const near = [
    {n: 'SPAIN', x: 210, y: 760, t: tSpain},
    {n: 'PORTUGAL', x: 330, y: 640, t: tPort},
    {n: 'MOROCCO', x: 380, y: 860, t: tMor},
    {n: 'TÜRKIYE', x: 470, y: 720, t: tTur},
  ];
  const far = [{x: 760, y: 640}, {x: 830, y: 720}, {x: 790, y: 820}, {x: 880, y: 880}, {x: 900, y: 650}, {x: 720, y: 900}];
  const pRing = prog(f, tHome - 4, 14);
  return (
    <AbsoluteFill>
      <Kicker text="PROXIMITY SOURCING" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* distance axis */}
        <line x1={hx} y1={ay} x2={930} y2={ay} stroke={C.line} strokeWidth={4} {...draw(pAxis)} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={hx + i * 110} y1={ay - 8} x2={hx + i * 110} y2={ay + 8} stroke={C.line} strokeWidth={3} opacity={pAxis} />)}
        {/* near zone */}
        <ellipse cx={330} cy={745} rx={215 + 25 * pRing} ry={175 + 15 * pRing} stroke={C.gold} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={f * 0.8} fill="rgba(212,175,106,0.05)" opacity={0.35 + 0.65 * pRing} />
        {/* HQ */}
        <g transform={`translate(${hx - 40} 560)`}>
          <path d="M0 70 L40 40 L80 70 L80 120 L0 120 Z M30 120 L30 92 L50 92 L50 120" stroke={C.goldHi} strokeWidth={3} fill="rgba(12,23,38,0.95)" />
        </g>
        {near.map((n, i) => {
          const p = prog(f, n.t - 3, 10);
          const q = ((f * 2.2 + i * 37) % 90) / 90; // van shuttle: quick round trips
          const tx = interpolate(q, [0, 0.5, 1], [hx, n.x, hx]), ty = interpolate(q, [0, 0.5, 1], [640, n.y, 640]);
          return (
            <g key={n.n}>
              <line x1={hx} y1={640} x2={n.x} y2={n.y} stroke={C.gold} strokeWidth={2.5} strokeDasharray="8 8" opacity={0.25 + 0.6 * p} />
              <circle cx={n.x} cy={n.y} r={14 + 6 * p} fill={p > 0.5 ? C.goldHi : 'rgba(212,175,106,0.25)'} stroke={C.gold} strokeWidth={3} style={{filter: p > 0.5 ? GLOW : undefined}} />
              <rect x={tx - 9} y={ty - 6} width={18} height={12} rx={2} fill={C.goldHi} opacity={0.4 + 0.6 * p} />
            </g>
          );
        })}
        {far.map((n, i) => (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r={12} fill="rgba(244,241,234,0.15)" stroke={DIM} strokeWidth={2} opacity={pAxis} />
          </g>
        ))}
        {/* slow ship to the far clusters */}
        {(() => {
          const q = ((f * 0.5) % 300) / 300;
          const x = interpolate(q, [0, 1], [hx + 20, 860]);
          return <path d={`M${x - 26} ${ay - 34} L${x + 26} ${ay - 34} L${x + 16} ${ay - 18} L${x - 16} ${ay - 18} Z M${x - 6} ${ay - 34} L${x - 6} ${ay - 52} L${x + 8} ${ay - 52} L${x + 8} ${ay - 34}`} stroke={DIM} strokeWidth={2.5} fill="rgba(12,23,38,0.9)" opacity={pAxis} />;
        })()}
      </svg>
      <Label x={70} y={545} w={200} align="left" size={18} color={C.goldHi} text="HQ" o={1} />
      {near.map((n) => (
        <Label key={n.n} x={n.x - 110} y={n.n === 'PORTUGAL' ? n.y - 58 : n.y + 26} w={220} size={22} color={C.goldHi} text={n.n} o={prog(f, n.t - 3, 10)} />
      ))}
      <Label x={640} y={560} w={270} align="right" size={20} color={DIM} text={'+ 6 CLUSTERS\nIN ASIA'} o={pAxis} />
      <Label x={70} y={ay + 22} w={870} align="left" size={20} color={DIM} text="DISTANCE FROM HQ (SCHEMATIC) →" o={pAxis} ls={3} />
      <Source text={'INDITEX ANNUAL REPORT 2025: "A SIGNIFICANT PORTION OF OUR GARMENTS ARE MANUFACTURED IN PROXIMITY MARKETS"'} at={0} y={1080} />
    </AbsoluteFill>
  );
};

// S4 · the usual bet: one big order placed months ahead; cartons pile up before the season starts
const S4: React.FC<{tWhole: number; tMonths: number}> = ({tWhole, tMonths}) => {
  const f = useCurrentFrame();
  const pCal = prog(f, -4, 14);
  const pArrow = prog(f, tMonths - 4, 14);
  const n = Math.round(interpolate(f, [0, tWhole + 30], [4, 15], {extrapolateRight: 'clamp'}));
  const pos: [number, number][] = [];
  for (let r = 0, i = 0; r < 5; r++) for (let c = 0; c < 5 - r && i < 15; c++, i++) pos.push([110 + c * 76 + r * 38, 1060 - r * 52]);
  return (
    <AbsoluteFill>
      <Kicker text="THE USUAL BET" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* season calendar */}
        {Array.from({length: 6}, (_, i) => (
          <g key={i} opacity={cl(pCal * 6 - i)}>
            <rect x={470 + i * 76} y={470} width={64} height={70} rx={6} stroke={i < 1 ? C.goldHi : C.line} strokeWidth={3} fill="rgba(12,23,38,0.9)" />
            <rect x={470 + i * 76} y={470} width={64} height={16} rx={4} fill={i < 1 ? C.gold : C.line} />
          </g>
        ))}
        <path d={`M${490} ${560} C ${560} ${640}, ${800} ${640}, ${880} ${560}`} stroke={C.gold} strokeWidth={3} fill="none" {...draw(pArrow)} />
        <circle cx={880} cy={560} r={8} fill={C.goldHi} opacity={pArrow} />
        {/* pile of cartons, all ordered up front */}
        {pos.slice(0, n).map(([x, y], i) => {
          const born = (i / 15) * (tWhole + 30);
          const drop = interpolate(f - born, [0, 10], [-50, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <g key={i} transform={`translate(0 ${drop})`}><Box x={x} y={y} w={66} h={48} /></g>;
        })}
        <text x={300} y={820 + 6 * Math.sin(f / 10)} textAnchor="middle" fontFamily={SERIF} fontSize={110} fill={C.white} opacity={0.75 * prog(f, tWhole, 12)}>?</text>
      </svg>
      <Label x={470} y={400} w={460} align="left" size={20} color={DIM} text="THE SEASON" o={pCal} />
      <Label x={540} y={650} w={360} align="right" size={22} color={C.goldHi} text={'ORDERED\nMONTHS AHEAD'} o={pArrow} />
      <Label x={70} y={430} w={380} align="left" size={22} color={C.white} text={'ONE BIG ORDER\nFOR THE SEASON'} o={prog(f, tWhole - 4, 12)} />
      <Label x={70} y={1100} w={870} align="left" size={20} color={DIM} text="ILLUSTRATIVE · HOW A SEASON IS OFTEN BOUGHT" o={pCal} ls={2} />
    </AbsoluteFill>
  );
};

// S5 · short runs → watch what sells → make more of the winners mid-season
const S5: React.FC<{tShort: number; tWatch: number; tWin: number; tMid: number}> = ({tShort, tWatch, tWin, tMid}) => {
  const f = useCurrentFrame();
  const items = [{x: 200, G: Shirt, sell: 0.95}, {x: 505, G: Dress, sell: 0.5}, {x: 800, G: Jacket, sell: 0.18}];
  const pBars = prog(f, tWatch - 2, 26);
  const pWin = prog(f, tWin - 2, 12);
  const head = interpolate(f, [0, tMid + 40], [140, 600], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="SHORT RUNS" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {items.map(({x, G, sell}, i) => {
          const win = i === 0;
          const sw = 3 * Math.sin(f / 10 + i);
          return (
            <g key={i}>
              <g transform={`rotate(${sw} ${x} 420)`} style={{filter: win && pWin > 0.3 ? GLOW : undefined}}><G x={x} y={420} s={0.9} p={prog(f, -4 + i * 3, 16)} col={win && pWin > 0.3 ? C.goldHi : C.white} /></g>
              {/* small first batch */}
              {[0, 1].map((b) => <Box key={b} x={x - 72 + b * 74} y={720} w={68} h={46} o={prog(f, tShort - 4 + b * 3, 8)} />)}
              {/* extra batch for the winner */}
              {win && [0, 1, 2].map((b) => {
                const pb = prog(f, tWin + b * 4, 10);
                return <g key={`w${b}`} transform={`translate(0 ${(1 - pb) * -60})`} opacity={pb}><Box x={x - 108 + b * 74} y={672} w={68} h={46} col={C.goldHi} /></g>;
              })}
              {/* sales bar */}
              <rect x={x - 70} y={800} width={140} height={22} rx={6} stroke={C.line} strokeWidth={2} fill="none" />
              <rect x={x - 70} y={800} width={140 * sell * pBars} height={22} rx={6} fill={win ? C.goldHi : C.gold} opacity={0.85} />
            </g>
          );
        })}
        {/* season timeline with playhead */}
        <line x1={140} y1={960} x2={900} y2={960} stroke={C.line} strokeWidth={4} />
        <line x1={head} y1={940} x2={head} y2={980} stroke={C.goldHi} strokeWidth={4} />
        <circle cx={head} cy={960} r={8} fill={C.goldHi} />
        <line x1={520} y1={945} x2={520} y2={975} stroke={C.gold} strokeWidth={3} opacity={prog(f, tMid - 4, 10)} />
      </svg>
      <Label x={70} y={838} w={870} align="left" size={20} color={DIM} text="SELLING" o={prog(f, tWatch - 2, 10)} />
      <Label x={70} y={588} w={300} align="left" size={22} color={C.goldHi} text="+ MORE" o={pWin} />
      <Label x={140} y={990} w={200} align="left" size={20} color={DIM} text="SEASON →" o={1} />
      <Label x={400} y={990} w={240} size={20} color={C.goldHi} text="MID-SEASON" o={prog(f, tMid - 4, 10)} />
      <Label x={70} y={1080} w={870} align="left" size={20} color={DIM} text={'INDITEX: "SHORT RUNS THAT ARE FULLY ADAPTED TO DEMAND" · BARS ILLUSTRATIVE'} o={prog(f, tShort - 4, 10)} ls={2} />
    </AbsoluteFill>
  );
};

// S6 · less guessing → less left over to discount: two leftover piles, a clearance tag swinging over the big one
const S6: React.FC<{tStock: number; tDisc: number}> = ({tStock, tDisc}) => {
  const f = useCurrentFrame();
  const pL = prog(f, -4, 14), pR = prog(f, tStock - 6, 14), pTag = prog(f, tDisc - 4, 10);
  const bigPile: [number, number][] = [];
  for (let r = 0, i = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++, i++) bigPile.push([90 + c * 76 + r * 38, 980 - r * 52]);
  const sw = 10 * Math.sin(f / 8);
  return (
    <AbsoluteFill>
      <Kicker text="LEFT OVER" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={990} x2={940} y2={990} stroke={C.line} strokeWidth={4} />
        {bigPile.map(([x, y], i) => <g key={i} opacity={cl(pL * 10 - i)}><Box x={x} y={y} w={66} h={48} col={C.white} /></g>)}
        {/* clearance tag on the big pile */}
        <g transform={`rotate(${sw * pTag} 240 650)`} opacity={pTag}>
          <line x1={240} y1={650} x2={240} y2={700} stroke={C.gold} strokeWidth={3} />
          <path d="M180 700 L300 700 L300 790 L240 820 L180 790 Z" stroke={C.goldHi} strokeWidth={4} fill="rgba(12,23,38,0.95)" />
          <text x={240} y={762} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill={C.goldHi}>SALE</text>
        </g>
        {/* small pile */}
        {[[640, 980], [716, 980]].map(([x, y], i) => <g key={i} opacity={pR} transform={`translate(0 ${(1 - pR) * -40})`}><Box x={x} y={y} w={66} h={48} col={C.goldHi} /></g>)}
      </svg>
      <Label x={70} y={1010} w={400} align="left" size={22} color={C.white} text={'ONE BIG BET'} o={pL} />
      <Label x={560} y={1010} w={380} align="right" size={22} color={C.goldHi} text={'SHORT RUNS'} o={pR} />
      <Label x={70} y={1100} w={870} align="left" size={20} color={DIM} text="ILLUSTRATIVE · INTERPRETATION" o={pL} ls={2} />
    </AbsoluteFill>
  );
};

// S7 · €39.9B in sales; 58 cents of every euro kept after the cost of goods (a euro coin as a pie)
const S7: React.FC<{tBn: number; t58: number; tCost: number}> = ({tBn, t58, tCost}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.05 * Math.max(0, 1 - Math.abs(f - tBn) / 9);
  const pCoin = prog(f, 0, 16), pKept = prog(f, t58 - 4, 18), pCost = prog(f, tCost - 4, 12);
  const cx = 505, cy = 830, R = 190;
  const a = 0.583 * Math.PI * 2 * pKept;
  const arc = (a0: number, a1: number, r: number) => {
    const x0 = cx + r * Math.sin(a0), y0 = cy - r * Math.cos(a0), x1 = cx + r * Math.sin(a1), y1 = cy - r * Math.cos(a1);
    return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
  };
  return (
    <AbsoluteFill>
      <Kicker text="INDITEX · FY2025" at={-10} />
      <div style={{position: 'absolute', left: 70, top: 390, fontFamily: SANS, fontWeight: 800, fontSize: 118, lineHeight: 1, color: C.goldHi, transform: `scale(${pop})`, transformOrigin: '0% 60%', textShadow: '0 0 30px rgba(243,223,169,0.3)'}}>€39.9B</div>
      <Label x={75} y={520} w={600} align="left" size={22} color={C.white} text="NET SALES · YEAR TO 31 JAN 2026" o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R + 14} stroke={C.gold} strokeWidth={4} fill="rgba(12,23,38,0.9)" {...draw(pCoin)} />
        <circle cx={cx} cy={cy} r={R} stroke={C.line} strokeWidth={2} fill="none" opacity={pCoin} />
        {pKept > 0.01 && <path d={arc(0, a, R)} fill="rgba(243,223,169,0.85)" style={{filter: GLOW}} />}
        <path d={arc(0.583 * Math.PI * 2, Math.PI * 2 - 0.001, R)} fill="rgba(43,68,102,0.6)" stroke={C.white} strokeWidth={3} opacity={pCost} transform={`translate(${14 * pCost} ${-6 * pCost})`} />
        {Array.from({length: 3}, (_, i) => { const q = f / 14 + (i * Math.PI * 2) / 3; return <circle key={i} cx={cx + (R + 34) * Math.sin(q)} cy={cy - (R + 34) * Math.cos(q)} r={7} fill={C.goldHi} opacity={(1 - pKept) * pCoin} style={{filter: GLOW}} />; })}
        <circle cx={cx} cy={cy} r={R + 14} stroke={C.goldLo} strokeWidth={1} fill="none" strokeDasharray="3 6" transform={`rotate(${f * 0.5} ${cx} ${cy})`} opacity={pCoin} />
      </svg>
      <div style={{position: 'absolute', left: cx - 120, top: cy - 60, width: 240, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 110, color: C.gold, opacity: (1 - pKept) * pCoin, transform: `scaleX(${0.15 + 0.85 * Math.abs(Math.cos(f / 8))})`}}>€1</div>
      <div style={{position: 'absolute', left: cx + 30, top: cy + 30, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.navy, opacity: pKept}}>58¢</div>
      <Label x={70} y={cy - 160} w={240} align="left" size={20} color={C.white} text={'COST OF\nGOODS 42¢'} o={pCost} />
      <Label x={70} y={1050} w={870} size={24} color={C.goldHi} text="KEPT 58¢ OF EVERY €1 · GROSS MARGIN 58.3%" o={pKept} ls={2} />
      <Source text="INDITEX ANNUAL REPORT 2025 · CONSOLIDATED INCOME STATEMENT · ALL GROUP BRANDS (ZARA, BERSHKA, MASSIMO DUTTI…)" at={0} y={1110} />
    </AbsoluteFill>
  );
};

// S8 · payoff: not a crystal ball — a loop: what you buy → what gets made → back on the rail
const S8: React.FC<{tPredict: number; tWait: number; tBuy: number; end: number}> = ({tPredict, tWait, tBuy, end}) => {
  const f = useCurrentFrame();
  const pBall = prog(f, -4, 14), pX = prog(f, tPredict + 4, 10), pLoop = prog(f, tWait - 4, 18), pBuy = prog(f, tBuy - 4, 12);
  const out = prog(f, end - 34, 12);
  const nodes = [{x: 505, y: 560, t: 'YOU BUY'}, {x: 760, y: 820, t: 'MAKE MORE'}, {x: 250, y: 820, t: 'BACK ON THE RAIL'}];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE REAL EDGE" at={-10} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* crystal ball, struck out */}
          <g opacity={pBall * (1 - pLoop)} transform={`translate(0 ${-40 * pLoop})`}>
            <circle cx={505} cy={700} r={110} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.9)" {...draw(pBall)} />
            <path d="M430 820 L580 820 L560 790 L450 790 Z" stroke={C.white} strokeWidth={3} fill="rgba(12,23,38,0.95)" opacity={pBall} />
            <circle cx={505 + 55 * Math.sin(f / 9)} cy={700 + 35 * Math.cos(f / 11)} r={26} fill="rgba(243,223,169,0.22)" />
            <path d={`M${450 + 20 * Math.sin(f / 13)} 700 Q505 ${650 + 30 * Math.sin(f / 10)} ${560 - 20 * Math.sin(f / 13)} 700`} stroke={C.gold} strokeWidth={2} fill="none" opacity={0.5} />
            <path d="M380 590 L630 820" stroke={C.gold} strokeWidth={8} strokeLinecap="round" {...draw(pX)} />
          </g>
          {/* feedback loop */}
          <g opacity={pLoop}>
            <ellipse cx={505} cy={740} rx={255} ry={180} stroke={C.gold} strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={-f * 1.5} fill="none" />
            {Array.from({length: 3}, (_, i) => {
              const q = ((f * 0.012 + i / 3) % 1) * Math.PI * 2;
              return <circle key={i} cx={505 + 255 * Math.sin(q)} cy={740 - 180 * Math.cos(q)} r={9} fill={C.goldHi} style={{filter: GLOW}} />;
            })}
            {nodes.map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 46 + 6 * pBuy * Math.abs(Math.sin(f / 7)) : 40} fill="rgba(12,23,38,0.95)" stroke={i === 0 ? C.goldHi : C.gold} strokeWidth={4} />
            ))}
            {/* icons: bag, mini factory, hanger */}
            <path d="M485 550 L525 550 L530 590 L480 590 Z M492 550 Q505 530 518 550" stroke={C.goldHi} strokeWidth={3} fill="none" />
            <path d="M738 840 L738 808 L752 818 L752 808 L766 818 L766 800 L782 800 L782 840 Z" stroke={C.gold} strokeWidth={3} fill="none" />
            <path d="M250 800 q0 -8 6 -8 q6 0 6 6 q0 5 -6 8 L250 810 L225 834 L275 834 Z" stroke={C.gold} strokeWidth={3} fill="none" />
          </g>
        </svg>
        {nodes.map((n, i) => (
          <Label key={i} x={n.x - 130} y={n.y + 54} w={260} size={20} color={i === 0 ? C.goldHi : C.gold} text={n.t} o={pLoop} />
        ))}
        <Label x={70} y={1010} w={870} font={SANS} weight={800} size={46} ls={0} color={C.goldHi} text="IT WAITS TO SEE WHAT YOU BUY" o={pBuy} />
        <Label x={70} y={1080} w={870} size={18} color={DIM} text="INTERPRETATION" o={pLoop} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Shirt x={505} y={560} s={1.5} /></g>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 960, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const ZaraShortRuns: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tSix={WT('L1', '6')} tLeft={WT('L1', 'left')} />,
    <S2 tBetter={r(1, WT('L2', 'better'))} tLess={r(1, WT('L2', 'less'))} />,
    <S3 tSpain={r(2, WT('L3', 'spain'))} tPort={r(2, WT('L3', 'portugal'))} tMor={r(2, WT('L3', 'morocco'))} tTur={r(2, WT('L3', 'turkey'))} tHome={r(2, WT('L3', 'close'))} />,
    <S4 tWhole={r(3, WT('L4', 'whole'))} tMonths={r(3, WT('L4', 'months'))} />,
    <S5 tShort={r(4, WT('L5', 'short'))} tWatch={r(4, WT('L5', 'watches'))} tWin={r(4, WT('L5', 'winners'))} tMid={r(4, WT('L5', 'mid'))} />,
    <S6 tStock={r(5, WT('L6', 'stock'))} tDisc={r(5, WT('L6', 'discount'))} />,
    <S7 tBn={r(6, WT('L7', '€39'))} t58={r(6, WT('L7', '58'))} tCost={r(6, WT('L7', 'cost'))} />,
    <S8 tPredict={r(7, WT('L8', 'predicting'))} tWait={r(7, WT('L8', 'waiting'))} tBuy={r(7, WT('L8', 'buy'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [800, 760, 760, 760, 700, 880, 820, 740];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.045 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.1}px) scale(${1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/zara-short-runs/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', '6')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', 'less')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L5', 'winners')} file="shimmer.wav" vol={0.14} />
      <SFX at={WT('L7', '58')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L8', 'buy')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
