// Corporate Blueprint #002 — McDonald's is really a landlord (FY2025 10-K)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './mcd-landlord.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const MCD_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- drawings (all original; no logos) ----------
// Generic burger in blueprint linework
const Burger: React.FC<{p: number; w?: number; color?: string}> = ({p, w = 300, color = C.white}) => (
  <svg width={w} height={w * 0.78} viewBox="0 0 300 234" style={{overflow: 'visible'}}>
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 100 Q20 10 150 10 Q280 10 280 100 Z" fill="rgba(244,241,234,0.06)" {...draw(cl(p * 1.3))} />
      <path d={Array.from({length: 11}, (_, i) => `${i ? 'L' : 'M'}${14 + i * 27.2} ${i % 2 ? 128 : 112}`).join(' ')} {...draw(cl(p * 1.5 - 0.2))} />
      <rect x={18} y={136} width={264} height={40} rx={18} {...draw(cl(p * 1.5 - 0.3))} />
      <path d="M24 188 L276 188 Q276 224 240 224 L60 224 Q24 224 24 188 Z" {...draw(cl(p * 1.6 - 0.5))} />
    </g>
    {[[90, 45], [150, 35], [205, 50], [120, 70], [180, 72]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={3.5} fill={color} opacity={cl(p * 2 - 1) * 0.8} />)}
  </svg>
);

// Generic roadside restaurant (no arches, blank sign)
const Restaurant: React.FC<{p: number; w?: number; stroke?: string}> = ({p, w = 420, stroke = C.gold}) => (
  <svg width={w} height={w * 0.72} viewBox="0 0 420 302" style={{overflow: 'visible'}}>
    <g fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M40 120 L60 70 L300 70 L320 120 Z" {...draw(cl(p * 1.4))} />
      <rect x={50} y={120} width={260} height={170} {...draw(cl(p * 1.4 - 0.15))} />
      <rect x={75} y={150} width={90} height={80} stroke={C.white} strokeWidth={3} {...draw(cl(p * 1.7 - 0.6))} />
      <rect x={195} y={170} width={70} height={120} stroke={C.white} strokeWidth={3} {...draw(cl(p * 1.7 - 0.6))} />
      <line x1={370} y1={290} x2={370} y2={90} {...draw(cl(p * 1.6 - 0.4))} />
      <rect x={335} y={30} width={70} height={60} rx={8} {...draw(cl(p * 1.8 - 0.7))} />
    </g>
  </svg>
);

const Key: React.FC<{size?: number; color?: string}> = ({size = 160, color = C.goldHi}) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 160 80" style={{overflow: 'visible', filter: `drop-shadow(0 0 14px rgba(212,175,106,0.6))`}}>
    <g fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={34} cy={40} r={24} />
      <circle cx={34} cy={40} r={8} />
      <path d="M58 40 L150 40 M122 40 L122 60 M140 40 L140 56" />
    </g>
  </svg>
);

