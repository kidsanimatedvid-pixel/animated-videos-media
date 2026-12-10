// Corporate Blueprint #013 — How Starbucks holds its customers' money: prepaid cards, app balances and Stars
// (Starbucks FY2026 Form 10-K, fiscal year ended 27 Sep 2026: stored value cards and loyalty program deferred revenue $1,678.7m;
//  revenue deferred from card activations, reloads and Stars earned $15,130.7m; breakage $198.2m company-operated + $24.0m licensed)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './starbucks-card-float.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const SBUX_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,-]/g, '').startsWith(w.toLowerCase()));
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

// ---------- drawings (original, generic: no brand marks) ----------
// takeaway cup, x = centre, y = bottom
const Cup: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; steam?: boolean; dashed?: boolean}> = ({x, y, s = 1, p = 1, col = C.white, steam = true, dashed = false}) => {
  const f = useCurrentFrame();
  const h = 230 * s, tw = 82 * s, bw = 60 * s;
  const body = `M${x - bw} ${y} L${x - tw} ${y - h} L${x + tw} ${y - h} L${x + bw} ${y} Z`;
  const lid = `M${x - tw - 10 * s} ${y - h} L${x - tw - 4 * s} ${y - h - 22 * s} L${x - tw + 12 * s} ${y - h - 34 * s} L${x + tw - 12 * s} ${y - h - 34 * s} L${x + tw + 4 * s} ${y - h - 22 * s} L${x + tw + 10 * s} ${y - h} Z`;
  const sy0 = y - h * 0.62, sy1 = y - h * 0.3;
  const k0 = (sy0 - (y - h)) / h, k1 = (sy1 - (y - h)) / h;
  const wAt = (k: number) => tw - (tw - bw) * k;
  const sleeve = `M${x - wAt(k0) - 2} ${sy0} L${x + wAt(k0) + 2} ${sy0} L${x + wAt(k1) + 2} ${sy1} L${x - wAt(k1) - 2} ${sy1} Z`;
  const dash = dashed ? {strokeDasharray: '12 10'} : draw(p);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={body} stroke={col} strokeWidth={3.5} fill={dashed ? 'none' : 'rgba(12,23,38,0.92)'} fillOpacity={cl(p * 2 - 0.8)} {...dash} />
      <path d={sleeve} stroke={C.gold} strokeWidth={3} fill={dashed ? 'none' : 'rgba(212,175,106,0.18)'} opacity={cl(p * 2 - 0.6)} {...(dashed ? {strokeDasharray: '12 10'} : {})} />
      <path d={lid} stroke={col} strokeWidth={3.5} fill={dashed ? 'none' : 'rgba(19,35,58,0.95)'} opacity={cl(p * 2 - 0.4)} {...(dashed ? {strokeDasharray: '12 10'} : {})} />
      {steam && [-1, 0, 1].map((i) => {
        const ph = f / 10 + i * 1.7;
        const sx = x + i * 30 * s;
        const top = y - h - 40 * s;
        return <path key={i} d={`M${sx} ${top} C ${sx + 18 * s * Math.sin(ph)} ${top - 40 * s}, ${sx - 18 * s * Math.sin(ph)} ${top - 70 * s}, ${sx + 10 * s * Math.sin(ph + 1)} ${top - 110 * s}`} stroke={C.goldHi} strokeWidth={3} opacity={0.35 + 0.25 * Math.sin(ph)} />;
      })}
    </g>
  );
};
// prepaid card, x,y = top-left
const Card: React.FC<{x: number; y: number; w?: number; o?: number; col?: string; bal?: string; balCol?: string; rot?: number}> = ({x, y, w = 200, o = 1, col = C.gold, bal, balCol = C.goldHi, rot = 0}) => {
  const h = w * 0.63;
  return (
    <g opacity={o} transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.07} stroke={col} strokeWidth={3} fill="rgba(19,35,58,0.95)" />
      <ellipse cx={x + w * 0.17} cy={y + h * 0.3} rx={w * 0.06} ry={w * 0.085} stroke={col} strokeWidth={2.5} fill="none" />
      <path d={`M${x + w * 0.17} ${y + h * 0.3 - w * 0.07} Q${x + w * 0.13} ${y + h * 0.3} ${x + w * 0.17} ${y + h * 0.3 + w * 0.07}`} stroke={col} strokeWidth={2} fill="none" />
      <line x1={x + w * 0.1} y1={y + h * 0.78} x2={x + w * 0.45} y2={y + h * 0.78} stroke={C.line} strokeWidth={4} strokeLinecap="round" />
      {bal && <text x={x + w * 0.92} y={y + h * 0.42} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={w * 0.17} fill={balCol}>{bal}</text>}
    </g>
  );
};
const starPts = (cx: number, cy: number, r: number) =>
  Array.from({length: 10}, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(' ');
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 16, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={C.goldHi} stroke={C.goldLo} strokeWidth={2} />
    <circle cx={x} cy={y} r={r * 0.65} fill="none" stroke={C.goldLo} strokeWidth={1.5} />
  </g>
);

