// Corporate Blueprint #011 — Coca-Cola barely bottles its drinks: it sells concentrate to 200+ independent bottlers
// (company site: 2.2B servings/day, 200+ bottlers, 950+ plants, Bottling Investments 52% of revenue 2015 → 12% 2025; Q3 2026 operating margin 33.4%)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './coca-cola-concentrate.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const COKE_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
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

// ---------- drawings (original, generic: straight-sided bottle, no logo, no contour bottle, no script lettering) ----------
const Bottle: React.FC<{x: number; y: number; s?: number; p?: number; fill?: number; col?: string}> = ({x, y, s = 1, p = 1, fill = 0.7, col = C.white}) => {
  const w = 60 * s, h = 170 * s;
  const body = `M${x + w * 0.38} ${y} L${x + w * 0.62} ${y} L${x + w * 0.62} ${y + h * 0.16} Q${x + w} ${y + h * 0.26} ${x + w} ${y + h * 0.4} L${x + w} ${y + h - 8 * s} Q${x + w} ${y + h} ${x + w - 8 * s} ${y + h} L${x + 8 * s} ${y + h} Q${x} ${y + h} ${x} ${y + h - 8 * s} L${x} ${y + h * 0.4} Q${x} ${y + h * 0.26} ${x + w * 0.38} ${y + h * 0.16} Z`;
  const lvl = y + h - (h * 0.6) * fill;
  return (
    <g fill="none" strokeLinejoin="round">
      <clipPath id={`bc${Math.round(x)}_${Math.round(y)}`}><path d={body} /></clipPath>
      <rect x={x} y={lvl} width={w} height={y + h - lvl} fill="rgba(212,175,106,0.28)" clipPath={`url(#bc${Math.round(x)}_${Math.round(y)})`} opacity={cl(p * 2 - 1)} />
      <path d={body} stroke={col} strokeWidth={3 * Math.max(1, s * 0.8)} fill="rgba(12,23,38,0.6)" {...draw(p)} />
      <rect x={x + w * 0.34} y={y - 8 * s} width={w * 0.32} height={9 * s} rx={2} fill={C.gold} opacity={cl(p * 2 - 1)} />
      <rect x={x + 3 * s} y={y + h * 0.55} width={w - 6 * s} height={h * 0.2} fill="rgba(212,175,106,0.18)" stroke={C.gold} strokeWidth={2} opacity={cl(p * 2 - 1)} />
    </g>
  );
};