// ---------- scenes ----------
// S1 — hook: a balance scale tipping toward rent (frame 0 fully visible, numbers on screen)
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tilt = 7 + 2.2 * Math.sin(f / 16) * Math.exp(-f / 70) + 2 * prog(f, 40, 50);
  const cam = interpolate(f, [0, 140], [1.0, 1.06]);
  const PX = 480, PY = 600, ARM = 260;
  const rad = (tilt * Math.PI) / 180;
  const lx = PX - ARM * Math.cos(rad), ly = PY + ARM * Math.sin(rad);
  const rx = PX + ARM * Math.cos(rad), ry = PY - ARM * Math.sin(rad);
  const pan = (x: number, y: number, child: React.ReactNode, label: string, val: string, gold: boolean) => (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <g stroke={gold ? C.gold : C.white} strokeWidth={3} fill="none">
          <line x1={x} y1={y} x2={x - 120} y2={y + 230} /><line x1={x} y1={y} x2={x + 120} y2={y + 230} />
          <path d={`M${x - 150} ${y + 230} Q${x} ${y + 300} ${x + 150} ${y + 230} Z`} strokeWidth={5} fill={gold ? 'rgba(212,175,106,0.14)' : 'rgba(244,241,234,0.05)'} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: x - 150, top: y + 60, width: 300, height: 170, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>{child}</div>
      <div style={{position: 'absolute', left: x - 150, top: y + 300, width: 300, textAlign: 'center'}}>
        <div style={{fontFamily: SERIF, fontSize: 110, lineHeight: 1, color: gold ? C.goldHi : C.white}}>{val}</div>
        <div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: gold ? C.gold : C.dim, marginTop: 8}}>{label}</div>
      </div>
    </>
  );
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 40%'}}>
      <Kicker text="McDONALD'S · 2025" at={-20} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g stroke={C.gold} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={PX} y1={PY} x2={PX} y2={1110} stroke={C.line} strokeWidth={8} />
          <path d={`M${PX - 110} 1110 L${PX + 110} 1110`} stroke={C.line} strokeWidth={8} />
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.goldHi} />
          <circle cx={PX} cy={PY} r={16} fill={C.navy} />
          <path d={`M${PX - 22} ${PY - 40} L${PX} ${PY - 70} L${PX + 22} ${PY - 40}`} />
        </g>
      </svg>
      {pan(lx, ly, <Key size={210} />, 'RENT', '$10.4B', true)}
      {pan(rx, ry, <Burger p={1} w={210} />, 'FOOD SALES*', '$9.7B', false)}
      <div style={{position: 'absolute', left: PX - 60, top: Math.max(ly, ry) + 300, width: 120, textAlign: 'center', fontFamily: SERIF, fontSize: 130, lineHeight: 1, color: C.goldHi, opacity: prog(f, 36, 10), transform: `scale(${1.6 - 0.6 * prog(f, 36, 12)})`, textShadow: '0 0 30px rgba(212,175,106,0.7)'}}>&gt;</div>
      <div style={{position: 'absolute', left: COL.left, top: 1150, width: COL.right - COL.left, fontFamily: MONO, fontSize: 22, color: C.dim, letterSpacing: 1}}>*sales at McDonald's own restaurants · FY2025 10-K</div>
    </AbsoluteFill>
  );
};

// S2 — 100 storefront tiles: 95 run by independent owners, 5 company-run
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const g = prog(f, 0, 50);
  const hi = prog(f, 70, 20);
  const n = Math.round(interpolate(f, [0, 60], [0, 45356], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)}));
  const X0 = 105, Y0 = 560, S = 40;
  const company = new Set([7, 33, 52, 68, 94]);
  return (
    <AbsoluteFill>
      <Kicker text="WHO RUNS THE RESTAURANTS" at={0} />
      <div style={{position: 'absolute', left: COL.left, top: 390, fontFamily: SERIF, fontSize: 96, color: C.white, lineHeight: 1}}>{n.toLocaleString('en-US')}</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 100}, (_, i) => {
          const x = X0 + (i % 20) * S, y = Y0 + Math.floor(i / 20) * 48;
          const k = cl(g * 1.6 - rnd(`s${i}`) * 0.6);
          const isC = company.has(i);
          const col = isC ? (hi > 0 ? C.goldHi : C.white) : C.white;
          const op = isC ? 1 : 1 - 0.45 * hi;
          return <g key={i} transform={`translate(${x} ${y + (1 - k) * 20}) scale(0.6)`} opacity={k * op}>
            <path d="M6 22 L12 8 L50 8 L56 22 Z" fill="none" stroke={col} strokeWidth={3} strokeLinejoin="round" />
            <rect x={8} y={22} width={46} height={32} fill={isC && hi > 0 ? 'rgba(212,175,106,0.25)' : 'none'} stroke={col} strokeWidth={3} />
            <rect x={26} y={34} width={11} height={20} fill={col} opacity={0.6} />
          </g>;
        })}
      </svg>
      <div style={{position: 'absolute', left: COL.left, top: 880, width: COL.right - COL.left, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 700, opacity: prog(f, 40, 14)}}>
        <div><div style={{fontSize: 110, color: C.white, lineHeight: 1}}>95%</div><div style={{fontFamily: MONO, fontWeight: 500, fontSize: 24, color: C.dim, letterSpacing: 3, marginTop: 8}}>LOCAL OWNERS</div></div>
        <div style={{opacity: hi, textAlign: 'right'}}><div style={{fontSize: 110, color: C.goldHi, lineHeight: 1}}>5%</div><div style={{fontFamily: MONO, fontWeight: 500, fontSize: 24, color: C.gold, letterSpacing: 3, marginTop: 8}}>COMPANY</div></div>
      </div>
      <Source at={30} y={1180} text="45,356 restaurants at year-end 2025, ~95% franchised (McDonald's 10-K)" />
    </AbsoluteFill>
  );
};