// ---------- scenes ----------
// S1 · hook: $1.68B owed — in coffee. A cup on the counter, an IOU receipt printing without end
const S1: React.FC<{tBn: number; tCoffee: number}> = ({tBn, tCoffee}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.06 * Math.max(0, 1 - Math.abs(f - tBn) / 9);
  const ring = prog(f, tCoffee - 4, 12);
  const scroll = (f * 2.2) % 46;
  return (
    <AbsoluteFill>
      <Kicker text="STARBUCKS · SEPT 2026" at={-20} />
      <div style={{position: 'absolute', left: 64, top: 395, fontFamily: SERIF, fontSize: 200, lineHeight: 1, color: C.goldHi, transform: `scale(${pop})`, transformOrigin: '5% 70%', textShadow: '0 0 30px rgba(243,223,169,0.35)'}}>$1.68B</div>
      <Label x={72} y={612} w={520} align="left" size={24} color={C.white} text={'OWED TO CUSTOMERS'} o={1} />
      <Label x={72} y={648} w={520} align="left" size={24} color={C.goldHi} text={'PAYABLE IN COFFEE'} o={0.5 + 0.5 * ring} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* counter */}
        <line x1={70} y1={1040} x2={940} y2={1040} stroke={C.line} strokeWidth={5} />
        {/* the IOU receipt: printer slot + paper spilling over the counter */}
        <rect x={110} y={760} width={300} height={70} rx={10} stroke={C.gold} strokeWidth={3} fill="rgba(19,35,58,0.95)" />
        <rect x={140} y={812} width={240} height={8} rx={4} fill={C.obsidian} stroke={C.goldLo} strokeWidth={2} />
        <defs><clipPath id="rc"><rect x={150} y={816} width={220} height={226} /></clipPath></defs>
        <g clipPath="url(#rc)">
          <rect x={154} y={816} width={212} height={240} fill="rgba(244,241,234,0.08)" stroke={C.white} strokeWidth={2} />
          {Array.from({length: 7}, (_, i) => {
            const yy = 826 + i * 46 + scroll - 46;
            return (
              <g key={i}>
                <text x={170} y={yy + 22} fontFamily={MONO} fontSize={20} fill={C.white} opacity={0.8}>IOU</text>
                <text x={352} y={yy + 22} textAnchor="end" fontFamily={MONO} fontSize={20} fill={C.goldHi}>1 COFFEE</text>
                <line x1={170} y1={yy + 34} x2={350} y2={yy + 34} stroke={C.line} strokeWidth={2} strokeDasharray="4 6" />
              </g>
            );
          })}
        </g>
        <g style={{filter: ring > 0.3 ? GLOW : undefined}}>
          <Cup x={700} y={1036} s={1.15} col={ring > 0.3 ? C.goldHi : C.white} />
        </g>
        <circle cx={700} cy={890} r={180} stroke={C.gold} strokeWidth={3} fill="none" opacity={ring * 0.8} {...draw(ring)} />
      </svg>
      <Source text="UNSPENT CARD BALANCES + UNREDEEMED STARS (DEFERRED REVENUE) AT 27 SEP 2026 · STARBUCKS FY2026 10-K" at={-20} y={1100} />
    </AbsoluteFill>
  );
};

