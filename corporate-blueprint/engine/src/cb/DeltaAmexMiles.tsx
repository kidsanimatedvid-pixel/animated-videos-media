// Corporate Blueprint #030 — Delta x American Express: the airline that sells miles
// Sources: Delta Air Lines Form 10-K for 2025 (filed 10 Feb 2026): "In 2025, remuneration from American Express totaled $8.2 billion",
//  +11% vs 2024; payments "typically due to us monthly based on the volume of miles sold"; consideration for award travel is deferred
//  and recognised "as the miles are redeemed and transportation is provided"; "In 2025, 12% of revenue miles flown on Delta were from
//  award travel" (~35M award tickets). Delta results release 13 Jan 2026: 2025 operating income $5.8B ($5,822M), revenue $63.4B,
//  Amex remuneration +11% to $8.2B. Delta Q3 2026 earnings call (9 Oct 2026): "we now expect remuneration of more than $9 billion
//  this year on the way to $10 billion". American Express 2025 Annual Report / 10-K: Delta cobrand portfolio ≈13% of worldwide billed
//  business and ≈21% of worldwide Card Member loans at 31 Dec 2025; agreement runs through the end of 2029.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './delta-amex-miles.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const DELTA_FRAMES = Math.round(vo.total * FPS) + 6;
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
const pulse = (f: number, at: number, k = 0.025) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o?: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o = 1, color = C.gold, size = 26, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o = 1, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'; serif?: boolean}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle', serif = false}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={serif ? SERIF : mono ? MONO : SANS} fontWeight={serif ? 400 : mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- drawings ----------
// generic co-brand card, centre (x,y), width 400 * s
const Card: React.FC<{x: number; y: number; s?: number; p?: number; rot?: number; col?: string}> = ({x, y, s = 1, p = 1, rot = 0, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" fill="none">
    <rect x={-200} y={-126} width={400} height={252} rx={22} fill={GFILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <rect x={-160} y={-62} width={62} height={48} rx={8} stroke={C.goldHi} opacity={p} />
    <path d="M-160 -38 L-98 -38 M-129 -62 L-129 -14" stroke={C.goldHi} strokeWidth={3 / s} opacity={p} />
    {[0, 1, 2].map((k) => <path key={k} d={`M${-70 + k * 13} -58 q 10 20 0 40`} stroke={C.gold} strokeWidth={3.5 / s} opacity={p} />)}
    <Tx x={-160} y={52} t="•••• •••• •••• 2025" size={26} col={C.goldHi} a="start" ls={2} o={p} />
    <Tx x={-160} y={98} t="CO-BRAND CARD" size={20} col={C.gold} a="start" ls={4} o={p} />
    <path d="M110 70 L178 70 M140 90 L178 90" stroke={C.gold} strokeWidth={4 / s} opacity={p * 0.8} />
  </g>
);
// generic airliner side view, origin = centre, length ~520 * s, facing right
const Jet: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round" fill="none">
    <path d="M-250 -6 Q-250 -40 -205 -40 L200 -40 Q262 -40 270 0 Q262 32 200 32 L-215 32 Q-250 32 -250 -6 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-200 -40 L-240 -130 L-195 -130 L-130 -40" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-20 10 L-110 120 L-60 120 L80 10" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M218 -24 L246 -24 L258 -8 L224 -8 Z" stroke={C.gold} strokeWidth={3.5 / s} opacity={p} />
    {Array.from({length: 11}, (_, k) => <circle key={k} cx={-170 + k * 34} cy={-14} r={6} stroke={C.gold} strokeWidth={3 / s} opacity={p} />)}
  </g>
);
// mile token: gold coin with a small plane glyph
const Mile: React.FC<{x: number; y: number; s?: number; o?: number; spin?: number}> = ({x, y, s = 1, o = 1, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.35 + 0.65 * Math.abs(Math.cos(spin)))} ${s})`} opacity={o}>
    <circle r={30} fill={GFILL} stroke={C.goldHi} strokeWidth={4} />
    <path d="M-16 2 L16 -2 M2 -12 L-4 12 M-14 -6 L-12 6" stroke={C.goldHi} strokeWidth={4} strokeLinecap="round" />
  </g>
);
// dollar coin (white = the familiar thing: cash)
const Coin: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={26} fill={FILL} stroke={C.white} strokeWidth={4} />
    <Tx x={0} y={11} t="$" size={30} col={C.white} mono={false} />
  </g>
);
// stack of banknotes, bottom-left origin, n bands
const Notes: React.FC<{x: number; y: number; w: number; h: number; p: number; col?: string; fill?: string}> = ({x, y, w, h, p, col = C.gold, fill = GFILL}) => {
  const n = 18; const shown = Math.round(n * p);
  return (
    <g stroke={col} strokeWidth={4}>
      {Array.from({length: shown}, (_, i) => <rect key={i} x={x + Math.sin(i * 2.1) * 6} y={y - (i + 1) * (h / n)} width={w} height={h / n} fill={fill} />)}
    </g>
  );
};

// ---------- scenes ----------
const S1: React.FC<{t82: number; tPaid: number; tDelta: number; t2025: number}> = ({t82, tPaid, tDelta, t2025}) => {
  const f = useCurrentFrame();
  const grow = cl(0.35 + 0.65 * f / Math.max(1, t2025 + 10));
  const bob = Math.sin(f / 14) * 6;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · ONE CARD DEAL" at={-20} />
      <Svg>
        <Card x={270} y={860} s={0.82} rot={-8 + Math.sin(f / 22) * 1.5} />
        <Jet x={700} y={820 + bob} s={0.62} />
        {Array.from({length: 7}, (_, k) => { const t = ((f + k * 9) % 63) / 63; return <Coin key={k} x={410 + t * 250} y={850 - Math.sin(t * Math.PI) * 90} s={0.8} o={Math.sin(t * Math.PI)} />; })}
        {/* cash piling under the jet: grows across the whole line */}
        <Notes x={600} y={1090} w={230} h={150 * grow} p={1} />
        <Tx x={715} y={1125} t="PAID TO DELTA" size={20} col={C.gold} ls={3} o={prog(f, tDelta - 6, 10)} />
        <Tx x={270} y={1005} t="AMERICAN EXPRESS" size={20} col={C.white} ls={3} o={prog(f, tPaid - 18, 10)} />
      </Svg>
      <Big x={70} y={420} text="$8.2B" size={150} w={700} s={pulse(f, t82 + 6)} />
      <Label x={70} y={580} w={600} align="left" size={24} color={C.white} text={'PAID BY AMERICAN EXPRESS\nTO DELTA · 2025'} o={1} />
      <Source text="Delta Air Lines 10-K 2025 (filed 10 Feb 2026)" at={0} y={1160} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tOp: number; tWhole: number; t58: number}> = ({tOp, tWhole, t58}) => {
  const f = useCurrentFrame();
  const a = prog(f, -6, 26);
  const b = prog(f, tOp - 6, Math.max(20, t58 - tOp + 8));
  const H = 520; // 8.2B
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · SAME YEAR, 2025" at={0} />
      <Svg>
        <path d="M120 1060 L880 1060" stroke={C.line} strokeWidth={4} />
        <Notes x={170} y={1060} w={240} h={H * a} p={1} />
        <Notes x={560} y={1060} w={240} h={H * 5.8 / 8.2 * b} p={1} col={C.white} fill={FILL} />
        <Tx x={290} y={1100} t="AMEX PAID DELTA" size={22} col={C.gold} ls={2} />
        <Tx x={680} y={1100} t="DELTA OPERATING PROFIT" size={22} col={C.white} ls={1} o={prog(f, tOp - 4, 10)} />
      </Svg>
      <Big x={130} y={430} w={320} align="center" size={96} text="$8.2B" o={a} />
      <Big x={520} y={430 + 520 * (1 - 5.8 / 8.2)} w={320} align="center" size={96} color={C.white} text="$5.8B" o={prog(f, t58 - 4, 8)} s={pulse(f, t58 + 6)} />
      <Label x={70} y={385} w={870} align="left" size={24} color={C.white} text="A PAYMENT, NOT PROFIT · SHOWN FOR SCALE" o={prog(f, tWhole - 6, 10)} />
      <Source text="Delta results release, 13 Jan 2026: 2025 operating income $5.8B" at={8} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tWhat: number; tBuying: number}> = ({tWhat, tBuying}) => {
  const f = useCurrentFrame();
  const q = prog(f, tWhat - 6, 14);
  const sw = Math.sin(f / 10) * 8;
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        <Card x={505} y={760} s={0.95} rot={-4} p={prog(f, -4, 18)} />
        {/* price tag hanging off the card */}
        <g transform={`translate(700 640) rotate(${20 + sw})`} opacity={q}>
          <path d="M0 0 L40 -30 L190 -30 L190 30 L40 30 Z" fill={GFILL} stroke={C.goldHi} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={34} cy={0} r={8} stroke={C.goldHi} strokeWidth={4} fill="none" />
          <Tx x={118} y={18} t="?" size={52} col={C.goldHi} serif />
        </g>
        <path d="M640 690 L700 640" stroke={C.gold} strokeWidth={3} strokeDasharray="6 8" opacity={q} />
        {[0, 1, 2].map((k) => <circle key={k} cx={505} cy={760} r={260 + k * 40 + (f % 40)} stroke={C.line} strokeWidth={3} fill="none" opacity={0.5 * (1 - ((f % 40) / 40)) * q} />)}
      </Svg>
      <Label x={70} y={1010} w={870} size={30} color={C.gold} ls={6} text="WHAT IS AMEX BUYING?" o={prog(f, tBuying - 10, 10)} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tMiles: number; tSells: number; tCard: number; tPaid: number; tMonth: number}> = ({tMiles, tSells, tCard, tPaid, tMonth}) => {
  const f = useCurrentFrame();
  const crate = prog(f, -6, 16);
  const flow = prog(f, tSells - 4, 10);
  const back = prog(f, tPaid - 6, 10);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const mi = Math.min(11, Math.max(0, Math.floor((f - tPaid + 6) / 4)));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE PRODUCT" at={0} />
      <Svg>
        {/* Delta's crate of miles */}
        <g opacity={crate}>
          <rect x={90} y={560} width={290} height={230} rx={10} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(crate)} />
          <path d="M90 620 L380 620 M90 730 L380 730" stroke={C.line} strokeWidth={4} />
          <Tx x={235} y={692} t="MILES" size={40} col={C.white} ls={8} />
          <Tx x={235} y={835} t="DELTA" size={24} col={C.white} ls={4} />
        </g>
        {Array.from({length: 5}, (_, k) => <Mile key={k} x={150 + k * 45} y={548 - Math.abs(Math.sin(f / 9 + k)) * 18} s={0.7} spin={f / 12 + k} o={crate} />)}
        {/* card company vault */}
        <g opacity={prog(f, tCard - 8, 12)}>
          <rect x={640} y={540} width={260} height={270} rx={14} fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <circle cx={770} cy={660} r={62} fill="none" stroke={C.goldHi} strokeWidth={5} />
          {[0, 90, 180, 270].map((an) => <path key={an} d={`M770 660 L${770 + 62 * Math.cos((an + f * 2) * Math.PI / 180)} ${660 + 62 * Math.sin((an + f * 2) * Math.PI / 180)}`} stroke={C.gold} strokeWidth={4} />)}
          <Tx x={770} y={845} t="CARD COMPANY" size={22} col={C.gold} ls={3} />
        </g>
        {/* miles go right, cash comes back left */}
        <path d="M390 610 L630 610" stroke={C.gold} strokeWidth={4} strokeDasharray="10 10" opacity={flow} />
        {Array.from({length: 4}, (_, k) => { const t = ((f + k * 11) % 44) / 44; return <Mile key={k} x={400 + t * 220} y={610} s={0.55} spin={f / 8} o={flow * Math.sin(t * Math.PI)} />; })}
        <path d="M630 760 L390 760" stroke={C.white} strokeWidth={4} strokeDasharray="10 10" opacity={back} />
        {Array.from({length: 4}, (_, k) => { const t = ((f + k * 11) % 44) / 44; return <Coin key={k} x={620 - t * 220} y={760} s={0.6} o={back * Math.sin(t * Math.PI)} />; })}
        {/* monthly calendar flipping */}
        <g opacity={prog(f, tPaid - 8, 10)} transform="translate(505 960)">
          <rect x={-120} y={-70} width={240} height={150} rx={10} fill={FILL} stroke={C.white} strokeWidth={5} />
          <path d="M-120 -25 L120 -25" stroke={C.white} strokeWidth={4} />
          <path d="M-70 -86 L-70 -56 M70 -86 L70 -56" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
          <Tx x={0} y={-36} t={months[mi]} size={28} col={C.white} ls={6} />
          <Tx x={0} y={46} t="PAID" size={40} col={C.goldHi} ls={6} o={prog(f, tMonth - 6, 8) * 0.5 + 0.5} />
        </g>
      </Svg>
      <Big x={70} y={400} text="MILES" size={110} w={600} s={pulse(f, tMiles + 6)} />
      <Source text="Delta 10-K 2025: payments due monthly, based on miles sold" at={tPaid} y={1110} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tEarn: number; tPurchase: number; tDelta: number}> = ({tEarn, tPurchase, tDelta}) => {
  const f = useCurrentFrame();
  const tap = (f % 36) / 36;
  const dx = tap < 0.4 ? 0 : tap < 0.55 ? (tap - 0.4) / 0.15 : tap < 0.8 ? 1 : 1 - (tap - 0.8) / 0.2;
  const taps = Math.floor((f + 20) / 36);
  const earned = Math.min(9999, taps * 1250);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · EVERY PURCHASE" at={0} />
      <Svg>
        {/* payment terminal */}
        <g transform="translate(330 800)">
          <rect x={-150} y={-230} width={300} height={430} rx={30} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(prog(f, -6, 16))} />
          <rect x={-110} y={-190} width={220} height={130} rx={10} fill={C.navy} stroke={C.white} strokeWidth={4} />
          <Tx x={0} y={-112} t={dx > 0.9 ? 'APPROVED' : 'TAP CARD'} size={24} col={dx > 0.9 ? C.goldHi : C.white} ls={2} />
          {Array.from({length: 9}, (_, k) => <rect key={k} x={-95 + (k % 3) * 70} y={-30 + Math.floor(k / 3) * 60} width={50} height={40} rx={8} fill="none" stroke={C.line} strokeWidth={4} />)}
        </g>
        <Card x={720 - dx * 170} y={600} s={0.6} rot={-12} />
        {/* miles popping out on each approval */}
        {[0, 1, 2].map((k) => { const t = cl((tap - 0.55 - k * 0.07) / 0.35); return <Mile key={k} x={500 + k * 70 + t * 160} y={560 - t * 170} s={0.6} spin={f / 7 + k} o={dx > 0.5 ? Math.sin(t * Math.PI) : 0} />; })}
        <g opacity={prog(f, tEarn - 6, 10)}>
          <rect x={600} y={850} width={300} height={150} rx={12} fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <Tx x={750} y={895} t="MILES EARNED" size={22} col={C.gold} ls={3} />
          <Tx x={750} y={968} t={`+${earned.toLocaleString('en-US')}`} size={54} col={C.goldHi} mono={false} />
        </g>
      </Svg>
      <Label x={560} y={1020} w={380} size={20} color={C.dim} text={'ILLUSTRATIVE COUNT'} o={prog(f, tPurchase - 6, 10)} />
      <Label x={70} y={420} w={870} align="left" size={26} color={C.white} text={'DELTA CARD → MILES → CARDHOLDER'} o={prog(f, tDelta - 10, 12)} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tFree: number; tOwes: number; tTrips: number}> = ({tFree, tOwes, tTrips}) => {
  const f = useCurrentFrame();
  const ledger = prog(f, -6, 16);
  const owe = prog(f, 0, 12);
  const seats = Math.round(12 * cl((f - 6) / Math.max(20, tTrips + 24)));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · THE CATCH" at={0} />
      <Svg>
        <g transform="translate(505 780) rotate(-2)">
          <rect x={-330} y={-300} width={660} height={540} rx={12} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(ledger)} />
          <Tx x={0} y={-235} t="DELTA OWES" size={40} col={C.white} ls={8} o={owe} />
          <path d="M-280 -200 L280 -200" stroke={C.line} strokeWidth={4} />
          {Array.from({length: 12}, (_, k) => {
            const x = -240 + (k % 4) * 160; const y = -150 + Math.floor(k / 4) * 120; const on = k < seats;
            return <g key={k} transform={`translate(${x} ${y})`} opacity={on ? 1 : 0.25}>
              <path d="M10 0 L10 60 L70 60 L70 82 M10 60 L0 82 M18 0 Q14 -20 30 -20 L44 -20 Q58 -20 56 0 L56 56" fill="none" stroke={on ? C.goldHi : C.line} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
            </g>;
          })}
        </g>
        {/* a mile token turning into a seat */}
        {(() => { const t = ((f + 10) % 40) / 40; return <Mile x={150 + t * 120} y={560 + t * 120} s={0.6} spin={f / 6} o={owe * Math.sin(t * Math.PI)} />; })()}
      </Svg>
      <Label x={70} y={400} w={870} align="left" size={30} color={C.white} ls={4} text="NOT FREE MONEY" o={prog(f, tFree - 8, 10)} />
      <Label x={70} y={1080} w={870} size={22} color={C.dim} text={'THE TRIP PART IS BOOKED AS REVENUE ONLY\nWHEN THE MILES ARE USED · DELTA 10-K 2025'} o={prog(f, tTrips - 10, 12)} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tOne: number; tEight: number; tAward: number}> = ({tOne, tEight, tAward}) => {
  const f = useCurrentFrame();
  const rows = 9; const cols = 8;
  const fill = prog(f, -6, Math.max(30, tAward - 0));
  const shown = Math.round(rows * cols * fill);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · CABIN, 2025" at={0} />
      <Svg>
        {/* cabin outline, top view */}
        <path d="M240 520 Q505 380 770 520 L770 1090 L240 1090 Z" fill="none" stroke={C.line} strokeWidth={5} {...draw(prog(f, -10, 20))} />
        {Array.from({length: rows * cols}, (_, i) => {
          const r = Math.floor(i / cols); const c = i % cols;
          const x = 290 + c * 56 + (c >= 4 ? 30 : 0); const y = 580 + r * 54;
          const award = (i % 8) === ((r * 3) % 8);
          const on = i < shown;
          const gold = award && f > tEight - 4;
          return <rect key={i} x={x} y={y} width={40} height={40} rx={8} fill={gold ? GFILL : FILL} stroke={gold ? C.goldHi : C.white} strokeWidth={gold ? 5 : 3} opacity={on ? 1 : 0.15} />;
        })}
      </Svg>
      <Big x={70} y={395} text="1 in 8" size={110} w={500} o={prog(f, tOne - 6, 10)} s={pulse(f, tEight + 6)} />
      <Label x={560} y={410} w={380} align="left" size={22} color={C.gold} text={'MILES FLOWN\nON AWARD TRIPS'} o={prog(f, tAward - 8, 10)} />
      <Source text="Delta 10-K 2025: 12% of revenue miles flown were award travel (all SkyMiles awards)" at={tAward - 4} y={1120} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tAmex: number; t13: number; tSpend: number}> = ({tAmex, t13, tSpend}) => {
  const f = useCurrentFrame();
  const ring = prog(f, -6, 20);
  const slice = prog(f, t13 - 10, 16) * 0.13;
  const R = 240; const cx = 505; const cy = 780;
  const arc = (a0: number, a1: number) => {
    const p0 = [cx + R * Math.sin(a0 * 2 * Math.PI), cy - R * Math.cos(a0 * 2 * Math.PI)];
    const p1 = [cx + R * Math.sin(a1 * 2 * Math.PI), cy - R * Math.cos(a1 * 2 * Math.PI)];
    return `M${cx} ${cy} L${p0[0]} ${p0[1]} A${R} ${R} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${p1[0]} ${p1[1]} Z`;
  };
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · THE CARD COMPANY'S SIDE" at={0} />
      <Svg>
        <circle cx={cx} cy={cy} r={R} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(ring)} />
        {Array.from({length: 24}, (_, k) => <path key={k} d={`M${cx + (R - 30) * Math.sin(k / 24 * 2 * Math.PI + f / 200)} ${cy - (R - 30) * Math.cos(k / 24 * 2 * Math.PI + f / 200)} l0 0`} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ring} />)}
        {slice > 0.002 && <path d={arc(0, slice)} fill={GFILL} stroke={C.goldHi} strokeWidth={6} strokeLinejoin="round" style={{filter: GLOW}} />}
        <Card x={cx - 20} y={cy + 30} s={0.4} rot={-6} p={ring} col={C.white} />
        <Tx x={cx} y={cy + R + 60} t="ALL SPENDING ON AMEX CARDS WORLDWIDE" size={20} col={C.white} ls={1} o={prog(f, tSpend - 8, 10)} />
      </Svg>
      <Big x={600} y={420} w={330} align="right" size={110} text="≈13%" o={prog(f, t13 - 4, 8)} s={pulse(f, t13 + 6)} />
      <Label x={70} y={420} w={470} align="left" size={22} color={C.gold} text={'DELTA CO-BRAND CARDS\nSHARE OF BILLED BUSINESS'} o={prog(f, tAmex - 4, 10)} />
      <Source text="American Express 2025 Annual Report: Delta ≈13% of worldwide billed business, 31 Dec 2025" at={t13} y={1150} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tExpects: number; t9: number}> = ({tExpects, t9}) => {
  const f = useCurrentFrame();
  const a = prog(f, -6, 18);
  const b = prog(f, tExpects - 6, Math.max(14, t9 - tExpects + 6));
  const unit = 52; // px per $1B
  const base = 1060;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 8 · REMUNERATION FROM AMEX" at={0} />
      <Svg>
        <path d="M110 1060 L900 1060" stroke={C.line} strokeWidth={4} />
        <rect x={150} y={base - 8.2 * unit * a} width={180} height={8.2 * unit * a} fill={GFILL} stroke={C.gold} strokeWidth={5} />
        <rect x={420} y={base - 9 * unit * b} width={180} height={9 * unit * b} fill={GFILL} stroke={C.goldHi} strokeWidth={5} strokeDasharray="14 10" />
        <rect x={690} y={base - 10 * unit} width={180} height={10 * unit} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="4 12" opacity={prog(f, t9 + 4, 14)} />
        <Tx x={240} y={1100} t="2025" size={24} col={C.white} ls={3} />
        <Tx x={510} y={1100} t="2026 (EXPECTED)" size={22} col={C.white} ls={1} o={b} />
        <Tx x={780} y={1100} t="GOAL" size={24} col={C.dim} ls={3} o={prog(f, t9 + 4, 14)} />
      </Svg>
      <Big x={150} y={base - 8.2 * unit - 90} w={180} align="center" size={60} text="$8.2B" o={a} />
      <Big x={400} y={base - 9 * unit * b - 90} w={220} align="center" size={60} text=">$9B" o={prog(f, t9 - 4, 8)} s={pulse(f, t9 + 6)} />
      <Big x={690} y={base - 10 * unit - 90} w={180} align="center" size={60} color={C.white} text="$10B" o={prog(f, t9 + 4, 14)} />
      <Source text="Delta Q3 2026 earnings call, 9 Oct 2026: 'more than $9 billion this year on the way to $10 billion'" at={t9} y={1150} />
    </AbsoluteFill>
  );
};

const S10: React.FC<{tSwipe: number; tTicket: number; tAdded: number; end: number}> = ({tSwipe, tTicket, tAdded, end}) => {
  const f = useCurrentFrame();
  const morph = prog(f, tTicket - 10, 16);
  const back = prog(f, tAdded - 4, 12); // settle into the frame-0 layout for the loop
  const bob = Math.sin(f / 14) * 6;
  const wm = prog(f, end - 30, 10);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 9 · A TICKET, SOLD IN ADVANCE" at={0} />
      <Svg>
        {/* the card becomes a boarding pass, then slides back to the frame-0 position */}
        <g opacity={1 - back}>
          <Card x={505} y={760} s={0.9} rot={-4 + Math.sin(f / 20) * 2} p={1} col={morph > 0.5 ? C.line : C.gold} />
          <g transform={`translate(505 ${760 + (1 - morph) * 40}) rotate(-4)`} opacity={morph}>
            <rect x={-260} y={-120} width={520} height={240} rx={16} fill={GFILL} stroke={C.goldHi} strokeWidth={5} />
            <path d="M120 -120 L120 120" stroke={C.gold} strokeWidth={4} strokeDasharray="8 10" />
            <Tx x={-230} y={-60} t="BOARDING PASS" size={26} col={C.goldHi} a="start" ls={4} />
            <Tx x={-230} y={10} t="PAID FOR BY SWIPES" size={22} col={C.white} a="start" ls={2} />
            <Tx x={-230} y={70} t="SEAT · LATER" size={22} col={C.gold} a="start" ls={2} />
            <Tx x={190} y={18} t="✈" size={60} col={C.goldHi} mono={false} />
          </g>
        </g>
        <g opacity={back}>
          <Card x={270} y={860} s={0.82} rot={-8} />
          <Jet x={700} y={820 + bob} s={0.62} />
          {Array.from({length: 7}, (_, k) => { const t = ((f + k * 9) % 63) / 63; return <Coin key={k} x={410 + t * 250} y={850 - Math.sin(t * Math.PI) * 90} s={0.8} o={Math.sin(t * Math.PI)} />; })}
          <Notes x={600} y={1090} w={230} h={150 * 0.35} p={1} />
        </g>
      </Svg>
      <Label x={70} y={420} w={870} align="left" size={26} color={C.white} text="EVERY SWIPE = A SMALL TICKET SALE" o={prog(f, tSwipe - 8, 10) * cl(1 - back * 3)} />
      <Big x={70} y={420} text="$8.2B" size={150} w={700} o={back} />
      <Label x={70} y={580} w={600} align="left" size={24} color={C.white} text={'PAID BY AMERICAN EXPRESS\nTO DELTA · 2025'} o={back} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const DeltaAmexMiles: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 t82={a('L1', '$8.2', 0)} tPaid={a('L1', 'paid', 0)} tDelta={a('L1', 'delta', 0)} t2025={a('L1', '2025', 0)} />,
    <S2 tOp={a('L2', 'operating', 1)} tWhole={a('L2', 'whole', 1)} t58={a('L2', '$5.8', 1)} />,
    <S3 tWhat={a('L3', 'what', 2)} tBuying={a('L3', 'buying', 2)} />,
    <S4 tMiles={a('L4', 'miles', 3)} tSells={a('L4', 'sells', 3)} tCard={a('L4', 'card', 3)} tPaid={a('L4', 'paid', 3)} tMonth={a('L4', 'month', 3)} />,
    <S5 tEarn={a('L5', 'earn', 4)} tPurchase={a('L5', 'purchase', 4)} tDelta={a('L5', 'delta', 4)} />,
    <S6 tFree={a('L6', 'free', 5)} tOwes={a('L6', 'owes', 5)} tTrips={a('L6', 'trips', 5)} />,
    <S7 tOne={a('L7', 'one', 6)} tEight={a('L7', 'eight', 6)} tAward={a('L7', 'award', 6)} />,
    <S8 tAmex={a('L8', 'american', 7)} t13={a('L8', '13', 7)} tSpend={a('L8', 'spending', 7)} />,
    <S9 tExpects={a('L9', 'expects', 8)} t9={a('L9', '$9', 8)} />,
    <S10 tSwipe={a('L10', 'swipe', 9)} tTicket={a('L10', 'ticket', 9)} tAdded={a('L10', 'added', 9)} end={durationInFrames - cut[9]} />,
  ];
  const glowY = [760, 760, 760, 700, 760, 780, 800, 780, 820, 760];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  // music stays up at the very end so the loop back to frame 0 is not a silence
  const music = (fr: number) => interpolate(fr, [0, 8], [0, 1], {extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === last ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (i === last ? 0 : (f - cut[i]) * 0.06)}px) scale(${1 + (i === last ? 0 : (f - cut[i]) * 0.00012)})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/delta-amex-miles/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', '$5.8') + 30} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L7', 'eight') + 20} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L8', '13') + 24} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L9', '$9') + 24} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