// S3 — cross-section: the land and the building are McDonald's
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const land = prog(f, 0, 30), bld = prog(f, 20, 50), br = prog(f, 70, 20);
  const GX0 = 90, GX1 = 920, GY = 1000;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 02 — THE SITE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <pattern id="hatch" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={18} stroke={C.gold} strokeWidth={3} opacity={0.55} />
          </pattern>
        </defs>
        <rect x={GX0} y={GY} width={(GX1 - GX0) * land} height={130} fill="url(#hatch)" />
        <line x1={GX0} y1={GY} x2={GX0 + (GX1 - GX0) * land} y2={GY} stroke={C.gold} strokeWidth={6} />
        <text x={GX0 + 10} y={GY + 80} fill={C.goldHi} fontFamily={MONO} fontSize={34} letterSpacing={10} opacity={prog(f, 18, 12)}>LAND</text>
        {/* bracket over building */}
        <g stroke={C.goldHi} strokeWidth={4} fill="none" opacity={br}>
          <path d={`M180 ${520} L180 495 L780 495 L780 520`} />
          <line x1={480} y1={495} x2={480} y2={470} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 180, top: GY - 432}}><Restaurant p={bld} w={600} /></div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 400, textAlign: 'center', fontFamily: MONO, fontSize: 28, color: C.goldHi, letterSpacing: 5, opacity: br}}>OWNED OR LONG-TERM LEASED</div>
      <Source at={40} y={1170} text="Owns ~56% of the land, ~80% of the buildings in consolidated markets (10-K, 2025)" />
    </AbsoluteFill>
  );
};

// S4 — the key changes hands, and a 20-year lease clock runs
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const k = prog(f, 8, 40);
  const yrs = prog(f, 45, 75);
  const AX = 200, BX = 790, KY = 640;
  const kx = AX + (BX - AX) * k, ky = KY - Math.sin(k * Math.PI) * 120;
  const BW = 770, BX0 = 140, BY = 1000;
  return (
    <AbsoluteFill>
      <Kicker text="THE LEASE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M${AX} ${KY} Q${(AX + BX) / 2} ${KY - 240} ${BX} ${KY}`} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 1.5} />
        {Array.from({length: 20}, (_, i) => {
          const on = yrs * 20 > i;
          return <rect key={i} x={BX0 + i * (BW / 20) + 3} y={BY} width={BW / 20 - 6} height={70} rx={4} fill={on ? (i === 19 ? C.goldHi : 'rgba(212,175,106,0.55)') : 'none'} stroke={C.gold} strokeWidth={2} opacity={prog(f, 30, 15)} />;
        })}
        <text x={BX0} y={BY + 115} fill={C.dim} fontFamily={MONO} fontSize={24} opacity={prog(f, 30, 15)}>YEAR 1</text>
        <text x={BX0 + BW} y={BY + 115} textAnchor="end" fill={C.dim} fontFamily={MONO} fontSize={24} opacity={prog(f, 30, 15)}>YEAR 20</text>
      </svg>
      <div style={{position: 'absolute', left: AX - 130, top: KY + 50, width: 260, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: C.gold, letterSpacing: 3}}>McDONALD'S<br /><span style={{color: C.dim, fontSize: 20}}>LANDLORD</span></div>
      <div style={{position: 'absolute', left: BX - 130, top: KY + 50, width: 260, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: C.white, letterSpacing: 3}}>FRANCHISEE<br /><span style={{color: C.dim, fontSize: 20}}>TENANT</span></div>
      <div style={{position: 'absolute', left: kx - 80, top: ky - 40, transform: `rotate(${k * 360}deg)`}}><Key size={160} /></div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 820, textAlign: 'center', fontFamily: SERIF, fontSize: 130, color: C.goldHi, opacity: prog(f, 50, 14)}}>{Math.max(1, Math.round(yrs * 20))} <span style={{fontSize: 60, color: C.white}}>years</span></div>
      <Source at={40} y={1170} text="Franchise agreements generally have 20-year terms (McDonald's 10-K, 2025)" />
    </AbsoluteFill>
  );
};