// S2 · where it sits: a gift card, an app balance and Stars pour into one jar marked "NOT SPENT YET"
const S2: React.FC<{tCards: number; tApp: number; tStars: number; tYet: number}> = ({tCards, tApp, tStars, tYet}) => {
  const f = useCurrentFrame();
  const pre = prog(f, -4, 14) * 0.35;
  const pC = Math.max(pre, prog(f, tCards - 6, 12)), pA = Math.max(pre, prog(f, tApp - 6, 12)), pS = Math.max(pre, prog(f, tStars - 6, 12)), pJar = prog(f, -4, 16);
  const fill = interpolate(f, [0, tYet + 20], [0.1, 0.72], {extrapolateRight: 'clamp'});
  const jx = 505, jTop = 820, jBot = 1060, jw = 150;
  const flow = (sx: number, sy: number, p: number, kind: 'coin' | 'star', n = 4) => Array.from({length: n}, (_, i) => {
    const q = ((f * 0.03 + i / n) % 1);
    const x = interpolate(q, [0, 1], [sx, jx + (i - 1.5) * 30]);
    const y = interpolate(q, [0, 1], [sy, jTop + 30]) - 60 * Math.sin(q * Math.PI);
    const o = p * interpolate(q, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
    return kind === 'coin' ? <Coin key={i} x={x} y={y} r={11} o={o} /> : <polygon key={i} points={starPts(x, y, 14)} fill={C.goldHi} opacity={o} />;
  });
  return (
    <AbsoluteFill>
      <Kicker text="WHERE IT SITS" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* card */}
        <g opacity={pC} transform={`translate(0 ${(1 - pC) * 30})`}><Card x={80} y={470} w={210} rot={-6 + 2 * Math.sin(f / 14)} bal="$25" /></g>
        {/* phone with an app balance */}
        <g opacity={pA} transform={`translate(0 ${(1 - pA) * 30})`}>
          <rect x={432} y={420} width={146} height={270} rx={22} stroke={C.white} strokeWidth={3.5} fill="rgba(19,35,58,0.95)" />
          <rect x={448} y={450} width={114} height={210} rx={8} stroke={C.line} strokeWidth={2} fill="rgba(12,23,38,0.9)" />
          <Card x={458} y={470} w={94} col={C.gold} />
          <text x={505} y={600} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={C.goldHi}>$18.40</text>
          <rect x={466} y={618} width={78} height={22} rx={11} fill={C.gold} opacity={0.6 + 0.4 * Math.sin(f / 6)} />
        </g>
        {/* Stars */}
        <g opacity={pS}>
          {[0, 1, 2, 3, 4].map((i) => {
            const cx = 760 + (i % 3) * 60 + (i > 2 ? 30 : 0), cy = 500 + (i > 2 ? 80 : 0) + 8 * Math.sin(f / 10 + i);
            return <polygon key={i} points={starPts(cx, cy, 26)} stroke={C.gold} strokeWidth={3} fill="rgba(243,223,169,0.25)" transform={`rotate(${(f + i * 20) * 0.6} ${cx} ${cy})`} />;
          })}
        </g>
        {/* jar */}
        <path d={`M${jx - jw} ${jTop} L${jx - jw} ${jBot - 20} Q${jx - jw} ${jBot} ${jx - jw + 20} ${jBot} L${jx + jw - 20} ${jBot} Q${jx + jw} ${jBot} ${jx + jw} ${jBot - 20} L${jx + jw} ${jTop}`} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.6)" {...draw(pJar)} />
        <rect x={jx - jw + 6} y={jBot - (jBot - jTop - 10) * fill} width={2 * jw - 12} height={(jBot - jTop - 10) * fill - 4} rx={14} fill="rgba(212,175,106,0.45)" />
        <path d={`M${jx - jw + 6} ${jBot - (jBot - jTop - 10) * fill + 6 * Math.sin(f / 7)} Q${jx} ${jBot - (jBot - jTop - 10) * fill - 10} ${jx + jw - 6} ${jBot - (jBot - jTop - 10) * fill + 6 * Math.cos(f / 7)}`} stroke={C.goldHi} strokeWidth={3} fill="none" />
        {flow(185, 600, pC, 'coin')}
        {flow(505, 700, pA, 'coin')}
        {flow(820, 560, pS, 'star', 3)}
      </svg>
      <Label x={70} y={650} w={240} size={22} color={C.gold} text="CARDS" o={pC} />
      <Label x={385} y={702} w={240} size={22} color={C.gold} text="APP" o={pA} />
      <Label x={720} y={650} w={220} size={22} color={C.gold} text="STARS" o={pS} />
      <Label x={jx - 200} y={1075} w={400} size={24} color={C.goldHi} text="NOT SPENT YET" o={prog(f, tYet - 6, 10)} />
    </AbsoluteFill>
  );
};

