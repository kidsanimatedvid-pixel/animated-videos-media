// Corporate Blueprint #032 — Nokia: lost the phone war, kept the network
// Sources: Nokia Financial Report Q4 and full year 2025 (29 Jan 2026): FY2025 reported net sales EUR 19,889M; Nokia Technologies
//  "contracted net sales run-rate of EUR 1.4 billion". Nokia Q4 2007 report (6-K, 24 Jan 2008): "Nokia estimated device market share
//  of 40%" in Q4 2007 (133.5M of ~336M units). Nokia release 25 Apr 2014: sale of substantially all of Devices & Services to Microsoft
//  completed; announced price EUR 5.44B. Nokia release 7 Aug 2013: acquisition of Siemens' stake in Nokia Siemens Networks completed.
//  Nokia release 14 Jan 2016: first day of combined operations with Alcatel-Lucent (Bell Labs now Nokia Bell Labs).
//  Nokia Interim Report Q3 2026 (22 Oct 2026): "Group net sales to AI & Cloud customers grew 123%" y-o-y.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './nokia-network-survivor.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
const lastLine = vo.lines[vo.lines.length - 1];
// loop ending: cut 0.3 s after the last word so the loop back to "€19.9 billion" is tight
export const NOKIA_FRAMES = Math.round((lastLine.end + 0.3) * FPS);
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
// classic keypad "candybar" phone, centre (x,y), 160 x 340 at s=1
const Keypad: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; dash?: boolean; rot?: number; lit?: boolean}> = ({x, y, s = 1, p = 1, col = C.white, dash = false, rot = 0, lit = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" fill="none" strokeDasharray={dash ? `${12 / s} ${10 / s}` : undefined}>
    <rect x={-80} y={-170} width={160} height={340} rx={34} fill={lit ? GFILL : FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...(dash ? {} : draw(p))} />
    <rect x={-56} y={-130} width={112} height={92} rx={8} fill={lit ? '#3A321F' : C.navy} opacity={p} />
    <path d="M-30 -14 L30 -14" strokeWidth={6 / s} strokeLinecap="round" opacity={p} />
    {Array.from({length: 12}, (_, k) => <circle key={k} cx={-40 + (k % 3) * 40} cy={24 + Math.floor(k / 3) * 34} r={11} strokeWidth={3.5 / s} opacity={p} />)}
  </g>
);
// touchscreen slab, centre (x,y), 190 x 380 at s=1
const Slab: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" fill="none">
    <rect x={-95} y={-190} width={190} height={380} rx={28} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <rect x={-78} y={-160} width={156} height={310} rx={10} fill={C.navy} opacity={p} />
    {Array.from({length: 12}, (_, k) => <rect key={k} x={-62 + (k % 3) * 46} y={-140 + Math.floor(k / 3) * 56} width={32} height={32} rx={9} strokeWidth={3.5 / s} opacity={p * (k < 12 * p ? 1 : 0)} />)}
    <path d="M-20 172 L20 172" strokeWidth={4 / s} strokeLinecap="round" opacity={p} />
  </g>
);
// lattice radio mast, base centre (x, y), height 460 at s=1; waves = 0..1 animated rings
const Mast: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; f: number; waves?: number}> = ({x, y, s = 1, p = 1, col = C.gold, f, waves = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round" fill="none">
    <path d="M-90 0 L-14 -420 L14 -420 L90 0" {...draw(p)} />
    {[0, 1, 2, 3, 4, 5].map((k) => { const y0 = -k * 70; const y1 = -(k + 1) * 70; const w0 = 90 - k * 12.7; const w1 = 90 - (k + 1) * 12.7; return <path key={k} d={`M${-w0} ${y0} L${w1} ${y1} M${w0} ${y0} L${-w1} ${y1} M${-w1} ${y1} L${w1} ${y1}`} strokeWidth={3 / s} opacity={p} />; })}
    {[-1, 1].map((d) => <rect key={d} x={d > 0 ? 16 : -40} y={-470} width={24} height={90} rx={5} fill={GFILL} stroke={C.goldHi} opacity={p} />)}
    <path d="M0 -420 L0 -500" opacity={p} />
    {[0, 1, 2].map((k) => { const t = ((f / 40 + k / 3) % 1); const r = 40 + t * 170; return <g key={k} opacity={waves * p * (1 - t)}>
      <path d={`M${r * 0.7} ${-480 - r * 0.7} A${r} ${r} 0 0 1 ${r * 0.7} ${-480 + r * 0.7}`} stroke={C.goldHi} strokeWidth={4 / s} />
      <path d={`M${-r * 0.7} ${-480 - r * 0.7} A${r} ${r} 0 0 0 ${-r * 0.7} ${-480 + r * 0.7}`} stroke={C.goldHi} strokeWidth={4 / s} />
    </g>; })}
  </g>
);
// router box with antennas, centre (x,y)
const Router: React.FC<{x: number; y: number; s?: number; p?: number; f: number}> = ({x, y, s = 1, p = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.gold} strokeWidth={5 / s} strokeLinejoin="round" fill="none">
    <rect x={-110} y={-40} width={220} height={80} rx={12} fill={GFILL} {...draw(p)} />
    <path d="M-80 -40 L-100 -120 M80 -40 L100 -120" strokeLinecap="round" opacity={p} />
    {Array.from({length: 6}, (_, k) => <circle key={k} cx={-75 + k * 30} cy={0} r={7} fill={Math.floor(f / 6 + k * 2) % 3 === 0 ? C.goldHi : 'none'} stroke={C.goldHi} strokeWidth={3 / s} opacity={p} />)}
  </g>
);
// server rack, top-left (x,y), 150 x 420
const Rack: React.FC<{x: number; y: number; p?: number; f: number; seed?: number}> = ({x, y, p = 1, f, seed = 0}) => (
  <g transform={`translate(${x} ${y})`} stroke={C.white} strokeWidth={5} fill="none">
    <rect x={0} y={0} width={150} height={420} rx={10} fill={FILL} {...draw(p)} />
    {Array.from({length: 9}, (_, k) => <g key={k} opacity={p}>
      <rect x={16} y={18 + k * 44} width={118} height={30} rx={5} stroke={C.line} strokeWidth={3} />
      <circle cx={118} cy={33 + k * 44} r={5} fill={(Math.floor(f / 5) + k * 3 + seed) % 4 === 0 ? C.goldHi : C.goldLo} stroke="none" />
    </g>)}
  </g>
);
const Euro: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={28} fill={GFILL} stroke={C.goldHi} strokeWidth={4} />
    <Tx x={0} y={11} t="€" size={32} col={C.goldHi} mono={false} />
  </g>
);
// stack of gold bars (cash), bottom-left origin
const Bars: React.FC<{x: number; y: number; w: number; n: number; col?: string}> = ({x, y, w, n, col = C.gold}) => (
  <g stroke={col} strokeWidth={4}>
    {Array.from({length: Math.max(0, Math.round(n))}, (_, i) => <rect key={i} x={x + Math.sin(i * 2.3) * 5} y={y - (i + 1) * 16} width={w} height={16} rx={3} fill={GFILL} />)}
  </g>
);
const Stamp: React.FC<{x: number; y: number; t: string; p: number; rot?: number; w?: number}> = ({x, y, t, p, rot = -8, w = 300}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 0.6})`} opacity={p}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill="none" stroke={C.goldHi} strokeWidth={5} />
    <Tx x={0} y={11} t={t} size={30} col={C.goldHi} ls={5} />
  </g>
);

// frame-0 layout (also the loop's end frame)
const HookArt: React.FC<{f: number; grow: number}> = ({f, grow}) => (
  <>
    <Keypad x={250} y={820} s={0.95} col={C.line} dash rot={-6} />
    <Tx x={250} y={1035} t="NO PHONES" size={22} col={C.dim} ls={4} />
    <Mast x={680} y={1060} s={0.95} f={f} />
    <Bars x={790} y={1060} w={120} n={4 + grow * 12} />
  </>
);

// ---------- scenes ----------
const S1: React.FC<{t199: number; tPhone: number; tDecade: number}> = ({t199, tPhone, tDecade}) => {
  const f = useCurrentFrame();
  const grow = cl(f / Math.max(1, tDecade + 12));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · NO PHONES" at={-20} />
      <Svg>
        <HookArt f={f} grow={grow} />
        <Stamp x={250} y={760} t="SINCE 2014" p={prog(f, tPhone - 4, 8)} w={250} />
      </Svg>
      <Big x={70} y={410} text="€19.9B" size={150} w={760} s={pulse(f, t199 + 6)} />
      <Label x={70} y={570} w={700} align="left" size={24} color={C.white} text={'NOKIA NET SALES · 2025'} />
      <Source text="Nokia Q4 and full-year 2025 report, 29 Jan 2026 (reported net sales EUR 19,889M)" at={0} y={1150} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tLate: number; t4: number; tPhones: number; tNokias: number}> = ({tLate, t4, tPhones, tNokias}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · LATE 2007" at={0} />
      <Svg>
        {Array.from({length: 10}, (_, k) => {
          const x = 130 + (k % 5) * 180; const y = 700 + Math.floor(k / 5) * 300;
          const on = prog(f, -6 + k * 3, 10);
          const gold = k < 4 && f > t4 - 6 + k * 3;
          return <Keypad key={k} x={x} y={y + (gold ? Math.sin(f / 10 + k) * 5 : 0)} s={0.62} p={on} col={gold ? C.goldHi : C.white} lit={gold} />;
        })}
        <path d="M120 1000 L890 1000" stroke={C.line} strokeWidth={3} strokeDasharray="6 10" opacity={prog(f, tPhones - 8, 10)} />
      </Svg>
      <Big x={70} y={395} text="4 in 10" size={120} w={520} o={prog(f, t4 - 6, 8)} s={pulse(f, t4 + 6)} />
      <Label x={580} y={405} w={360} align="left" size={22} color={C.gold} text={'PHONES SOLD\nWORLDWIDE\nWERE NOKIAS'} o={prog(f, tNokias - 10, 10)} />
      <Source text="Nokia Q4 2007 report, 24 Jan 2008: estimated device market share 40% (Nokia's own estimate)" at={tLate} y={1170} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tLose: number; tSurvive: number}> = ({tLose, tSurvive}) => {
  const f = useCurrentFrame();
  const tip = prog(f, tLose - 4, 20);
  const rise = prog(f, tSurvive - 10, 14);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        {/* board */}
        <g opacity={prog(f, -6, 14)}>
          {Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, c) => <rect key={`${r}${c}`} x={160 + c * 115} y={900 + r * 42} width={115} height={42} fill={(r + c) % 2 ? FILL : 'none'} stroke={C.line} strokeWidth={2} />))}
        </g>
        {/* the phone piece falls over */}
        <g transform={`translate(450 900) rotate(${-82 * tip})`}>
          <Keypad x={0} y={-150} s={0.85} col={C.white} />
        </g>
        {/* the mast piece stays up and lights */}
        <g opacity={0.55 + 0.45 * rise}>
          <Mast x={720} y={900} s={0.72} f={f} waves={rise} col={rise > 0.5 ? C.gold : C.white} />
        </g>
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.gold} ls={5} text={'LOSE THE WAR,\nSTILL SURVIVE?'} o={prog(f, 6, 12)} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tTouch: number; t2014: number; tSold: number; tMicro: number; t544: number}> = ({tTouch, t2014, tSold, tMicro, t544}) => {
  const f = useCurrentFrame();
  const slab = prog(f, tTouch - 6, 18);
  const shrink = prog(f, tTouch + 8, 20);
  const move = prog(f, tSold - 4, Math.max(16, tMicro - tSold + 6));
  const box = prog(f, tMicro - 12, 12);
  const lid = prog(f, tMicro + 14, 12);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE SALE" at={0} />
      <Svg>
        {/* touchscreen arrives, towers over the keypad phone */}
        <g opacity={1 - box * 0.6}><Slab x={260} y={780} s={0.6 + slab * 0.45} p={slab} col={C.white} /></g>
        {/* keypad phone walks into the buyer's crate */}
        <Keypad x={interpolate(move, [0, 1], [500, 705])} y={interpolate(move, [0, 1], [860, 800])} s={(1.1 - shrink * 0.3) * (1 - move * 0.25)} col={C.gold} lit />
        <g opacity={box}>
          <path d={`M580 ${880} L830 880 L830 1060 L580 1060 Z`} fill={FILL} stroke={C.white} strokeWidth={5} />
          <path d={`M580 880 L${580 + 125 * (1 - lid)} ${880 - 110 * (1 - lid)} M830 880 L${830 - 125 * (1 - lid)} ${880 - 110 * (1 - lid)}`} stroke={C.white} strokeWidth={5} fill="none" />
          {lid > 0 && <path d="M580 880 L830 880" stroke={C.white} strokeWidth={7} />}
          <Tx x={705} y={990} t="MICROSOFT" size={26} col={C.white} ls={4} />
          <Tx x={705} y={1030} t="APR 2014" size={20} col={C.dim} ls={3} />
        </g>
        {/* price tag */}
        <g transform={`translate(860 760) rotate(${14 + Math.sin(f / 9) * 6})`} opacity={prog(f, t544 - 6, 8)}>
          <path d="M0 0 L-30 -26 L-30 -110 L30 -110 L30 -26 Z" fill={GFILL} stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={0} cy={-90} r={7} stroke={C.goldHi} strokeWidth={3} fill="none" />
        </g>
        <Tx x={260} y={1070} t="TOUCHSCREENS" size={22} col={C.white} ls={3} o={slab * (1 - box)} />
      </Svg>
      <Big x={470} y={395} w={470} align="right" size={110} text="€5.44B" o={prog(f, t544 - 4, 8)} s={pulse(f, t544 + 6)} />
      <Label x={70} y={410} w={400} align="left" size={22} color={C.gold} text={'PHONE BUSINESS\nSOLD TO MICROSOFT'} o={prog(f, t2014 - 8, 10)} />
      <Source text="Nokia, 25 Apr 2014: sale of Devices & Services to Microsoft completed (announced price EUR 5.44B)" at={t544 - 6} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tKept: number; tRadios: number; tRouters: number; tFiber: number; tRun: number}> = ({tKept, tRadios, tRouters, tFiber, tRun}) => {
  const f = useCurrentFrame();
  const m = prog(f, tKept - 10, 20);
  const r = prog(f, tKept - 4, 20);
  const fb = prog(f, tFiber - 4, 18);
  const ph = prog(f, tRun - 10, 12);
  const pulseDot = (k: number) => ((f / 30 + k / 4) % 1);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · WHAT IT KEPT" at={0} />
      <Svg>
        <Mast x={200} y={1010} s={0.7} p={Math.max(0.15, m)} f={f} waves={m} />
        <Router x={505} y={940} s={0.95} p={Math.max(0.15, r)} f={f} />
        {/* fiber line: mast → router → out to the right */}
        <path d="M250 990 C350 1040 380 940 395 940 M615 940 C700 940 720 1040 900 1010" stroke={C.goldHi} strokeWidth={5} fill="none" {...draw(fb)} />
        {fb > 0.9 && [0, 1, 2, 3].map((k) => { const t = pulseDot(k); return <circle key={k} cx={615 + t * 285} cy={940 + Math.sin(t * Math.PI) * 50} r={8} fill={C.goldHi} style={{filter: GLOW}} />; })}
        {/* phones on the network (white = the familiar thing, not Nokia's) */}
        {[0, 1, 2].map((k) => <Keypad key={k} x={640 + k * 110} y={640} s={0.35} p={ph} col={C.white} rot={-8 + k * 8} />)}
        {[0, 1, 2].map((k) => <path key={k} d={`M${640 + k * 110} 720 L505 900`} stroke={C.line} strokeWidth={3} strokeDasharray="5 8" opacity={ph} />)}
        <Tx x={200} y={1060} t="RADIOS" size={22} col={C.gold} ls={3} o={m} />
        <Tx x={505} y={1030} t="ROUTERS" size={22} col={C.gold} ls={3} o={r} />
        <Tx x={830} y={1080} t="FIBER" size={22} col={C.gold} ls={3} o={fb} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'KEPT: THE NETWORK SIDE'} o={prog(f, tKept - 6, 10)} />
      <Source text="Nokia Siemens Networks became wholly Nokia on 7 Aug 2013, before the phone sale closed" at={tKept} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{t2016: number; tBought: number; tAlc: number; tBell: number}> = ({t2016, tBought, tAlc, tBell}) => {
  const f = useCurrentFrame();
  const a = prog(f, -6, 14);
  const b = prog(f, tAlc - 10, 14);
  const join = prog(f, tAlc + 6, 18);
  const bulb = prog(f, tBell - 8, 12);
  const gap = (1 - join) * 120;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · BIGGER NETWORK" at={0} />
      <Svg>
        {/* two blocks slide together */}
        <g transform={`translate(${-gap} 0)`} opacity={a}>
          <rect x={150} y={720} width={340} height={260} rx={10} fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <Tx x={320} y={865} t="NOKIA" size={38} col={C.goldHi} ls={6} />
        </g>
        <g transform={`translate(${gap} 0)`} opacity={b}>
          <rect x={500} y={720} width={360} height={260} rx={10} fill={FILL} stroke={C.white} strokeWidth={5} />
          <Tx x={680} y={855} t="ALCATEL-" size={32} col={C.white} ls={4} />
          <Tx x={680} y={900} t="LUCENT" size={32} col={C.white} ls={4} />
        </g>
        {/* Bell Labs: a lab flask with rising bubbles on top of the joined block */}
        <g transform="translate(680 650)" opacity={bulb}>
          <path d="M-22 -90 L-22 -40 L-70 40 Q-76 56 -58 56 L58 56 Q76 56 70 40 L22 -40 L22 -90 Z" fill={GFILL} stroke={C.goldHi} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-34 -90 L34 -90" stroke={C.goldHi} strokeWidth={5} />
          {[0, 1, 2].map((k) => { const t = ((f / 24 + k / 3) % 1); return <circle key={k} cx={-20 + k * 20} cy={30 - t * 140} r={6 + k * 2} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={1 - t} />; })}
        </g>
        <Stamp x={300} y={1060} t="JAN 2016" p={prog(f, t2016 - 2, 8)} w={240} rot={-6} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'BOUGHT: ALCATEL-LUCENT'} o={prog(f, tBought - 6, 10)} />
      <Label x={540} y={1035} w={400} align="left" size={22} color={C.gold} text={'+ BELL LABS'} o={bulb} />
      <Source text="Nokia, 14 Jan 2016: first day of combined operations with Alcatel-Lucent" at={t2016} y={1150} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tPhone: number; tPatents: number; t14: number; tYear: number}> = ({tPhone, tPatents, t14, tYear}) => {
  const f = useCurrentFrame();
  const doc = prog(f, tPatents - 10, 16);
  const flow = prog(f, tPhone - 4, 10);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · PATENTS" at={0} />
      <Svg>
        {/* other companies' phones (generic slabs) pay coins into the patent file */}
        {[0, 1, 2, 3].map((k) => <Slab key={k} x={150 + k * 120} y={1000} s={0.38} p={prog(f, -6 + k * 4, 12)} col={C.white} />)}
        {[0, 1, 2, 3].map((k) => { const t = ((f + k * 13) % 48) / 48; const x0 = 150 + k * 120; return <Euro key={k} x={x0 + (700 - x0) * t} y={900 - Math.sin(t * Math.PI) * 180 - t * 40} s={0.7} o={flow * Math.sin(t * Math.PI)} />; })}
        {/* patent document with seal */}
        <g transform="translate(730 820) rotate(4)" opacity={Math.max(0.2, doc)}>
          <rect x={-150} y={-200} width={300} height={380} rx={8} fill={GFILL} stroke={C.gold} strokeWidth={5} {...draw(doc)} />
          {Array.from({length: 7}, (_, k) => <path key={k} d={`M-110 ${-140 + k * 40} L${k % 3 === 2 ? 40 : 110} ${-140 + k * 40}`} stroke={C.goldLo} strokeWidth={5} strokeLinecap="round" />)}
          <circle cx={70} cy={120} r={42} fill="none" stroke={C.goldHi} strokeWidth={5} />
          <path d="M50 160 L40 210 L70 190 L100 210 L90 160" fill="none" stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" />
          <Tx x={-40} y={140} t="PATENT" size={28} col={C.goldHi} ls={4} />
        </g>
      </Svg>
      <Big x={70} y={395} text="≈€1.4B" size={120} w={600} o={prog(f, t14 - 4, 8)} s={pulse(f, t14 + 6)} />
      <Label x={70} y={530} w={870} align="left" size={22} color={C.gold} text={'A YEAR · NOKIA TECHNOLOGIES'} o={prog(f, tYear - 6, 10)} />
      <Source text="Nokia FY2025 report: Nokia Technologies contracted net sales run-rate EUR 1.4B" at={t14 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tQuarter: number; tAI: number; tDoubled: number}> = ({tQuarter, tAI, tDoubled}) => {
  const f = useCurrentFrame();
  const racks = prog(f, -6, 18);
  const a = prog(f, -6, 16);
  const b = prog(f, tDoubled - 10, 16);
  const base = 1060; const unit = 190; // index: Q3 2025 = 1
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · NEW CUSTOMERS" at={0} />
      <Svg>
        {[0, 1, 2].map((k) => <Rack key={k} x={90 + k * 120} y={560 + (k === 1 ? -30 : 0)} p={racks} f={f} seed={k * 2} />)}
        <path d="M480 1060 L900 1060" stroke={C.line} strokeWidth={4} />
        <rect x={520} y={base - unit * a} width={150} height={unit * a} fill={FILL} stroke={C.white} strokeWidth={5} />
        <rect x={720} y={base - unit * 2.23 * b} width={150} height={unit * 2.23 * b} fill={GFILL} stroke={C.goldHi} strokeWidth={5} />
        <Tx x={595} y={1100} t="Q3 2025" size={22} col={C.white} ls={2} o={a} />
        <Tx x={795} y={1100} t="Q3 2026" size={22} col={C.gold} ls={2} o={b} />
      </Svg>
      <Big x={640} y={base - unit * 2.23 - 105} w={300} align="right" size={84} text="+123%" o={prog(f, tDoubled - 4, 8)} s={pulse(f, tDoubled + 8)} />
      <Label x={70} y={410} w={870} align="left" size={24} color={C.white} text={'SALES TO AI & CLOUD CUSTOMERS'} o={prog(f, tAI - 6, 10)} />
      <Label x={90} y={1000} w={360} size={20} color={C.dim} text={'DATA CENTRES'} o={racks} />
      <Source text="Nokia interim report Q3 2026, 22 Oct 2026: net sales to AI & Cloud customers +123% y-o-y" at={tDoubled - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tLost: number; tKept: number; tLast: number; tAdded: number; end: number}> = ({tLost, tKept, tLast, tAdded, end}) => {
  const f = useCurrentFrame();
  const lost = prog(f, tLost - 4, 14);
  const kept = prog(f, tKept - 6, 12);
  const back = prog(f, tLast - 6, 16); // settle into the frame-0 layout for the loop
  const wm = prog(f, end - 30, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - back}}><Kicker text="FIG. 8 · WHAT WAS LEFT" at={0} /></div>
      <div style={{position: 'absolute', inset: 0, opacity: back}}><Kicker text="FIG. 1 · NO PHONES" at={-20} /></div>
      <Svg>
        <g opacity={1 - back}>
          <Keypad x={260} y={800} s={0.95} col={lost > 0.5 ? C.line : C.white} dash={lost > 0.5} rot={-6 * lost} />
          <Stamp x={260} y={1040} t="LOST" p={lost} w={180} />
          <g opacity={0.5 + 0.5 * kept}><Mast x={690} y={1060} s={0.95} f={f} waves={kept} /></g>
          <Stamp x={690} y={1110} t="KEPT" p={kept} w={180} rot={6} />
        </g>
        <g opacity={back}>
          <HookArt f={f} grow={0} />
        </g>
      </Svg>
      <Big x={70} y={410} text="€19.9B" size={150} w={760} o={back} />
      <Label x={70} y={570} w={700} align="left" size={24} color={C.white} text={'NOKIA NET SALES · 2025'} o={back} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const NokiaNetworkSurvivor: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 t199={a('L1', '€19.9', 0)} tPhone={a('L1', 'phone', 0)} tDecade={a('L1', 'decade', 0)} />,
    <S2 tLate={a('L2', 'late', 1)} t4={a('L2', '4', 1)} tPhones={a('L2', 'phones', 1)} tNokias={a('L2', 'nokias', 1)} />,
    <S3 tLose={a('L3', 'lose', 2)} tSurvive={a('L3', 'survive', 2)} />,
    <S4 tTouch={a('L4', 'touchscreens', 3)} t2014={a('L4', '2014', 3)} tSold={a('L4', 'sold', 3)} tMicro={a('L4', 'microsoft', 3)} t544={a('L4', '€5.44', 3)} />,
    <S5 tKept={a('L5', 'kept', 4)} tRadios={a('L5', 'radios', 4)} tRouters={a('L5', 'routers', 4)} tFiber={a('L5', 'fiber', 4)} tRun={a('L5', 'run', 4)} />,
    <S6 t2016={a('L6', '2016', 5)} tBought={a('L6', 'bought', 5)} tAlc={a('L6', 'alcatel', 5)} tBell={a('L6', 'bell', 5)} />,
    <S7 tPhone={a('L7', 'phone', 6)} tPatents={a('L7', 'patents', 6)} t14={a('L7', '€1.4', 6)} tYear={a('L7', 'year', 6)} />,
    <S8 tQuarter={a('L8', 'quarter', 7)} tAI={a('L8', 'ai', 7)} tDoubled={a('L8', 'doubled', 7)} />,
    <S9 tLost={a('L9', 'lost', 8)} tKept={a('L9', 'kept', 8)} tLast={a('L9', 'last', 8)} tAdded={a('L9', 'added', 8)} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [760, 820, 800, 820, 900, 820, 820, 820, 760];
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
      <Audio src={staticFile('cb/nokia-network-survivor/vo.wav')} />
      <Audio src={staticFile('sfx/px_unsolved-story-documentary-music.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', '4') + 20} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', '€5.44') + 26} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L7', '€1.4') + 24} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L8', 'doubled') + 12} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