// S5 — the rent formula: % of sales, with a floor (illustrative)
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const ax = prog(f, 0, 20);
  const X0 = 140, X1 = 900, Y0 = 1040, Y1 = 600, FLOOR = 900;
  const N = 60;
  const sales = (t: number) => 0.55 + 0.32 * Math.sin(t * 9.5 + 0.6) + 0.12 * Math.sin(t * 23); // 0.1..1
  const pts = Array.from({length: N + 1}, (_, i) => {
    const t = i / N; const s = sales(t);
    const pct = Y0 - s * (Y0 - Y1);
    return {x: X0 + (X1 - X0) * t, pct, rent: Math.min(pct, FLOOR)};
  });
  const pr = prog(f, 10, 80);
  const m = Math.max(1, Math.floor(pr * N));
  const dPct = pts.slice(0, m + 1).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.pct.toFixed(1)}`).join(' ');
  const dRent = pts.slice(0, m + 1).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.rent.toFixed(1)}`).join(' ');
  const tip = pts[m];
  return (
    <AbsoluteFill>
      <Kicker text="HOW THE RENT IS SET" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g stroke={C.line} strokeWidth={3} opacity={ax}>
          <line x1={X0} y1={Y0} x2={X1} y2={Y0} /><line x1={X0} y1={Y0} x2={X0} y2={Y1 - 30} />
        </g>
        <line x1={X0} y1={FLOOR} x2={X0 + (X1 - X0) * ax} y2={FLOOR} stroke={C.white} strokeWidth={3} strokeDasharray="12 10" />
        <text x={X1} y={FLOOR + 40} textAnchor="end" fill={C.white} fontFamily={MONO} fontSize={24} letterSpacing={3} opacity={ax}>MINIMUM RENT</text>
        <path d={dPct} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="4 8" />
        <path d={dRent} fill="none" stroke={C.goldHi} strokeWidth={7} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px rgba(212,175,106,0.6))'}} />
        <circle cx={tip.x} cy={tip.rent} r={12} fill={C.goldHi} />
        <text x={X0} y={Y0 + 44} fill={C.dim} fontFamily={MONO} fontSize={24} opacity={ax}>TIME →</text>
        <text x={X0 + 14} y={Y1 - 30} fill={C.gold} fontFamily={MONO} fontSize={24} opacity={ax}>RENT PAID</text>
      </svg>
      <div style={{position: 'absolute', left: COL.left, top: 410, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.white, opacity: prog(f, 6, 14)}}>
        <span style={{color: C.goldHi}}>% of sales</span> <span style={{color: C.dim}}>+</span> a floor
      </div>
      <Source at={20} y={1130} text="Illustrative. Rent = % of sales with minimum payments (McDonald's 10-K, 2025)" />
    </AbsoluteFill>
  );
};

// S6 — three revenue streams land on the words that say them
const S6: React.FC<{t2: number; t3: number}> = ({t2, t3}) => {
  const f = useCurrentFrame();
  const W = COL.right - COL.left, MAX = 10.442;
  const bar = (top: number, label: string, v: number, gold: boolean, at: number) => {
    const p = prog(f, at, 30);
    return (
      <div style={{position: 'absolute', left: COL.left, top, width: W, opacity: prog(f, at, 8)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12}}>
          <span style={{fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: gold ? C.gold : C.white}}>{label}</span>
          <span style={{fontFamily: SERIF, fontSize: 88, lineHeight: 1, color: gold ? C.goldHi : C.white}}>${(v * p).toFixed(1)}B</span>
        </div>
        <div style={{height: 90, width: W * (v / MAX) * p, borderRadius: 10, background: gold ? `linear-gradient(90deg, ${C.goldLo}, ${C.gold}, ${C.goldHi})` : 'rgba(244,241,234,0.06)', border: gold ? 'none' : `4px solid ${C.white}`, boxShadow: gold ? '0 0 50px rgba(212,175,106,0.35)' : 'none'}} />
      </div>
    );
  };
  const dim = prog(f, t3 + 50, 20);
  return (
    <AbsoluteFill>
      <Kicker text="2025 REVENUE, BY SOURCE" at={0} />
      <div style={{opacity: 1}}>{bar(470, 'RENT FROM FRANCHISEES', 10.442, true, 4)}</div>
      <div style={{opacity: 1 - 0.4 * dim}}>{bar(690, 'ROYALTIES', 6.018, false, t2)}</div>
      <div style={{opacity: 1 - 0.4 * dim}}>{bar(910, 'FOOD SOLD IN ITS OWN RESTAURANTS', 9.69, false, t3)}</div>
      <Source at={20} y={1150} text="FY2025, $ billions: rents 10.442 · royalties 6.018 · company-operated sales 9.690 (10-K)" />
    </AbsoluteFill>
  );
};