// S3 · the trick: pay first, drink later — a coin crosses at once, the cup arrives at the end of a long wait
const S3: React.FC<{tPay: number; tDrink: number}> = ({tPay, tDrink}) => {
  const f = useCurrentFrame();
  const pAxis = prog(f, -4, 14), pCoin = prog(f, tPay - 4, 10), pCup = prog(f, tDrink - 4, 14);
  const head = interpolate(f, [0, tDrink + 20], [150, 860], {extrapolateRight: 'clamp'});
  const ay = 900;
  return (
    <AbsoluteFill>
      <Kicker text="THE TRICK" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={150} y1={ay} x2={880} y2={ay} stroke={C.line} strokeWidth={5} {...draw(pAxis)} />
        {Array.from({length: 8}, (_, i) => <line key={i} x1={150 + i * 104} y1={ay - 10} x2={150 + i * 104} y2={ay + 10} stroke={C.line} strokeWidth={3} opacity={pAxis} />)}
        <line x1={head} y1={ay - 30} x2={head} y2={ay + 30} stroke={C.goldHi} strokeWidth={4} />
        {/* the coin goes in at once */}
        <g transform={`translate(0 ${(1 - pCoin) * -120})`} style={{filter: GLOW}}><Coin x={160} y={ay - 70} r={34} o={pCoin} /></g>
        <text x={160} y={ay - 60} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={C.goldLo} opacity={pCoin}>$</text>
        {/* the long wait */}
        <path d={`M210 ${ay - 140} C 380 ${ay - 240}, 620 ${ay - 240}, 790 ${ay - 150}`} stroke={C.gold} strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={-f} fill="none" opacity={pAxis} />
        {/* clock */}
        <g opacity={pAxis}>
          <circle cx={505} cy={560} r={70} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.9)" />
          <line x1={505} y1={560} x2={505 + 50 * Math.sin(f / 6)} y2={560 - 50 * Math.cos(f / 6)} stroke={C.goldHi} strokeWidth={4} strokeLinecap="round" />
          <line x1={505} y1={560} x2={505 + 32 * Math.sin(f / 72)} y2={560 - 32 * Math.cos(f / 72)} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
        </g>
        {/* cup at the end */}
        <g opacity={0.35 + 0.65 * pCup} style={{filter: pCup > 0.5 ? GLOW : undefined}}><Cup x={830} y={ay - 20} s={0.55} col={pCup > 0.5 ? C.goldHi : C.white} dashed={pCup < 0.5} steam={pCup > 0.5} /></g>
      </svg>
      <Label x={70} y={ay + 34} w={200} align="left" size={24} color={C.goldHi} text="PAY" o={pCoin} />
      <Label x={690} y={ay + 34} w={250} align="right" size={24} color={pCup > 0.5 ? C.goldHi : DIM} text="DRINK" o={pAxis} />
      <Label x={355} y={650} w={300} size={20} color={DIM} text="THE WAIT" o={pAxis} />
      <Label x={70} y={1040} w={870} align="left" size={20} color={DIM} text="TIME → · ILLUSTRATIVE" o={pAxis} ls={3} />
    </AbsoluteFill>
  );
};

