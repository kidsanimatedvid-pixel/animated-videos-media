// Corporate Blueprint #027 — Outback's owner and the gift cards nobody used
// Sources: Bloomin' Brands Form 10-Q for the 13 weeks ended 27 Sep 2026 (filed 6 Nov 2026): net loss attributable to Bloomin' Brands
//  $2,182K (2025: $45,859K); total revenues $944,345K; change in accounting estimate for gift card breakage increased revenue by $13.2M and
//  net income by $9.9M ("updated estimated redemption patterns for gift cards that were impacted by the COVID-19 pandemic, which have
//  experienced a sustained decline in redemptions"); breakage "estimated based on historical redemption patterns" and "recognized over time
//  in proportion to actual gift card redemptions"; deferred gift card revenue $273,895K at 27 Sep 2026. Bloomin' Brands 10-K FY2025
//  (filed 25 Feb 2026) unearned gift card revenue rollforward: gift card breakage $18,587K (2025), $17,163K (2024), $19,045K (2023).
//  Second source: Fortune, 17 Dec 2026 (C. Measom). Our arithmetic: −2.182 − 9.9 = −12.1 ($M, >5×); 13.2 / 18.587 = 71%.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './outback-gift-card-breakage.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const OUTBACK_FRAMES = Math.round(vo.total * FPS) + 6;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$€.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o?: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o = 1, color = C.gold, size = 26, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number; serif?: boolean}> = ({x, y, text, o = 1, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1, serif = false}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 400 : 800, fontSize: size, lineHeight: 1, letterSpacing: serif ? 0 : -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- drawings ----------
// gift card with a ribbon band and bow; origin = centre, 340 x 214
const GCard: React.FC<{x: number; y: number; s?: number; p?: number; o?: number; col?: string; rot?: number; dash?: boolean; label?: boolean}> = ({x, y, s = 1, p = 1, o = 1, col = C.gold, rot = 0, dash = false, label = true}) => {
  const d = dash ? {strokeDasharray: '12 10'} : draw(p);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={col} strokeWidth={5 / s} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <rect x={-170} y={-107} width={340} height={214} rx={18} fill={dash ? 'none' : GFILL} fillOpacity={dash ? 0 : cl(p * 1.4 - 0.4)} {...d} />
      <path d="M-70 -107 L-70 107" strokeWidth={14 / s} opacity={dash ? 0.4 : 0.55} {...d} />
      <path d="M-70 -30 Q-120 -80 -112 -36 Q-108 -14 -70 -30 Q-20 -80 -28 -36 Q-32 -14 -70 -30 Z" fill={dash ? 'none' : C.goldLo} fillOpacity={dash ? 0 : 0.6 * p} {...d} />
      {label && <g opacity={dash ? 0.5 : cl(p * 2 - 1)}>
        <Tx x={60} y={-46} t="GIFT" size={34} col={C.goldHi} mono={false} ls={4} />
        <Tx x={60} y={-8} t="CARD" size={34} col={C.goldHi} mono={false} ls={4} />
        <path d="M10 50 L150 50" stroke={C.line} strokeWidth={6} />
        <path d="M10 76 L110 76" stroke={C.line} strokeWidth={6} />
      </g>}
    </g>
  );
};
// a gift envelope (card sleeve) with a tag; origin = centre, 420 x 280
const Sleeve: React.FC<{x: number; y: number; s?: number; p?: number; open?: number}> = ({x, y, s = 1, p = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinejoin="round">
    <path d="M-210 -140 L210 -140 L210 140 L-210 140 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d={`M-210 -140 L0 ${-140 + 150 * (1 - open) - 120 * open} L210 -140`} {...draw(p)} />
    <path d="M-210 140 L-40 10 M210 140 L40 10" stroke={C.line} {...draw(p)} />
  </g>
);
// cash drawer seen from the front; origin = centre top of the drawer, 460 wide
const Drawer: React.FC<{x: number; y: number; p?: number; out?: number}> = ({x, y, p = 1, out = 0}) => (
  <g transform={`translate(${x} ${y})`} stroke={C.white} strokeWidth={5} fill="none" strokeLinejoin="round">
    <path d="M-230 -150 L230 -150 L230 0 L-230 0 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <rect x={-190} y={-125} width={200} height={90} rx={8} stroke={C.line} {...draw(p)} />
    {[0, 1, 2].map((i) => <rect key={i} x={50 + i * 50} y={-120} width={36} height={22} rx={4} stroke={C.line} {...draw(p)} />)}
    <g transform={`translate(0 ${out * 70})`}>
      <path d="M-250 0 L250 0 L250 70 L-250 70 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      {[-150, -50, 50, 150].map((cx) => <path key={cx} d={`M${cx - 40} 18 L${cx + 40} 18`} stroke={C.gold} strokeWidth={4} opacity={out} />)}
      <path d="M-40 50 L40 50" {...draw(p)} />
    </g>
  </g>
);
// plate under a cloche; origin = centre of the plate rim
const Cloche: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; dash?: boolean; lift?: number}> = ({x, y, s = 1, p = 1, col = C.white, dash = false, lift = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} fill="none" strokeLinecap="round" strokeDasharray={dash ? '12 10' : undefined}>
    <ellipse cx={0} cy={8} rx={190} ry={26} {...(dash ? {} : draw(p))} />
    <g transform={`translate(0 ${-lift * 60}) rotate(${-lift * 8})`}>
      <path d="M-160 0 Q-160 -170 0 -170 Q160 -170 160 0 Z" fill={dash ? 'none' : FILL} fillOpacity={dash ? 0 : cl(p * 1.4 - 0.4)} {...(dash ? {} : draw(p))} />
      <circle cx={0} cy={-186} r={14} {...(dash ? {} : draw(p))} />
      <path d="M-110 -40 Q-104 -110 -40 -134" stroke={C.goldLo} opacity={0.8 * p} />
    </g>
  </g>
);
const Coin: React.FC<{x: number; y: number; s?: number; o?: number; glow?: boolean}> = ({x, y, s = 1, o = 1, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter={glow ? GLOW : undefined}>
    <ellipse rx={34} ry={11} cy={8} fill={C.goldLo} stroke={C.gold} strokeWidth={3} />
    <ellipse rx={34} ry={11} fill={GFILL} stroke={C.gold} strokeWidth={3} />
  </g>
);
// estimate dial: needle angle a in degrees, −90..90; origin = centre of the arc
const Dial: React.FC<{x: number; y: number; a: number; p?: number; r?: number}> = ({x, y, a, p = 1, r = 170}) => (
  <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
    <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`} stroke={C.white} strokeWidth={6} {...draw(p)} />
    {Array.from({length: 11}, (_, i) => { const t = (-90 + i * 18) * Math.PI / 180; return <path key={i} d={`M${Math.sin(t) * (r - 10)} ${-Math.cos(t) * (r - 10)} L${Math.sin(t) * (r - (i % 5 ? 30 : 46))} ${-Math.cos(t) * (r - (i % 5 ? 30 : 46))}`} stroke={C.line} strokeWidth={4} opacity={p} />; })}
    <g transform={`rotate(${a})`}><path d={`M0 0 L0 ${-(r - 36)}`} stroke={C.goldHi} strokeWidth={7} opacity={p} /></g>
    <circle r={14} fill={C.gold} stroke="none" opacity={p} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{tLost: number; t22: number; end: number}> = ({tLost, t22, end}) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 22) * 6;
  const slide = prog(f, 0, end);
  return (
    <AbsoluteFill>
      <Kicker text="BLOOMIN' BRANDS · Q3 2026" at={-20} />
      <Label x={70} y={385} w={870} align="left" size={22} color={C.dim} text="OWNER OF OUTBACK STEAKHOUSE" />
      <Svg>
        <Sleeve x={505} y={760} s={1.05} p={1} open={0.35 + 0.65 * slide} />
        <GCard x={505} y={720 - 150 * slide + bob} s={1.05} rot={-4 + 4 * slide} p={1} />
        {/* the loss tag hanging off the sleeve */}
        <path d="M700 900 L780 960" stroke={C.gold} strokeWidth={3} />
      </Svg>
      <Big x={70} y={960} w={870} align="center" size={150} text="−$2.2M" s={pulse(f, t22 + 6, 0.025)} />
      <Label x={70} y={1110} w={870} size={24} color={C.white} o={prog(f, tLost - 10, 10)} text="NET LOSS, 13 WEEKS TO 27 SEP 2026" />
      <Source text="BLOOMIN' BRANDS 10-Q, FILED 6 NOV 2026" at={-20} y={1180} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tWithout: number; tFive: number; tBigger: number}> = ({tWithout, tFive, tBigger}) => {
  const f = useCurrentFrame();
  const g = prog(f, tWithout - 4, tFive - tWithout + 10);
  const sc = 50; // px per $M
  const ax = 560;
  const fade1 = prog(f, tWithout, 14);
  return (
    <AbsoluteFill>
      <Kicker text="WITHOUT THE GIFT CARDS" at={-20} />
      <Svg>
        <path d={`M70 ${ax} L940 ${ax}`} stroke={C.line} strokeWidth={4} />
        <Tx x={78} y={ax - 14} t="$0" size={20} col={C.dim} a="start" />
        <rect x={150} y={ax} width={260} height={2.2 * sc} fill={GFILL} stroke={C.gold} strokeWidth={5} />
        <rect x={600} y={ax} width={260} height={12.1 * sc * g} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-f * 1.5} />
        {Array.from({length: 4}, (_, i) => (
          <GCard key={i} x={730} y={ax + 80 + i * 105} s={0.42} rot={-8 + i * 5} dash o={0.6 * cl(g * 4 - i)} label={false} />
        ))}
      </Svg>
      <Big x={130} y={ax + 2.2 * sc + 24} w={300} align="center" size={64} text="−$2.2M" />
      <Label x={130} y={ax + 2.2 * sc + 100} w={300} size={20} color={C.gold} text={'AS REPORTED'} />
      <Big x={580} y={ax + 12.1 * sc * g - 92} w={300} align="center" size={52} color={C.white} text="−$12.1M" o={prog(f, tFive - 10, 10)} s={pulse(f, tBigger, 0.04)} />
      <Label x={560} y={440} w={380} align="right" size={22} color={C.white} o={prog(f, tWithout - 6, 12)} text={'WITHOUT THE $9.9M\nGIFT-CARD CHANGE'} />
      <Label x={70} y={440} w={420} align="left" size={22} color={C.gold} o={fade1} text={'BLOOMIN\' BRANDS\nQ3 2026 NET RESULT'} />
      <Label x={70} y={1160} w={500} align="left" size={30} color={C.goldHi} o={prog(f, tFive - 6, 10)} text="MORE THAN 5×" />
      <Label x={70} y={1205} w={870} align="left" size={18} color={C.dim} o={prog(f, tFive - 6, 10)} text="OUR ARITHMETIC: −$2.2M − $9.9M NET INCOME EFFECT" />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tCard: number; tTurn: number; tMoney: number}> = ({tCard, tTurn, tMoney}) => {
  const f = useCurrentFrame();
  const spin = Math.cos(f / 9);
  const morph = prog(f, tTurn - 6, tMoney - tTurn + 12);
  const q = prog(f, -8, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={-20} />
      <Svg>
        <g transform={`translate(330 820) scale(${0.25 + 0.75 * Math.abs(spin)} 1) translate(-330 -820)`}>
          <GCard x={330} y={820} s={0.95} p={1} col={spin > 0 ? C.gold : C.white} label={spin > 0} o={1 - 0.6 * morph} />
        </g>
        <path d={`M520 820 L${520 + 130 * morph} 820`} stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${610 + 20 * morph} 796 L${630 + 20 * morph} 820 L${610 + 20 * morph} 844`} stroke={C.goldHi} strokeWidth={6} fill="none" opacity={morph} />
        {Array.from({length: 6}, (_, i) => <Coin key={i} x={790} y={890 - i * 18} s={1.3} o={cl(morph * 6 - i)} glow={i === 5} />)}
      </Svg>
      <Big x={70} y={390} w={870} align="center" size={300} serif text="?" o={q} s={pulse(f, tCard, 0.05)} />
      <Label x={70} y={1060} w={870} size={24} color={C.white} o={prog(f, tTurn - 4, 10)} text="A CARD NOBODY USES  →  MONEY" />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tCash: number; tUntil: number; tOwes: number; tMeal: number}> = ({tCash, tUntil, tOwes, tMeal}) => {
  const f = useCurrentFrame();
  const out = prog(f, -6, 16) * (1 - prog(f, tCash + 16, 12));
  const coinsIn = prog(f, tCash - 12, 18);
  const plate = prog(f, tUntil - 10, 22);
  const owe = prog(f, tOwes - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="CASH NOW, MEAL LATER" at={-20} />
      <Svg>
        <Drawer x={300} y={640} p={prog(f, -14, 20)} out={out} />
        {[0, 1, 2].map((i) => <Coin key={i} x={220 + i * 80} y={interpolate(coinsIn, [0, 1], [440, 700]) - i * 6} s={1.1} o={coinsIn * (1 - prog(f, tCash + 16, 10))} />)}
        <Tx x={300} y={850} t="CASH: TODAY" size={22} col={C.gold} ls={3} o={coinsIn} />
        <Cloche x={720} y={680} s={0.95} p={plate} lift={Math.max(0, Math.sin(f / 18)) * 0.25 * owe} />
        <Tx x={720} y={760} t="OWED: 1 MEAL" size={22} col={C.white} ls={3} o={owe} />
        <path d="M470 600 Q600 520 640 560" stroke={C.line} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={owe} />
      </Svg>
      <div style={{position: 'absolute', left: 70, top: 880, width: 870, opacity: prog(f, tUntil + 6, 12), border: `3px solid ${C.gold}`, padding: '22px 28px', background: 'rgba(12,23,38,0.85)', boxSizing: 'border-box'}}>
        <div style={{fontFamily: MONO, fontSize: 21, letterSpacing: 2, color: C.dim}}>UNSPENT GIFT CARDS ON ITS BOOKS, 27 SEP 2026</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.white, marginTop: 8, letterSpacing: -1}}>$273.9M <span style={{fontFamily: MONO, fontWeight: 500, fontSize: 22, color: C.gold, letterSpacing: 2}}>OWED, NOT YET REVENUE</span></div>
      </div>
      <Source text="BLOOMIN' BRANDS 10-Q: DEFERRED GIFT CARD REVENUE" at={-20} y={1170} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tNever: number; tEst: number; tCounts: number; tSpent: number}> = ({tNever, tEst, tCounts, tSpent}) => {
  const f = useCurrentFrame();
  const N = 10;
  const lost = [2, 7]; // illustrative
  const ret = (i: number) => prog(f, 6 + i * 7, 26);
  const dial = prog(f, tEst - 6, 24);
  const drip = prog(f, tCounts - 4, tSpent - tCounts + 20);
  return (
    <AbsoluteFill>
      <Kicker text="THE ESTIMATE" at={-20} />
      <Svg>
        {Array.from({length: N}, (_, i) => {
          const isLost = lost.includes(i);
          const r = ret(i);
          const x0 = 120 + i * 78;
          const y = 520 + (isLost ? r * 40 : -r * 0) + Math.sin(f / 15 + i) * 4;
          return <g key={i}>
            <rect x={x0 - 30} y={y - 46} width={60} height={92} rx={8} fill={isLost ? 'none' : GFILL} stroke={isLost ? C.white : C.gold} strokeWidth={4} strokeDasharray={isLost ? '9 8' : undefined} opacity={isLost ? 1 - 0.6 * r : 1} />
            <path d={`M${x0 - 30} ${y - 10} L${x0 + 30} ${y - 10}`} stroke={isLost ? C.white : C.goldLo} strokeWidth={6} opacity={isLost ? 0.4 : 0.8} />
            {!isLost && <path d={`M${x0} ${y + 60} L${x0} ${y + 60 + 40 * r}`} stroke={C.gold} strokeWidth={3} opacity={r} />}
          </g>;
        })}
        <Tx x={70} y={690} t="SPENT" size={20} col={C.gold} a="start" ls={3} o={ret(3)} />
        <Tx x={276} y={690} t="NEVER BACK" size={20} col={C.white} a="middle" ls={3} o={ret(2)} />
        <Dial x={300} y={930} a={-60 + 70 * dial} p={prog(f, tNever + 4, 16)} />
        <Tx x={300} y={980} t="ESTIMATE FROM PAST PATTERNS" size={19} col={C.dim} ls={2} o={dial} />
        {/* jar filling slowly as other cards are spent */}
        <g opacity={prog(f, tCounts - 10, 12)}>
          <path d="M640 760 L640 960 Q640 990 670 990 L850 990 Q880 990 880 960 L880 760" fill="none" stroke={C.white} strokeWidth={5} />
          <rect x={646} y={984 - 200 * drip} width={228} height={200 * drip} fill={GFILL} />
          {Array.from({length: 5}, (_, i) => { const t = ((f + i * 11) % 55) / 55; return <Coin key={i} x={700 + i * 30} y={700 + t * (280 - 200 * drip)} s={0.6} o={drip > 0 && drip < 1 ? 1 - t : 0} />; })}
          <Tx x={760} y={1030} t="COUNTED AS OTHER CARDS ARE USED" size={17} col={C.gold} ls={1} />
        </g>
      </Svg>
      <Label x={70} y={1090} w={870} align="left" size={18} color={C.dim} o={prog(f, tNever, 12)} text="ILLUSTRATION · METHOD AS DESCRIBED IN THE 10-Q" />
      <Source text="10-Q: 'ESTIMATED BASED ON HISTORICAL REDEMPTION PATTERNS'" at={-20} y={1170} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tPandemic: number; tBack: number; tLess: number}> = ({tPandemic, tBack, tLess}) => {
  const f = useCurrentFrame();
  const curve = prog(f, -4, tLess - 4 + 24);
  const pts = Array.from({length: 40}, (_, i) => { const x = 110 + i * 20.5; const y = 600 + 380 * (1 - Math.exp(-i / 9)) * 0.9 + Math.sin(i * 1.3) * 6; return [x, y]; });
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const exp = pts.map(([x], i) => { const y = 600 + 380 * (1 - Math.exp(-i / 16)) * 0.65; return `${i ? 'L' : 'M'}${x} ${y}`; }).join(' ');
  const head = pts[Math.min(35, Math.floor(curve * 39))];
  const q = prog(f, tLess - 4, 14);
  return (
    <AbsoluteFill>
      <Kicker text="SINCE THE PANDEMIC" at={-20} />
      <Svg>
        <path d="M110 560 L110 1000 L940 1000" stroke={C.line} strokeWidth={4} fill="none" />
        <Tx x={118} y={552} t="CARDS COMING BACK" size={18} col={C.dim} a="start" ls={2} />
        <Tx x={936} y={1034} t="TIME →" size={18} col={C.dim} a="end" ls={2} />
        <path d={exp} stroke={C.white} strokeWidth={4} fill="none" strokeDasharray="10 10" opacity={prog(f, tPandemic - 6, 14) * 0.7} />
        <path d={d} stroke={C.gold} strokeWidth={6} fill="none" {...draw(curve)} />
        <GCard x={head[0]} y={head[1] - 70} s={0.32} p={1} rot={Math.sin(f / 10) * 8} label={false} />
        <Tx x={600} y={745} t="EXPECTED" size={18} col={C.white} ls={2} o={prog(f, tPandemic - 6, 14) * 0.8} />
        <Tx x={700} y={950} t="ACTUAL" size={18} col={C.gold} ls={2} o={prog(f, tBack - 4, 12)} />
      </Svg>
      <Label x={70} y={1060} w={870} align="left" size={26} color={C.white} o={q} text={'"A SUSTAINED DECLINE IN REDEMPTIONS"'} />
      <Label x={70} y={1104} w={870} align="left" size={18} color={C.dim} o={q} text="ILLUSTRATIVE CURVE · QUOTE: BLOOMIN' BRANDS 10-Q, NOV 2026" />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tChanged: number; tCounted: number; t132: number; tOnce: number}> = ({tChanged, tCounted, t132, tOnce}) => {
  const f = useCurrentFrame();
  const turn = prog(f, tChanged - 6, 22);
  const stamp = prog(f, tChanged + 10, 8);
  const pour = prog(f, tCounted - 8, 20);
  return (
    <AbsoluteFill>
      <Kicker text="CHANGE IN ESTIMATE" at={-20} />
      <Svg>
        <Dial x={505} y={700} r={200} a={10 + 60 * turn} p={1} />
        <Tx x={300} y={740} t="OLD" size={20} col={C.dim} ls={3} />
        <Tx x={710} y={740} t="NEW" size={20} col={C.gold} ls={3} o={turn} />
        <g transform={`translate(505 450) rotate(-6) scale(${1 + 0.4 * (1 - stamp)})`} opacity={stamp}>
          <rect x={-230} y={-34} width={460} height={68} fill={C.obsidian} stroke={C.goldHi} strokeWidth={5} />
          <Tx x={0} y={12} t="FEWER CARDS WILL BE USED" size={26} col={C.goldHi} mono={false} ls={1} />
        </g>
        {Array.from({length: 14}, (_, i) => <Coin key={i} x={505 + (rnd(`c${i}`) - 0.5) * 300 * pour} y={790 + pour * 30 - (i % 7) * 12 * pour} s={0.9} o={pour} glow={i === 13} />)}
      </Svg>
      <Big x={70} y={870} w={870} align="center" size={170} text="$13.2M" o={prog(f, t132 - 6, 8)} s={pulse(f, t132 + 6, 0.025)} />
      <Label x={70} y={1060} w={870} size={24} color={C.white} o={prog(f, tOnce - 10, 10)} text="ADDED TO REVENUE IN ONE QUARTER (Q3 2026)" />
      <Label x={70} y={1100} w={870} size={20} color={C.gold} o={prog(f, tOnce - 4, 10)} text="+$9.9M TO NET INCOME" />
      <Source text="BLOOMIN' BRANDS 10-Q, Q3 2026 · FORTUNE, 17 DEC 2026" at={-20} y={1170} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tTwo: number; tUnused: number; t2025: number}> = ({tTwo, tUnused, t2025}) => {
  const f = useCurrentFrame();
  const sc = 26; // px per $M
  const yr = prog(f, -6, tUnused + 10);
  const q = prog(f, tTwo - 8, 20);
  const base = 1000;
  const stack = (x: number, h: number, col: string, p: number) => Array.from({length: Math.floor(h * p / 22)}, (_, i) => (
    <rect key={i} x={x + (i % 2 ? 4 : -4)} y={base - 22 - i * 22} width={240} height={18} rx={4} fill={col === C.gold ? GFILL : FILL} stroke={col} strokeWidth={3} />
  ));
  return (
    <AbsoluteFill>
      <Kicker text="ONE QUARTER VS. ONE YEAR" at={-20} />
      <Svg>
        <path d={`M70 ${base} L940 ${base}`} stroke={C.line} strokeWidth={4} />
        {stack(140, 18.587 * sc, C.white, yr)}
        {stack(580, 13.2 * sc, C.gold, q)}
        <path d={`M560 ${base - 18.587 * sc} L840 ${base - 18.587 * sc}`} stroke={C.white} strokeWidth={3} strokeDasharray="10 10" opacity={q} />
        <Tx x={260} y={base + 40} t="ALL OF 2025" size={22} ls={3} />
        <Tx x={700} y={base + 40} t="Q3 2026 CHANGE" size={22} col={C.gold} ls={3} o={q} />
      </Svg>
      <Big x={140} y={base - 18.587 * sc - 90} w={240} align="center" size={64} color={C.white} text="$18.6M" o={yr} />
      <Big x={580} y={base - 13.2 * sc - 90} w={240} align="center" size={64} text="$13.2M" o={q} />
      <Label x={560} y={410} w={380} align="right" size={44} color={C.goldHi} o={prog(f, tTwo - 2, 10)} text="71%" />
      <Label x={560} y={470} w={380} align="right" size={18} color={C.dim} o={prog(f, tTwo - 2, 10)} text="(OUR ARITHMETIC)" />
      <Label x={70} y={1060} w={870} align="left" size={20} color={C.dim} o={yr} text="GIFT CARD BREAKAGE: CARDS EXPECTED NEVER TO BE USED" />
      <Source text="BLOOMIN' BRANDS 10-K FY2025 · 10-Q Q3 2026" at={-20} y={1170} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tForgot: number; tRevenue: number; tDecides: number; end: number}> = ({tForgot, tRevenue, tDecides, end}) => {
  const f = useCurrentFrame();
  const wm = prog(f, end - 34, 14);
  const drawer = prog(f, -10, 22);
  const line = prog(f, tRevenue - 6, tDecides - tRevenue + 10);
  const dim = prog(f, tForgot, 30);
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT" at={-20} />
      <Svg>
        {/* an open kitchen drawer: keys, a receipt, the card */}
        <path d="M110 640 L560 640 L600 900 L70 900 Z" fill={FILL} stroke={C.white} strokeWidth={5} {...draw(drawer)} />
        <path d="M70 900 L600 900 L600 960 L70 960 Z" fill={FILL} stroke={C.white} strokeWidth={5} {...draw(drawer)} />
        <path d="M300 925 L370 925" stroke={C.white} strokeWidth={6} strokeLinecap="round" opacity={drawer} />
        <g opacity={drawer}>
          <circle cx={200} cy={700} r={20} fill="none" stroke={C.line} strokeWidth={4} />
          <path d="M218 708 L270 730 L266 742 M250 722 L246 734" stroke={C.line} strokeWidth={4} fill="none" />
          <path d="M420 670 L500 660 L512 760 L432 770 Z" fill="none" stroke={C.line} strokeWidth={4} />
        </g>
        <GCard x={330} y={800} s={0.55} p={drawer} rot={-10} o={1 - 0.5 * dim} col={C.gold} />
        {/* ledger */}
        <g opacity={prog(f, tRevenue - 10, 12)}>
          <rect x={680} y={600} width={250} height={340} fill={FILL} stroke={C.white} strokeWidth={5} />
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M705 ${650 + i * 46} L${i === 5 ? 860 : 905} ${650 + i * 46}`} stroke={i === 5 ? C.goldHi : C.line} strokeWidth={6} opacity={i === 5 ? line : 1} />)}
          <Tx x={805} y={630} t="REVENUE" size={18} col={C.gold} ls={3} />
        </g>
        <path d="M430 780 Q560 600 700 880" stroke={C.goldHi} strokeWidth={4} fill="none" strokeDasharray="10 10" strokeDashoffset={-f * 2} {...{opacity: line}} />
      </Svg>
      <Label x={70} y={430} w={870} size={24} color={C.white} o={prog(f, -6, 12)} text="A FORGOTTEN GIFT CARD" />
      <Label x={70} y={1030} w={870} size={24} color={C.goldHi} o={prog(f, tDecides - 8, 14)} text="BECOMES REVENUE WHEN THE COMPANY EXPECTS IT WON'T BE USED" />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const OutbackGiftCardBreakage: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tLost={a('L1', 'lost', 0)} t22={a('L1', '$2.2', 0)} end={cut[1]} />,
    <S2 tWithout={a('L2', 'without', 1)} tFive={a('L2', 'five', 1)} tBigger={a('L2', 'bigger', 1)} />,
    <S3 tCard={a('L3', 'card', 2)} tTurn={a('L3', 'turn', 2)} tMoney={a('L3', 'money', 2)} />,
    <S4 tCash={a('L4', 'cash', 3)} tUntil={a('L4', 'until', 3)} tOwes={a('L4', 'owes', 3)} tMeal={a('L4', 'meal', 3)} />,
    <S5 tNever={a('L5', 'never', 4)} tEst={a('L5', 'estimates', 4)} tCounts={a('L5', 'counts', 4)} tSpent={a('L5', 'spent', 4)} />,
    <S6 tPandemic={a('L6', 'pandemic', 5)} tBack={a('L6', 'back', 5)} tLess={a('L6', 'less', 5)} />,
    <S7 tChanged={a('L7', 'changed', 6)} tCounted={a('L7', 'counted', 6)} t132={a('L7', '$13', 6)} tOnce={a('L7', 'once', 6)} />,
    <S8 tTwo={a('L8', 'two', 7)} tUnused={a('L8', 'unused', 7)} t2025={a('L8', '2025', 7)} />,
    <S9 tForgot={a('L9', 'forgotten', 8)} tRevenue={a('L9', 'revenue', 8)} tDecides={a('L9', 'decides', 8)} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [720, 700, 730, 680, 760, 800, 760, 860, 800];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 8 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/outback-gift-card-breakage/vo.wav')} />
      <Audio src={staticFile('sfx/px_unsolved-story-documentary-music.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', 'bigger') + 18} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', 'cash') + 14} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L7', '$13') + 34} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L9', 'back') + 16} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