// S7 — a dollar coin with a 39-cent gold wedge
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 16);
  const w = prog(f, 12, 45);
  const CX = COL.cx, CY = 700, R = 230;
  const frac = 0.388 * w;
  const a1 = -Math.PI / 2, a2 = a1 + frac * Math.PI * 2;
  const wedge = `M${CX} ${CY} L${CX + R * Math.cos(a1)} ${CY + R * Math.sin(a1)} A${R} ${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${CX + R * Math.cos(a2)} ${CY + R * Math.sin(a2)} Z`;
  const rot = Math.sin(f / 18) * 10;
  return (
    <AbsoluteFill>
      <Kicker text="OF EVERY DOLLAR IT TOOK IN" at={0} />
      <AbsoluteFill style={{perspective: 1400}}><AbsoluteFill style={{transform: `rotateY(${rot}deg) rotateX(6deg)`, transformOrigin: `${CX}px ${CY}px`}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <circle cx={CX} cy={CY} r={R + 20} fill="rgba(244,241,234,0.04)" stroke={C.white} strokeWidth={5} opacity={p} />
          <circle cx={CX} cy={CY} r={R - 10} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="5 9" opacity={p} />
          <path d={wedge} fill="rgba(212,175,106,0.75)" stroke={C.goldHi} strokeWidth={4} style={{filter: 'drop-shadow(0 0 18px rgba(212,175,106,0.55))'}} opacity={w > 0.01 ? 1 : 0} />
        </svg>
      </AbsoluteFill></AbsoluteFill>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: CY + R + 40, textAlign: 'center', opacity: prog(f, 30, 14)}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 116, color: C.goldHi}}>{Math.round(38.8 * w)}¢</span>
        <span style={{fontFamily: MONO, fontSize: 28, color: C.gold, letterSpacing: 5, marginLeft: 20}}>IS RENT</span>
      </div>
      <Source at={30} y={1165} text="$10.442B rent ÷ $26.885B total revenues = 38.8% (FY2025)" />
    </AbsoluteFill>
  );
};

// S8 — the burger dissolves; the site plan underneath glows. Wordmark in the last second.
const S8: React.FC<{end: number}> = ({end}) => {
  const f = useCurrentFrame();
  const b = prog(f, 26, 18);
  const out = prog(f, end - 34, 18);
  return (
    <AbsoluteFill>
      <div style={{opacity: 1 - out}}>
        <div style={{position: 'absolute', left: COL.cx - 210, top: 560, opacity: 1 - b, transform: `scale(${1 - 0.15 * b})`}}><Burger p={1} w={420} /></div>
        <div style={{position: 'absolute', left: COL.cx - 300, top: 500, opacity: b}}><Restaurant p={b} w={600} stroke={C.goldHi} /></div>
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: b}}>
          <defs><pattern id="hatch2" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={18} stroke={C.gold} strokeWidth={3} opacity={0.55} /></pattern></defs>
          <rect x={120} y={932} width={780} height={90} fill="url(#hatch2)" />
          <line x1={120} y1={932} x2={900} y2={932} stroke={C.gold} strokeWidth={6} />
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 400, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: b > 0.5 ? C.goldHi : C.white}}>{b > 0.5 ? 'THE LANDLORD' : 'THE BURGER'}</div>
      </div>
      <div style={{position: 'absolute', left: COL.cx - 120, top: 640, opacity: out}}><Key size={240} /></div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 860, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold, opacity: out}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const McdLandlord: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cut = [0, L.L2.s - 6, L.L3.s - 6, L.L4.s - 6, L.L5.s - 6, L.L6.s - 6, L.L9.s - 6, L.L10.s - 6, durationInFrames];
  const s6 = L.L6.s - 6;
  const scenes = [<S1 />, <S2 />, <S3 />, <S4 />, <S5 />, <S6 t2={L.L7.s - s6} t3={L.L8.s - s6} />, <S7 />, <S8 end={durationInFrames - cut[7]} />];
  const glowY = [760, 820, 860, 700, 800, 780, 760, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 0.12, 0.12, 0.02], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.12}px) scale(${i === 0 ? 1 : 1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/mcd-landlord/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} startFrom={53} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={L.L4.s + 8} file="shimmer.wav" vol={0.2} />
      <SFX at={L.L6.s} file="cb_tick.wav" vol={0.2} />
      <SFX at={L.L7.s} file="cb_tick.wav" vol={0.16} />
      <SFX at={L.L8.s} file="cb_tick.wav" vol={0.16} />
      <SFX at={L.L9.s + 6} file="stamp.wav" vol={0.25} />
      <SFX at={36} file="stamp.wav" vol={0.2} />
    </AbsoluteFill>
  );
};