// S4 · $15.1B loaded or earned in FY2026: cards and Stars stream into a reservoir that fills to the number
const S4: React.FC<{tLoaded: number; tBn: number}> = ({tLoaded, tBn}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.05 * Math.max(0, 1 - Math.abs(f - tBn) / 9);
  const lvl = interpolate(f, [0, tBn + 6], [0.12, 1], {extrapolateRight: 'clamp'});
  const rx = 160, rw = 760, rTop = 760, rBot = 1050;
  return (
    <AbsoluteFill>
      <Kicker text="FISCAL 2026" at={-10} />
      <div style={{position: 'absolute', left: 66, top: 395, fontFamily: SERIF, fontSize: 170, lineHeight: 1, color: C.goldHi, transform: `scale(${pop})`, transformOrigin: '5% 70%', textShadow: '0 0 30px rgba(243,223,169,0.3)'}}>$15.1B</div>
      <Label x={72} y={575} w={600} align="left" size={22} color={C.white} text={'LOADED ONTO CARDS\nOR EARNED AS STARS'} o={prog(f, tLoaded - 6, 10)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* streams falling into the reservoir */}
        {Array.from({length: 14}, (_, i) => {
          const q = ((f * 0.028 + i / 14) % 1);
          const x = 600 + ((i * 53) % 300);
          const y = interpolate(q, [0, 1], [430, rBot - (rBot - rTop) * lvl]);
          const o = interpolate(q, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
          return i % 3 === 0
            ? <polygon key={i} points={starPts(x, y, 13)} fill={C.goldHi} opacity={o} />
            : i % 3 === 1 ? <Card key={i} x={x - 22} y={y - 14} w={44} o={o} /> : <Coin key={i} x={x} y={y} r={11} o={o} />;
        })}
        <rect x={rx} y={rTop} width={rw} height={rBot - rTop} rx={18} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.6)" />
        <rect x={rx + 6} y={rBot - (rBot - rTop - 6) * lvl} width={rw - 12} height={(rBot - rTop - 6) * lvl - 6} rx={14} fill="rgba(212,175,106,0.5)" />
        <path d={`M${rx + 6} ${rBot - (rBot - rTop - 6) * lvl + 5 * Math.sin(f / 6)} Q${rx + rw / 2} ${rBot - (rBot - rTop - 6) * lvl - 12} ${rx + rw - 6} ${rBot - (rBot - rTop - 6) * lvl + 5 * Math.cos(f / 6)}`} stroke={C.goldHi} strokeWidth={3} fill="none" />
      </svg>
      <Source text="CARD ACTIVATIONS, RELOADS AND STARS EARNED · YEAR TO 27 SEP 2026 · STARBUCKS FY2026 10-K, NOTE 11" at={0} y={1090} />
    </AbsoluteFill>
  );
};