// Concentrate drum: ribbed steel drum with a lock tag
const Drum: React.FC<{x: number; y: number; s?: number; p?: number; lock?: number}> = ({x, y, s = 1, p = 1, lock = 1}) => {
  const w = 220 * s, h = 300 * s, ry = 26 * s;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${x} ${y} L${x} ${y + h} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h} L${x + w} ${y}`} stroke={C.goldHi} strokeWidth={5} fill="rgba(212,175,106,0.10)" {...draw(p)} />
      <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={ry} stroke={C.goldHi} strokeWidth={5} fill="rgba(19,35,58,0.95)" opacity={cl(p * 2 - 0.6)} />
      <ellipse cx={x + w * 0.72} cy={y - 2} rx={16 * s} ry={6 * s} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      {[0.33, 0.66].map((k) => <path key={k} d={`M${x} ${y + h * k} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h * k}`} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />)}
      <text x={x + w / 2} y={y + h * 0.53} textAnchor="middle" fontFamily={MONO} fontSize={21 * s} letterSpacing={3} fill={C.goldHi} opacity={cl(p * 2 - 1)}>CONCENTRATE</text>
      <g opacity={lock * cl(p * 2 - 1)} transform={`translate(${x + w / 2} ${y + h * 0.8})`}>
        <path d={`M${-14 * s} 0 L${-14 * s} ${-12 * s} A${14 * s} ${14 * s} 0 0 1 ${14 * s} ${-12 * s} L${14 * s} 0`} stroke={C.gold} strokeWidth={4} />
        <rect x={-22 * s} y={0} width={44 * s} height={32 * s} rx={5} fill={C.gold} />
      </g>
    </g>
  );
};

// Recipe card: folded paper with redacted lines
const Recipe: React.FC<{x: number; y: number; s?: number; p?: number; o?: number}> = ({x, y, s = 1, p = 1, o = 1}) => {
  const w = 230 * s, h = 290 * s;
  return (
    <g opacity={o * cl(p * 4)} fill="none">
      <path d={`M${x} ${y} L${x + w - 40 * s} ${y} L${x + w} ${y + 40 * s} L${x + w} ${y + h} L${x} ${y + h} Z`} stroke={C.white} strokeWidth={4} fill="rgba(12,23,38,0.95)" fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
      <path d={`M${x + w - 40 * s} ${y} L${x + w - 40 * s} ${y + 40 * s} L${x + w} ${y + 40 * s}`} stroke={C.white} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <text x={x + 22 * s} y={y + 52 * s} fontFamily={MONO} fontSize={22 * s} letterSpacing={3} fill={C.gold} opacity={cl(p * 2 - 1)}>RECIPE</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x + 22 * s} y={y + (82 + i * 38) * s} width={(w - 44 * s) * cl(p * 3 - 1 - i * 0.25) * (i % 2 ? 0.7 : 0.92)} height={16 * s} rx={3} fill={i === 0 ? C.goldLo : 'rgba(244,241,234,0.75)'} />
      ))}
    </g>
  );
};

const Truck: React.FC<{x: number; y: number; s?: number; o?: number; spin?: number}> = ({x, y, s = 1, o = 1, spin = 0}) => (
  <g opacity={o} fill="none" strokeLinejoin="round">
    <rect x={x} y={y - 70 * s} width={120 * s} height={70 * s} rx={4} stroke={C.white} strokeWidth={3} fill="rgba(12,23,38,0.95)" />
    {[0, 1, 2].map((i) => <rect key={i} x={x + (12 + i * 36) * s} y={y - 56 * s} width={26 * s} height={42 * s} rx={2} stroke={C.gold} strokeWidth={2} />)}
    <path d={`M${x + 122 * s} ${y} L${x + 122 * s} ${y - 48 * s} L${x + 152 * s} ${y - 48 * s} L${x + 170 * s} ${y - 24 * s} L${x + 170 * s} ${y} Z`} stroke={C.white} strokeWidth={3} fill="rgba(12,23,38,0.95)" />
    {[28, 140].map((cx) => (
      <g key={cx}>
        <circle cx={x + cx * s} cy={y + 4 * s} r={13 * s} stroke={C.white} strokeWidth={3} fill={C.obsidian} />
        <line x1={x + cx * s} y1={y + 4 * s} x2={x + cx * s + 9 * s * Math.cos(spin)} y2={y + 4 * s + 9 * s * Math.sin(spin)} stroke={C.gold} strokeWidth={2} />
      </g>
    ))}
  </g>
);

// Plant: sawtooth roof, chimney, door, conveyor window
const Plant: React.FC<{x: number; y: number; w: number; p?: number; col?: string; smoke?: boolean}> = ({x, y, w, p = 1, col = C.white, smoke = true}) => {
  const f = useCurrentFrame();
  const k = w / 400, h = 200 * k;
  const teeth = Array.from({length: 4}, (_, i) => `L${x + (i * 100 + 50) * k} ${y - 60 * k} L${x + (i * 100 + 100) * k} ${y}`).join(' ');
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={`M${x} ${y + h} L${x} ${y} ${teeth} L${x + w} ${y + h} Z`} stroke={col} strokeWidth={4} fill="rgba(12,23,38,0.92)" {...draw(p)} />
      <path d={`M${x + 320 * k} ${y - 60 * k} L${x + 320 * k} ${y - 150 * k} L${x + 350 * k} ${y - 150 * k} L${x + 350 * k} ${y - 48 * k}`} stroke={col} strokeWidth={4} fill="rgba(12,23,38,0.92)" opacity={cl(p * 2 - 1)} />
      <rect x={x + 30 * k} y={y + 70 * k} width={230 * k} height={60 * k} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      {p > 0.6 && Array.from({length: 6}, (_, i) => {
        const bx = x + 30 * k + (((f * 1.6 + i * 40) % 240) / 240) * 220 * k;
        return <rect key={i} x={bx} y={y + 82 * k} width={10 * k} height={38 * k} rx={2} fill={C.goldHi} opacity={0.8} />;
      })}
      <rect x={x + 290 * k} y={y + 100 * k} width={70 * k} height={100 * k} stroke={col} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      {smoke && p > 0.6 && [0, 1, 2].map((i) => {
        const q = ((f + i * 25) % 75) / 75;
        return <circle key={i} cx={x + 335 * k + 20 * q * k} cy={y - 160 * k - 70 * q * k} r={(10 + 14 * q) * k} fill={C.line} opacity={0.6 * (1 - q)} />;
      })}
    </g>
  );
};

const Coin: React.FC<{cx: number; cy: number; r?: number; o?: number}> = ({cx, cy, r = 22, o = 1}) => (
  <g opacity={o}><circle cx={cx} cy={cy} r={r} fill="rgba(212,175,106,0.25)" stroke={C.goldHi} strokeWidth={3} /><text x={cx} y={cy + r * 0.38} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r} fill={C.goldHi}>$</text></g>
);

// ---------- scenes ----------
// S1 · hook: "2.2B SERVINGS A DAY" + a conveyor of generic bottles + the company's own plant mostly empty
const S1: React.FC<{tBillion: number; tBottle: number}> = ({tBillion, tBottle}) => {
  const f = useCurrentFrame();
  const pNo = prog(f, tBottle - 2, 10);
  const pulse = 1 + 0.04 * Math.sin(f / 6) * (1 - prog(f, tBillion + 10, 10)) + 0.06 * Math.max(0, 1 - Math.abs(f - tBillion) / 8);
  return (
    <AbsoluteFill>
      <Kicker text="COCA-COLA · 2026" at={-20} />
      <div style={{position: 'absolute', left: 70, top: 385, fontFamily: SERIF, fontSize: 190, lineHeight: 1, color: C.goldHi, transform: `scale(${pulse})`, transformOrigin: '0% 60%', textShadow: '0 0 30px rgba(243,223,169,0.35)'}}>2.2B</div>
      <Label x={75} y={585} w={420} align="left" size={24} color={C.white} text={'SERVINGS OF ITS\nDRINKS · EVERY DAY'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* conveyor of bottles streaming left to right across the frame */}
        <line x1={60} y1={900} x2={940} y2={900} stroke={C.line} strokeWidth={5} strokeDasharray="22 14" strokeDashoffset={-f * 4} />
        {Array.from({length: 11}, (_, i) => {
          const x = ((i * 92 + f * 3) % 1012) + 20;
          const o = interpolate(x, [20, 80, 790, 870], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <g key={i} opacity={o}><Bottle x={x} y={722} s={1} fill={0.55 + 0.3 * rnd(`f${i}`)} /></g>;
        })}
        {/* the company's own plant, small, at the right: who bottles them? */}
        <g transform={`translate(0 ${3 * Math.sin(f / 14)})`}><Plant x={600} y={480} w={300} col={C.dim} smoke={false} /></g>
        {/* X across most of the stream on "bottle" */}
        <g opacity={pNo}>
          <circle cx={780} cy={540} r={115} stroke={C.gold} strokeWidth={5} fill="none" {...draw(pNo)} />
        </g>
      </svg>
      <Label x={560} y={680} w={380} size={22} color={C.white} text="BOTTLED BY COCA-COLA?" o={1 - pNo * 0.4} />
      <Label x={560} y={1000} w={380} size={34} font={SANS} weight={800} ls={1} color={C.goldHi} text="MOST: NO" o={pNo} />
      <Source text="SOURCE: THE COCA-COLA COMPANY, 'THE COCA-COLA SYSTEM' (2025–26)" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

// S2 · it makes the concentrate: a locked drum + the recipe card
const S2: React.FC<{tConc: number; tRecipe: number}> = ({tConc, tRecipe}) => {
  const f = useCurrentFrame();
  const pD = prog(f, 0, 22);
  const pR = prog(f, tConc + 12, 24);
  const drip = (f % 30) / 30;
  return (
    <AbsoluteFill>
      <Kicker text="WHAT IT MAKES" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g style={{filter: GLOW}}><Drum x={120} y={560} s={1.15} p={pD} lock={prog(f, tRecipe, 10)} /></g>
        {/* drops falling from the tap */}
        {pD > 0.8 && [0, 1].map((i) => { const q = (drip + i * 0.5) % 1; return <circle key={i} cx={246} cy={940 + q * 90} r={7} fill={C.goldHi} opacity={(1 - q) * 0.9} />; })}
        <line x1={420} y1={720} x2={560} y2={720} stroke={C.gold} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-f * 2} opacity={pR} />
        <g transform={`rotate(${-4 + 2 * Math.sin(f / 20)} 690 720)`}><Recipe x={580} y={560} s={1} p={pR} /></g>
      </svg>
      <Label x={100} y={1035} w={330} size={22} color={C.goldHi} text="THE COMPANY" o={prog(f, tConc, 10)} />
      <Label x={560} y={880} w={300} size={20} color={DIM} text="THE PART THAT\nHOLDS THE RECIPE" o={prog(f, tRecipe, 10)} />
    </AbsoluteFill>
  );
};

// S3 · 200+ independent bottlers: buy → mix → bottle → deliver
const S3: React.FC<{t200: number; tBuy: number; tMix: number; tBottle: number; tDeliver: number}> = ({t200, tBuy, tMix, tBottle, tDeliver}) => {
  const f = useCurrentFrame();
  const pNet = prog(f, 0, 24);
  const steps = [
    {t: tBuy, label: 'BUY'},
    {t: tMix, label: 'MIX'},
    {t: tBottle, label: 'BOTTLE'},
    {t: tDeliver, label: 'DELIVER'},
  ];
  const n = Math.round(200 * prog(f, t200 - 6, 26));
  return (
    <AbsoluteFill>
      <Kicker text="200+ BOTTLING PARTNERS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* fan of bottler dots radiating from a small drum */}
        <g transform="translate(0 0)"><Drum x={455} y={415} s={0.42} p={1} /></g>
        {Array.from({length: 40}, (_, i) => {
          const a = Math.PI * (0.08 + 0.84 * (i % 20) / 19);
          const r = 170 + (i >= 20 ? 90 : 0);
          const x = 501 + r * Math.cos(a) * 1.55, y = 470 + r * Math.sin(a) * 0.48;
          const on = prog(f, t200 - 6 + i * 0.6, 8);
          const q = ((f * 2 + i * 13) % 60) / 60;
          return (
            <g key={i} opacity={pNet}>
              <line x1={501} y1={520} x2={x} y2={y} stroke={C.line} strokeWidth={1.5} opacity={on} />
              <circle cx={501 + (x - 501) * q} cy={520 + (y - 520) * q} r={3} fill={C.goldHi} opacity={on * (1 - q)} />
              <circle cx={x} cy={y} r={9} fill={on > 0.5 ? C.gold : 'none'} stroke={C.gold} strokeWidth={2} />
            </g>
          );
        })}
        {/* the four steps */}
        {steps.map((s, i) => {
          const x = 70 + i * 222, y = 830;
          const p = prog(f, s.t - 4, 10);
          const act = Math.max(0, 1 - Math.abs(f - s.t - 6) / 18);
          return (
            <g key={i} opacity={0.35 + 0.65 * p}>
              <rect x={x} y={y} width={190} height={190} rx={14} stroke={p > 0.5 ? C.gold : C.line} strokeWidth={3 + 2 * act} fill="rgba(12,23,38,0.9)" />
              {i === 0 && <><Coin cx={x + 70} cy={y + 95} r={30} o={1} /><Coin cx={x + 120} cy={y + 95 - 18 * p} r={30} o={p} /></>}
              {i === 1 && <g>
                <path d={`M${x + 45} ${y + 50} L${x + 45} ${y + 150} L${x + 145} ${y + 150} L${x + 145} ${y + 50}`} stroke={C.white} strokeWidth={3} fill="none" />
                <rect x={x + 47} y={y + 90} width={96} height={58} fill="rgba(212,175,106,0.3)" />
                <line x1={x + 95} y1={y + 35} x2={x + 95 + 22 * Math.sin(f / 4) * p} y2={y + 130} stroke={C.goldHi} strokeWidth={4} />
              </g>}
              {i === 2 && [0, 1, 2].map((j) => <Bottle key={j} x={x + 28 + j * 48} y={y + 40} s={0.72} p={cl(p * 1.5 - j * 0.2)} fill={0.8} />)}
              {i === 3 && <Truck x={x + 12 + 10 * p} y={y + 130} s={0.95} spin={f / 3} />}
              <text x={x + 95} y={y + 228} textAnchor="middle" fontFamily={MONO} fontSize={24} letterSpacing={3} fill={p > 0.5 ? C.goldHi : DIM}>{s.label}</text>
              {i < 3 && <path d={`M${x + 194} ${y + 95} L${x + 218} ${y + 95}`} stroke={C.gold} strokeWidth={3} opacity={p} />}
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 70, width: 870, top: 618, textAlign: 'center', fontFamily: SERIF, fontSize: 96, color: C.goldHi, opacity: prog(f, t200 - 6, 8)}}>{n}{n >= 200 ? '+' : ''}</div>
      <Label x={70} y={725} w={870} size={22} color={C.white} text="INDEPENDENT BOTTLERS" o={prog(f, t200 + 6, 10)} />
      <Source text="SOURCES: COCA-COLA CO. SYSTEM PAGE; FORM 10-K FY2025 ('INDEPENDENT CONTRACTORS')" at={10} y={1150} />
    </AbsoluteFill>
  );
};

// S4 · the heavy lifting is theirs: plant + trucks on the partner side; the company holds only the drum
const S4: React.FC<{tPlants: number; tTrucks: number; tHeavy: number; tTheir: number}> = ({tPlants, tTrucks, tHeavy, tTheir}) => {
  const f = useCurrentFrame();
  const pP = prog(f, tPlants - 6, 18);
  const pT = prog(f, tTrucks - 4, 12);
  const pH = prog(f, tHeavy - 2, 12);
  const pTh = prog(f, tTheir - 2, 10);
  const tilt = 9 * pH;
  return (
    <AbsoluteFill>
      <Kicker text="WHO CARRIES THE WEIGHT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* balance beam: light drum on the left, heavy plant on the right */}
        <g transform={`rotate(${tilt} 505 720)`}>
          <line x1={150} y1={720} x2={860} y2={720} stroke={C.gold} strokeWidth={6} />
          <g transform="translate(0 0)"><Drum x={180} y={570} s={0.45} p={1} lock={1} /></g>
          <Plant x={560} y={580} w={290} p={pP} />
        </g>
        <path d="M505 720 L455 840 L555 840 Z" stroke={C.gold} strokeWidth={4} fill="rgba(212,175,106,0.12)" />
        {/* trucks leaving the plant */}
        {[0, 1, 2].map((i) => {
          const q = ((f * 2.2 + i * 110) % 330) / 330;
          return <Truck key={i} x={500 - 460 * q} y={990} s={0.9} o={pT * interpolate(q, [0, 0.1, 0.85, 1], [0, 1, 1, 0])} spin={f / 3} />;
        })}
        <line x1={60} y1={1008} x2={940} y2={1008} stroke={C.line} strokeWidth={3} strokeDasharray="20 14" strokeDashoffset={f * 4} opacity={pT} />
      </svg>
      <Label x={100} y={450} w={300} size={20} align="left" color={C.goldHi} text="COCA-COLA" o={1} />
      <Label x={560} y={440} w={230} size={20} align="left" color={C.white} text="950+ PLANTS" o={pP} />
      <Label x={70} y={1060} w={870} font={SANS} weight={800} size={44} ls={0} color={C.goldHi} text="THEIR BUSINESS" o={pTh} />
      <Source text="950+ PRODUCTION FACILITIES IN THE SYSTEM · COCA-COLA CO. (2025–26)" at={tPlants} y={1150} />
    </AbsoluteFill>
  );
};

// S5 · company-owned bottlers' share of revenue: 52% (2015) → 12% (2025), two columns
const S5: React.FC<{t52: number; t2025: number; t12: number}> = ({t52, t2025, t12}) => {
  const f = useCurrentFrame();
  const pA = prog(f, 0, 16);
  const pA2 = prog(f, 6, Math.max(20, t52 - 6));
  const pA3 = prog(f, t52 - 4, 10);
  const pB = prog(f, 8, 16);
  const pB2 = prog(f, t12 - 6, 14);
  const H = 440, base = 1060;
  const col = (x: number, pct: number, p: number, p2: number, p3: number, year: string, txt: string) => (
    <g>
      <rect x={x} y={base - H} width={220} height={H} stroke={C.line} strokeWidth={3} fill="rgba(12,23,38,0.8)" opacity={p} />
      <rect x={x} y={base - H * pct * p2} width={220} height={H * pct * p2} fill="rgba(212,175,106,0.55)" stroke={C.goldHi} strokeWidth={3} />
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={x} y1={base - H * k} x2={x + 220} y2={base - H * k} stroke={C.line} strokeWidth={1} opacity={p * 0.6} />)}
      <text x={x + 110} y={base + 44} textAnchor="middle" fontFamily={MONO} fontSize={30} letterSpacing={4} fill={C.white} opacity={p}>{year}</text>
      <text x={x + 110} y={base - H * pct - 24} textAnchor="middle" fontFamily={SERIF} fontSize={90} fill={C.goldHi} opacity={p3}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Kicker text="REVENUE FROM BOTTLERS IT OWNS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {col(150, 0.52, pA, pA2, pA3, '2015', '52%')}
        {col(620, 0.12, pB, pB2, pB2, '2025', '12%')}
        <text x={730} y={base - H * 0.5} textAnchor="middle" fontFamily={SERIF} fontSize={110} fill={C.line} opacity={pB * (1 - prog(f, t2025 - 4, 8))}>?</text>
        <path d={`M390 ${base - H * 0.52} Q505 ${base - H * 0.52 - 30} 600 ${base - H * 0.12 - 60}`} stroke={C.gold} strokeWidth={4} fill="none" strokeDasharray="12 10" strokeDashoffset={-f * 2} opacity={pB2} />
      </svg>
      <Label x={70} y={430} w={870} size={20} color={DIM} text="SHARE OF NET REVENUES · BOTTLING INVESTMENTS SEGMENT" o={pA} />
      <Source text="SOURCE: COCA-COLA CO., 'THE COCA-COLA SYSTEM' (2015 VS 2025); FORM 10-K FY2025" at={4} y={1150} />
    </AbsoluteFill>
  );
};

// S6 · sold to partners, kept the recipe and the brand: plants slide across a divider and get SOLD tags
const S6: React.FC<{tSold: number; tPartners: number; tRecipe: number; tBrand: number}> = ({tSold, tPartners, tRecipe, tBrand}) => {
  const f = useCurrentFrame();
  const pR = prog(f, tRecipe - 4, 12);
  const pBr = prog(f, tBrand - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="REFRANCHISING" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={505} y1={440} x2={505} y2={1080} stroke={C.line} strokeWidth={3} strokeDasharray="14 10" />
        {[0, 1, 2].map((i) => {
          const q = prog(f, tSold - 8 + i * 10, 30);
          const x = 110 + q * 450 + (i % 2) * 50, y = 590 + i * 170;
          return (
            <g key={i}>
              <Plant x={x} y={y} w={180} p={1} smoke={false} col={q > 0.6 ? C.white : C.dim} />
              <g opacity={prog(f, tSold - 8 + i * 10 + 26, 8)} transform={`translate(${x + 120} ${y - 30}) rotate(-12)`}>
                <rect x={0} y={-24} width={90} height={36} rx={4} fill="rgba(212,175,106,0.9)" />
                <text x={45} y={2} textAnchor="middle" fontFamily={MONO} fontSize={20} letterSpacing={3} fill={C.obsidian}>SOLD</text>
              </g>
            </g>
          );
        })}
        {/* kept: the recipe card and a brand seal on the company side */}
        <g style={{filter: GLOW}} opacity={pR}><Recipe x={110} y={820} s={0.62} p={pR} /></g>
        <g opacity={pBr} style={{filter: GLOW}} transform={`translate(340 900) rotate(${f * 0.6})`}>
          {Array.from({length: 12}, (_, i) => { const a = (i * 30 * Math.PI) / 180; return <line key={i} x1={62 * Math.cos(a)} y1={62 * Math.sin(a)} x2={74 * Math.cos(a)} y2={74 * Math.sin(a)} stroke={C.gold} strokeWidth={4} />; })}
          <circle r={56} stroke={C.goldHi} strokeWidth={4} fill="rgba(212,175,106,0.16)" />
        </g>
        <text x={340} y={912} textAnchor="middle" fontFamily={MONO} fontSize={22} letterSpacing={3} fill={C.goldHi} opacity={pBr}>BRAND</text>
      </svg>
      <Label x={70} y={430} w={420} size={22} color={C.goldHi} text="COCA-COLA" o={1} />
      <Label x={530} y={430} w={410} size={22} color={C.white} text="PARTNERS" o={prog(f, tPartners - 4, 10)} />
      <Label x={70} y={1060} w={420} size={20} color={C.goldHi} text="KEPT" o={pR} />
    </AbsoluteFill>
  );
};

// S7 · about a third of every sales dollar was operating profit (Q3 2026: 33.4%)
const S7: React.FC<{tThird: number; tOp: number}> = ({tThird, tOp}) => {
  const f = useCurrentFrame();
  const pBill = prog(f, 0, 18);
  const pF = prog(f, tThird - 4, 18);
  const pO = prog(f, tOp - 4, 12);
  const x = 150, y = 560, w = 720, h = 330;
  return (
    <AbsoluteFill>
      <Kicker text="Q3 2026" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`rotate(${-3 + 1.5 * Math.sin(f / 18)} 510 725)`}>
          <rect x={x} y={y} width={w} height={h} rx={14} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.92)" {...draw(pBill)} />
          <rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} rx={8} stroke={C.line} strokeWidth={2} fill="none" opacity={pBill} />
          <rect x={x + 18} y={y + 18} width={(w - 36) * 0.334 * pF} height={h - 36} rx={8} fill="rgba(212,175,106,0.5)" />
          <line x1={x + 18 + (w - 36) * 0.334} y1={y + 6} x2={x + 18 + (w - 36) * 0.334} y2={y + h - 6} stroke={C.goldHi} strokeWidth={4} strokeDasharray="10 8" opacity={pF} />
          <circle cx={x + w / 2 + 60} cy={y + h / 2} r={80} stroke={C.white} strokeWidth={3} fill="none" opacity={pBill} />
          <text x={x + w / 2 + 60} y={y + h / 2 + 32} textAnchor="middle" fontFamily={SERIF} fontSize={100} fill={C.white} opacity={pBill}>$1</text>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 70, top: 960, fontFamily: SERIF, fontSize: 120, lineHeight: 1, color: C.goldHi, opacity: pF}}>≈ ⅓</div>
      <Label x={330} y={975} w={610} align="left" size={24} color={C.white} text={'OPERATING MARGIN\n33.4% · Q3 2026'} o={pO} />
      <Label x={70} y={440} w={870} size={22} color={DIM} text="EVERY SALES DOLLAR" o={pBill} />
      <Source text="SOURCE: COCA-COLA CO. Q3 2026 RESULTS, 27 OCT 2026" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S8 · payoff: it sells the recipe; partners carry the bottles outward. Wordmark in the last second.
const S8: React.FC<{tDrinks: number; tRecipe: number; tPartners: number; tBottles: number; end: number}> = ({tDrinks, tRecipe, tPartners, tBottles, end}) => {
  const f = useCurrentFrame();
  const out = prog(f, end - 30, 14);
  const pStrike = prog(f, tDrinks, 10);
  const pR = prog(f, tRecipe - 6, 14);
  const pP = prog(f, tPartners - 6, 14);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE BLUEPRINT" at={0} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* "drinks" with a strike, then the recipe at the center with bottles carried outward */}
          <g opacity={1 - pR * 0.85} transform={`translate(0 ${6 * Math.sin(f / 9)}) rotate(${4 * Math.sin(f / 13)} 509 670)`}><Bottle x={470} y={560} s={1.3} fill={0.55 + 0.25 * prog(f, 0, 40)} /></g>
          {[0, 1, 2, 3, 4, 5].map((i) => { const q = ((f * 1.2 + i * 20) % 120) / 120; return <circle key={i} cx={490 + 14 * Math.sin(i * 2 + f / 10)} cy={760 - q * 160} r={3 + (i % 3)} fill={C.goldHi} opacity={0.6 * Math.sin(q * Math.PI) * (1 - pR)} />; })}
          <line x1={400} y1={700} x2={620} y2={620} stroke={C.gold} strokeWidth={6} {...draw(pStrike)} opacity={1 - pR} />
          <g style={{filter: GLOW}} opacity={pR}><Recipe x={420} y={600} s={0.72} p={pR} /></g>
          {Array.from({length: 12}, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + 0.2;
            const q = (((f - tPartners) * 1.4 + i * 17) % 100) / 100;
            const r = 175 + q * 145;
            const bx = 505 + r * Math.cos(a) * 1.05, by = 705 + r * Math.sin(a) * 0.72;
            return <g key={i} opacity={pP * interpolate(q, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}><Bottle x={bx - 15} y={by - 42} s={0.5} fill={0.8} /></g>;
          })}
          <circle cx={505} cy={705} r={175} stroke={C.line} strokeWidth={2} strokeDasharray="10 10" strokeDashoffset={f} fill="none" opacity={pP} />
        </svg>
        <Label x={70} y={1025} w={870} font={SANS} weight={800} size={46} ls={0} color={C.goldHi} text="IT SELLS THE RECIPE" o={pR} />
        <Label x={70} y={1090} w={870} size={22} color={C.white} text="PARTNERS CARRY THE BOTTLES" o={prog(f, tBottles - 4, 10)} />
        <Label x={70} y={1168} w={870} size={18} color={DIM} text="INTERPRETATION" o={prog(f, tRecipe, 10)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Drum x={395} y={560} s={1} p={1} lock={1} /></g>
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

export const CocaColaConcentrate: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tBillion={WT('L1', 'billion')} tBottle={WT('L1', 'bottle')} />,
    <S2 tConc={r(1, WT('L2', 'concentrate'))} tRecipe={r(1, WT('L2', 'recipe'))} />,
    <S3 t200={r(2, WT('L3', '200'))} tBuy={r(2, WT('L3', 'buy'))} tMix={r(2, WT('L3', 'mix'))} tBottle={r(2, WT('L3', 'bottle'))} tDeliver={r(2, WT('L3', 'deliver'))} />,
    <S4 tPlants={r(3, WT('L4', 'plants'))} tTrucks={r(3, WT('L4', 'trucks'))} tHeavy={r(3, WT('L4', 'heavy'))} tTheir={r(3, WT('L4', 'their'))} />,
    <S5 t52={r(4, WT('L5', '52'))} t2025={r(4, WT('L5', '2025'))} t12={r(4, WT('L5', '12'))} />,
    <S6 tSold={r(5, WT('L6', 'sold'))} tPartners={r(5, WT('L6', 'partners'))} tRecipe={r(5, WT('L6', 'recipe'))} tBrand={r(5, WT('L6', 'brand'))} />,
    <S7 tThird={r(6, WT('L7', 'third'))} tOp={r(6, WT('L7', 'operating'))} />,
    <S8 tDrinks={r(7, WT('L8', 'drinks'))} tRecipe={r(7, WT('L8', 'recipe'))} tPartners={r(7, WT('L8', 'partners'))} tBottles={r(7, WT('L8', 'bottles'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 740, 700, 660, 800, 760, 720, 720];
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
      <Audio src={staticFile('cb/coca-cola-concentrate/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'billion')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L1', 'bottle')} file="stamp.wav" vol={0.12} />
      <SFX at={WT('L3', '200')} file="shimmer.wav" vol={0.14} />
      <SFX at={WT('L5', '12')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', 'sold')} file="stamp.wav" vol={0.12} />
      <SFX at={WT('L8', 'recipe')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