// S5 · cash first: the till already holds the money; the drink is still a dashed outline
const S5: React.FC<{tCash: number; tDrink: number}> = ({tCash, tDrink}) => {
  const f = useCurrentFrame();
  const pTill = prog(f, -4, 14), pCash = prog(f, tCash - 4, 12), pCup = prog(f, tDrink - 6, 12);
  const open = 60 * pCash;
  return (
    <AbsoluteFill>
      <Kicker text="CASH FIRST" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* till */}
        <g opacity={pTill}>
          <rect x={110} y={560} width={360} height={260} rx={16} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.95)" {...draw(pTill)} />
          <rect x={150} y={600} width={280} height={90} rx={8} stroke={C.line} strokeWidth={3} fill="rgba(12,23,38,0.95)" />
          <text x={410} y={662} textAnchor="end" fontFamily={MONO} fontSize={40} fill={C.goldHi}>PAID</text>
          {Array.from({length: 8}, (_, i) => <rect key={i} x={160 + (i % 4) * 68} y={710 + Math.floor(i / 4) * 42} width={52} height={30} rx={6} stroke={C.line} strokeWidth={2} fill="none" />)}
          {/* drawer */}
          <g transform={`translate(0 ${open})`}>
            <rect x={100} y={820} width={380} height={70} rx={8} stroke={C.gold} strokeWidth={4} fill="rgba(19,35,58,0.98)" />
            {[0, 1, 2, 3, 4].map((i) => <Coin key={i} x={150 + i * 70} y={846 - 4 * Math.abs(Math.sin(f / 8 + i))} r={20} o={pCash} />)}
          </g>
        </g>
        {/* coins dropping in */}
        {Array.from({length: 3}, (_, i) => {
          const q = ((f * 0.04 + i / 3) % 1);
          return <Coin key={i} x={290 + (i - 1) * 60} y={interpolate(q, [0, 1], [440, 840])} r={14} o={pCash * interpolate(q, [0, 0.15, 0.8, 1], [0, 1, 1, 0])} />;
        })}
        {/* drink not made yet */}
        <Cup x={760} y={900} s={0.95} col={DIM} dashed steam={false} />
        <text x={760} y={740} textAnchor="middle" fontFamily={SERIF} fontSize={90} fill={C.white} opacity={0.5 + 0.3 * Math.sin(f / 8)}>?</text>
      </svg>
      <Label x={110} y={500} w={360} size={22} color={C.goldHi} text="CASH: IN" o={pCash} />
      <Label x={620} y={500} w={280} size={22} color={DIM} text="DRINK: NOT YET" o={0.4 + 0.6 * pCup} />
      <Label x={70} y={1040} w={870} align="left" size={20} color={DIM} text="ILLUSTRATIVE" o={pTill} ls={3} />
    </AbsoluteFill>
  );
};

// S6 · some of it never gets spent: nine card balances run down to $0.00, three stay put and glow
const BAL = [12.5, 4.2, 25, 7.8, 3.4, 18, 9.1, 0.65, 15];
const STUCK = [1, 4, 7];
const S6: React.FC<{tNever: number}> = ({tNever}) => {
  const f = useCurrentFrame();
  const pRun = interpolate(f, [2, tNever + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pGlow = prog(f, tNever - 2, 10);
  return (
    <AbsoluteFill>
      <Kicker text="LEFT ON THE CARD" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {BAL.map((b, i) => {
          const stuck = STUCK.includes(i);
          const v = stuck ? b : b * (1 - pRun);
          const x = 90 + (i % 3) * 285, y = 450 + Math.floor(i / 3) * 200;
          return (
            <g key={i} style={{filter: stuck && pGlow > 0.3 ? GLOW : undefined}}>
              <Card x={x} y={y + (stuck ? 0 : 4 * Math.sin(f / 9 + i))} w={240} col={stuck ? (pGlow > 0.3 ? C.goldHi : C.gold) : C.line} bal={`$${v.toFixed(2)}`} balCol={stuck ? C.goldHi : v < 0.01 ? DIM : C.white} o={stuck ? 1 : 1 - 0.45 * pRun} />
            </g>
          );
        })}
      </svg>
      <Label x={70} y={1080} w={870} align="left" size={20} color={DIM} text="ILLUSTRATIVE BALANCES" o={1} ls={3} />
    </AbsoluteFill>
  );
};

// S7 · $222M of expected never-redeemed balances counted as revenue: leftover coins slide from the cards into a ledger column
const S7: React.FC<{tRedeem: number; tM: number; tRev: number}> = ({tRedeem, tM, tRev}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.05 * Math.max(0, 1 - Math.abs(f - tM) / 9);
  const pNum = prog(f, tM - 8, 12), pRev = prog(f, tRev - 4, 12);
  const col = interpolate(f, [0, tRev + 20], [0.1, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="BREAKAGE · FY2026" at={-10} />
      <div style={{position: 'absolute', left: 66, top: 395, fontFamily: SERIF, fontSize: 170, lineHeight: 1, color: C.goldHi, opacity: 0.25 + 0.75 * pNum, transform: `scale(${pop})`, transformOrigin: '5% 70%', textShadow: '0 0 30px rgba(243,223,169,0.3)'}}>$222M</div>
      <Label x={72} y={575} w={560} align="left" size={22} color={C.white} text={'EXPECTED NEVER\nTO BE REDEEMED'} o={prog(f, tRedeem - 8, 10)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* leftover cards on the left */}
        {[0, 1, 2].map((i) => <Card key={i} x={90 + i * 40} y={720 + i * 70} w={220} col={C.gold} bal={['$4.20', '$3.40', '$0.65'][i]} o={0.9} rot={-4 + i * 4} />)}
        {/* coins sliding to the ledger */}
        {Array.from({length: 5}, (_, i) => {
          const q = ((f * 0.032 + i / 5) % 1);
          const x = interpolate(q, [0, 1], [330, 700]), y = interpolate(q, [0, 1], [830, 1010 - 230 * col]) - 70 * Math.sin(q * Math.PI);
          return <Coin key={i} x={x} y={y} r={13} o={interpolate(q, [0, 0.1, 0.85, 1], [0, 1, 1, 0])} />;
        })}
        {/* ledger column */}
        <rect x={680} y={690} width={200} height={330} rx={10} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.8)" />
        <rect x={688} y={1012 - 300 * col} width={184} height={300 * col} rx={6} fill="rgba(212,175,106,0.55)" style={{filter: pRev > 0.5 ? GLOW : undefined}} />
        {Array.from({length: 6}, (_, i) => <line key={i} x1={690} y1={730 + i * 50} x2={870} y2={730 + i * 50} stroke={C.line} strokeWidth={2} />)}
      </svg>
      <Label x={660} y={640} w={240} size={22} color={pRev > 0.5 ? C.goldHi : C.gold} text="REVENUE" o={0.4 + 0.6 * pRev} />
      <Source text="$198.2M COMPANY-OPERATED + $24.0M LICENSED · ESTIMATED FROM REDEMPTION HISTORY · STARBUCKS FY2026 10-K, NOTE 1" at={0} y={1070} />
    </AbsoluteFill>
  );
};

// S8 · about $600,000 a day: a 24-hour dial sweeps while a counter climbs
const S8: React.FC<{tNum: number}> = ({tNum}) => {
  const f = useCurrentFrame();
  const pDial = prog(f, -4, 14), pNum = prog(f, tNum - 6, 12);
  const sweep = cl(f / 80);
  const ang = sweep * Math.PI * 2;
  const cx = 505, cy = 800, R = 200;
  const val = Math.round(610000 * sweep / 1000) * 1000;
  const x1 = cx + R * Math.sin(ang), y1 = cy - R * Math.cos(ang);
  return (
    <AbsoluteFill>
      <Kicker text="PER DAY" at={-10} />
      <div style={{position: 'absolute', left: 66, top: 395, fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: C.goldHi, opacity: 0.3 + 0.7 * pNum, textShadow: '0 0 30px rgba(243,223,169,0.3)'}}>~$600K</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R + 12} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.9)" {...draw(pDial)} />
        {sweep > 0.001 && <path d={`M${cx} ${cy} L${cx} ${cy - R} A${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`} fill="rgba(212,175,106,0.4)" />}
        {Array.from({length: 24}, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={cx + (R - (i % 6 ? 12 : 26)) * Math.sin(a)} y1={cy - (R - (i % 6 ? 12 : 26)) * Math.cos(a)} x2={cx + R * Math.sin(a)} y2={cy - R * Math.cos(a)} stroke={i % 6 ? C.line : C.gold} strokeWidth={3} opacity={pDial} />;
        })}
        <line x1={cx} y1={cy} x2={x1} y2={y1} stroke={C.goldHi} strokeWidth={5} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={10} fill={C.goldHi} />
      </svg>
      <div style={{position: 'absolute', left: cx - 200, top: cy + 40, width: 400, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.white}}>${val.toLocaleString('en-US')}</div>
      <Label x={cx - 200} y={cy - 70} w={400} size={20} color={DIM} text="24 HOURS" o={pDial} />
      <Label x={70} y={1060} w={870} align="left" size={20} color={DIM} text="OUR ARITHMETIC: $222.2M ÷ 364 DAYS (52-WEEK FISCAL YEAR)" o={pDial} ls={2} />
    </AbsoluteFill>
  );
};

// S9 · payoff: every top-up is a small loan — coins flow to the company, most come back as coffee, some never do
const S9: React.FC<{tLoan: number; tNobody: number; end: number}> = ({tLoan, tNobody, end}) => {
  const f = useCurrentFrame();
  const pIn = prog(f, -4, 14), pLoan = prog(f, tLoan - 4, 12), pNo = prog(f, tNobody - 4, 12);
  const out = prog(f, end - 34, 12);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE REAL PRODUCT" at={-10} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* you (phone) and the counter (cup) */}
          <g opacity={pIn}>
            <rect x={110} y={600} width={120} height={220} rx={18} stroke={C.white} strokeWidth={4} fill="rgba(19,35,58,0.95)" />
            <Card x={128} y={640} w={84} />
          </g>
          <g opacity={pIn}><Cup x={810} y={860} s={0.8} col={C.white} steam={false} /></g>
          {/* loan arc: coins go across */}
          <path d="M250 650 C 420 520, 620 520, 760 610" stroke={C.gold} strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={-f * 1.2} fill="none" opacity={pIn} />
          {Array.from({length: 4}, (_, i) => {
            const q = ((f * 0.03 + i / 4) % 1);
            const x = interpolate(q, [0, 1], [250, 760]), y = 650 - 4 * 130 * q * (1 - q) - 40 * q;
            return <Coin key={i} x={x} y={y} r={13} o={pIn * interpolate(q, [0, 0.1, 0.9, 1], [0, 1, 1, 0])} />;
          })}
          {/* return arc: coffee comes back, but some coins stay */}
          <path d="M760 900 C 620 990, 420 990, 250 880" stroke={C.line} strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={f * 1.2} fill="none" opacity={pIn} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${712 + i * 34} ${585 + 6 * Math.sin(f / 7 + i)})`} opacity={pNo} style={{filter: GLOW}}>
              <Coin x={0} y={0} r={15} />
            </g>
          ))}
        </svg>
        <Label x={300} y={500} w={240} size={22} color={C.goldHi} text="LOAN" o={pLoan} />
        <Label x={330} y={990} w={360} size={20} color={DIM} text="REPAID IN COFFEE" o={pIn} />
        <Label x={640} y={500} w={300} align="right" size={20} color={C.goldHi} text="NEVER COLLECTED" o={pNo} />
        <Label x={70} y={1050} w={870} align="left" size={18} color={DIM} text="INTERPRETATION" o={pIn} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Cup x={505} y={900} s={1.1} col={C.goldHi} /></g>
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

export const StarbucksCardFloat: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tBn={WT('L1', '$1.68')} tCoffee={WT('L1', 'coffee')} />,
    <S2 tCards={r(1, WT('L2', 'cards'))} tApp={r(1, WT('L2', 'app'))} tStars={r(1, WT('L2', 'stars'))} tYet={r(1, WT('L2', 'yet'))} />,
    <S3 tPay={r(2, WT('L3', 'pay'))} tDrink={r(2, WT('L3', 'drink'))} />,
    <S4 tLoaded={r(3, WT('L4', 'loaded'))} tBn={r(3, WT('L4', '$15'))} />,
    <S5 tCash={r(4, WT('L5', 'cash'))} tDrink={r(4, WT('L5', 'drink'))} />,
    <S6 tNever={r(5, WT('L6', 'never'))} />,
    <S7 tRedeem={r(6, WT('L7', 'redeem'))} tM={r(6, WT('L7', '$222'))} tRev={r(6, WT('L7', 'revenue'))} />,
    <S8 tNum={r(7, WT('L8', '$600'))} />,
    <S9 tLoan={r(8, WT('L9', 'loan'))} tNobody={r(8, WT('L9', 'nobody'))} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [820, 760, 760, 820, 760, 700, 820, 800, 760];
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
      <Audio src={staticFile('cb/starbucks-card-float/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {cut.slice(1, 9).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', '$1.68')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', 'pay')} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', '$15')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', 'never')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L7', '$222')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L9', 'nobody')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
