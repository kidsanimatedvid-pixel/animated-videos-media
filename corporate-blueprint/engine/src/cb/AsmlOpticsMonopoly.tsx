// Corporate Blueprint #035 — ASML: the only EUV machine maker depends on the only maker of its optics
// Sources: ASML Annual Report 2025 (published Feb 2026): 48 EUV systems recognized in 2025 (4 EXE + 44 NXE); "ASML is currently the
//  world's only manufacturer of EUV lithography systems"; EUV prints "the smallest features on microchips"; Rayleigh box: "The smaller the
//  wavelength, the smaller the structures that can be printed"; ArF lasers for 193 nm; risk factors: Carl Zeiss SMT is "our sole supplier of
//  lenses, mirrors, illuminators, collectors and other critical optical components"; "exclusive arrangement"; "if Carl Zeiss SMT were to
//  terminate its supply relationship with us or be unable to maintain production of optics over a prolonged period, we would effectively
//  cease to be able to conduct our business." ZEISS/ASML release 3 Nov 2016 (GlobeNewswire): ASML buys 24.9% of Carl Zeiss SMT for EUR 1 billion.
//  Reuters (Toby Sterling) via NST, 30 Jul 2026: the best chips need ASML's EUV tools "that China cannot currently make or obtain".
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './asml-optics-monopoly.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const ASML_FRAMES = Math.round((vo.lines[vo.lines.length - 1].end + 1.0) * FPS);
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
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);
const Stamp: React.FC<{x: number; y: number; t: string; p: number; rot?: number; w?: number}> = ({x, y, t, p, rot = -8, w = 300}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 0.6})`} opacity={p}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill={C.navy} fillOpacity={0.7} stroke={C.goldHi} strokeWidth={5} />
    <Tx x={0} y={11} t={t} size={30} col={C.goldHi} ls={5} />
  </g>
);

// ---------- drawings ----------
// EUV machine, side elevation. Local coords: x −280..280, y −330..0 (bottom centre at origin).
// Light: tin-droplet source (left) → mirror → reticle (top) → three mirrors → wafer (right).
const SRC: [number, number] = [-196, -118];
const MIR: [number, number][] = [[-96, -252], [116, -232], [58, -150], [158, -92]];
const RET: [number, number] = [14, -296];
const WAF: [number, number] = [206, -36];
const PATH = [SRC, MIR[0], RET, MIR[1], MIR[2], MIR[3], WAF];
const pathD = PATH.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
// orientation of each mirror: perpendicular to the bisector of in/out rays
const mirAngle = (i: number) => {
  const k = PATH.indexOf(MIR[i]); const a = PATH[k - 1]; const m = PATH[k]; const b = PATH[k + 1];
  const n1 = Math.hypot(a[0] - m[0], a[1] - m[1]); const n2 = Math.hypot(b[0] - m[0], b[1] - m[1]);
  const nx = (a[0] - m[0]) / n1 + (b[0] - m[0]) / n2; const ny = (a[1] - m[1]) / n1 + (b[1] - m[1]) / n2;
  // the mirror surface is perpendicular to its normal (the bisector); the local arc bulges toward +y, so rotate the normal onto −y
  return (Math.atan2(ny, nx) * 180) / Math.PI - 90 + 180;
};
const Euv: React.FC<{x: number; y: number; s?: number; p?: number; beam?: number; f: number; lit?: boolean; dim?: number; tags?: number[]; tagCol?: string}> = ({x, y, s = 1, p = 1, beam = 1, f, lit = true, dim = 0, tags, tagCol = C.goldHi}) => {
  const col = lit ? C.gold : C.white;
  const bo = beam * (1 - dim);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={1 - dim * 0.45}>
      {/* cabinet */}
      <rect x={-280} y={-330} width={560} height={318} rx={16} fill={lit ? GFILL : FILL} fillOpacity={cl(p * 1.4 - 0.4) * 0.9} stroke={col} strokeWidth={5 / s} {...draw(p)} />
      <path d="M-120 -330 L-120 -12 M-260 -12 L-260 0 L-200 0 L-200 -12 M200 -12 L200 0 L260 0 L260 -12" stroke={col} strokeWidth={4 / s} opacity={p} />
      {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-266 ${-300 + k * 18} L-140 ${-300 + k * 18}`} stroke={C.line} strokeWidth={3 / s} opacity={p} />)}
      {/* source vessel + falling tin droplets */}
      <circle cx={SRC[0]} cy={SRC[1]} r={46} fill={C.navy} stroke={col} strokeWidth={4 / s} opacity={p} />
      {[0, 1, 2, 3].map((k) => { const t = ((f / 18 + k / 4) % 1); return <circle key={k} cx={SRC[0] - 22} cy={SRC[1] - 40 + t * 80} r={3.5} fill={C.goldHi} opacity={p * (1 - dim) * (t < 0.5 ? 1 : 0.3)} />; })}
      <circle cx={SRC[0]} cy={SRC[1]} r={12 + 6 * Math.abs(Math.sin(f / 5))} fill={C.goldHi} opacity={0.55 * bo} style={{filter: GLOW}} />
      {/* reticle */}
      <rect x={RET[0] - 46} y={RET[1] - 20} width={92} height={12} fill={C.navy} stroke={col} strokeWidth={3 / s} opacity={p} />
      {/* wafer stage */}
      <rect x={WAF[0] - 60} y={WAF[1] + 6} width={120} height={16} fill={FILL} stroke={col} strokeWidth={3 / s} opacity={p} />
      <ellipse cx={WAF[0]} cy={WAF[1] + 4} rx={44} ry={7} fill={C.navy} stroke={C.goldHi} strokeWidth={3 / s} opacity={p} />
      {/* the beam: drawn, then pulsing dashes */}
      <path d={pathD} stroke={C.goldHi} strokeWidth={5 / s} opacity={0.35 * bo} {...draw(beam)} />
      <path d={pathD} stroke={C.goldHi} strokeWidth={4 / s} strokeDasharray="14 26" strokeDashoffset={-f * 3} opacity={0.9 * bo * (beam > 0.98 ? 1 : 0)} style={{filter: GLOW}} />
      {/* mirrors */}
      {MIR.map((m, i) => <g key={i} transform={`translate(${m[0]} ${m[1]}) rotate(${mirAngle(i)})`} opacity={p}>
        <path d="M-30 0 Q0 9 30 0" stroke={tags && tags[i] > 0 ? C.goldHi : col} strokeWidth={8 / s} />
        <path d="M-30 6 L30 6" stroke={C.line} strokeWidth={3 / s} />
      </g>)}
      {tags && MIR.map((m, i) => <g key={`t${i}`} opacity={tags[i]} transform={`translate(${m[0] + (i === 0 ? -76 : i === 2 ? -84 : 54)} ${m[1] + (i === 1 ? -34 : i === 3 ? 44 : -10)})`}>
        <rect x={-46} y={-20} width={92} height={32} rx={6} fill={C.navy} stroke={tagCol} strokeWidth={2.5 / s} />
        <Tx x={0} y={3} t="ZEISS" size={17} col={tagCol} ls={2} />
      </g>)}
    </g>
  );
};
// tiny machine token
const Token: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <g transform={`translate(${x} ${y})`} opacity={0.35 + 0.65 * on}>
    <rect x={-16} y={-12} width={32} height={24} rx={4} fill={on > 0.5 ? GFILL : 'none'} stroke={on > 0.5 ? C.goldHi : C.line} strokeWidth={2.5} />
    <circle cx={-7} cy={0} r={4} fill={on > 0.5 ? C.goldHi : 'none'} stroke={on > 0.5 ? C.goldHi : C.line} strokeWidth={2} />
  </g>
);
// silicon wafer with a die grid; n dies lit
const Wafer: React.FC<{x: number; y: number; r: number; lit: number; p: number}> = ({x, y, r, lit, p}) => {
  const dies: [number, number][] = [];
  const d = r / 4.2;
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const cx = i * d; const cy = j * d; if (Math.hypot(cx + (cx > 0 ? d / 2 : -d / 2), cy + (cy > 0 ? d / 2 : -d / 2)) < r - 6) dies.push([cx, cy]); }
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(p)} />
      <path d={`M${-r * 0.22} ${r - 2} L${r * 0.22} ${r - 2}`} stroke={C.white} strokeWidth={5} opacity={p} />
      {dies.map(([cx, cy], k) => { const on = cl(lit * dies.length - k); return <rect key={k} x={cx - d / 2 + 3} y={cy - d / 2 + 3} width={d - 6} height={d - 6} rx={2} fill={on > 0 ? GFILL : 'none'} stroke={on > 0 ? C.goldHi : C.line} strokeWidth={2} opacity={p * (0.4 + 0.6 * Math.max(on, 0.3))} />; })}
    </g>
  );
};
// padlock, shackle open by `open`
const Lock: React.FC<{x: number; y: number; s?: number; o?: number; open?: number; mark?: string; col?: string; swing?: number}> = ({x, y, s = 1, o = 1, open = 0, mark = '?', col = C.gold, swing = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`} opacity={o} stroke={col} fill="none" strokeWidth={6 / s} strokeLinecap="round">
    <path d={`M-38 -40 L-38 ${-86 - open * 30} A38 38 0 0 1 38 ${-86 - open * 30} L38 ${-60 - open * 30}`} />
    <rect x={-62} y={-44} width={124} height={108} rx={14} fill={GFILL} />
    <text x={0} y={34} textAnchor="middle" fontFamily={SERIF} fontSize={72} fill={C.goldHi} stroke="none">{mark}</text>
  </g>
);
// light wave (sine) from x0 to x1 around y, with wavelength wl, drawn by p
const Wave: React.FC<{x0: number; x1: number; y: number; wl: number; amp: number; f: number; col: string; p: number; w?: number}> = ({x0, x1, y, wl, amp, f, col, p, w = 5}) => {
  const pts: string[] = []; const ph = f * 0.18;
  for (let x = x0; x <= x1; x += 3) pts.push(`${x} ${y + amp * Math.sin(((x - x0) / wl) * Math.PI * 2 - ph)}`);
  return <path d={`M${pts.join(' L')}`} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" {...draw(p)} style={col === C.goldHi ? {filter: GLOW} : undefined} />;
};
// concave mirror disc (front view, slight perspective)
const MirrorDisc: React.FC<{x: number; y: number; r: number; f: number; p: number}> = ({x, y, r, f, p}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={r} ry={r * 1.05} fill={GFILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={C.goldHi} strokeWidth={6} {...draw(p)} />
    <ellipse rx={r * 0.78} ry={r * 0.82} fill="none" stroke={C.gold} strokeWidth={3} opacity={p} />
    <ellipse rx={r * 0.5} ry={r * 0.53} fill="none" stroke={C.goldLo} strokeWidth={2} opacity={p} />
    <path d={`M${-r * 0.55} ${-r * 0.35} Q${-r * 0.2} ${-r * 0.7} ${r * 0.25} ${-r * 0.62}`} stroke={C.white} strokeWidth={5} opacity={p * (0.35 + 0.25 * Math.sin(f / 14))} fill="none" strokeLinecap="round" />
    <rect x={-r * 0.2} y={r * 1.05} width={r * 0.4} height={r * 0.35} fill={FILL} stroke={C.gold} strokeWidth={4} opacity={p} />
    <path d={`M${-r * 0.6} ${r * 1.4} L${r * 0.6} ${r * 1.4}`} stroke={C.gold} strokeWidth={5} opacity={p} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{tSold: number; t2025: number}> = ({tSold, t2025}) => {
  const f = useCurrentFrame();
  // tokens light one by one across the whole line; frame 0 already shows 20 lit
  const n = 20 + 28 * prog(f, 0, Math.max(60, t2025 + 10));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · EUV MACHINES" at={-20} />
      <Svg>
        {Array.from({length: 48}, (_, k) => <Token key={k} x={480 + (k % 12) * 38} y={440 + Math.floor(k / 12) * 38} on={cl(n - k)} />)}
        <Euv x={505} y={1090} s={1.3} f={f} />
        <Tx x={505 - 196 * 1.3} y={1090 - 118 * 1.3 + 84} t="LIGHT" size={18} col={C.gold} ls={3} o={prog(f, tSold - 10, 12)} />
        <Tx x={505 + 206 * 1.3} y={1090 + 30} t="WAFER" size={18} col={C.gold} ls={3} o={prog(f, tSold, 12)} />
      </Svg>
      <Big x={70} y={400} text="48" size={230} w={380} s={pulse(f, 8)} />
      <Label x={70} y={610} w={870} align="left" size={24} color={C.gold} text={'EUV MACHINES SOLD · ASML · 2025'} />
      <Source text="ASML Annual Report 2025: 48 EUV systems recognized in sales (4 EXE + 44 NXE)" at={-12} y={1150} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tNo: number; tSells: number; tAdvanced: number; tPrinted: number}> = ({tNo, tSells, tAdvanced, tPrinted}) => {
  const f = useCurrentFrame();
  const ghosts = prog(f, -4, 14);
  const cross = prog(f, tSells - 2, 14);
  const wp = prog(f, -4, 20);
  const lit = prog(f, tAdvanced - 6, Math.max(24, tPrinted - tAdvanced + 40));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · WHO SELLS THEM" at={0} />
      <Svg>
        {/* three ghost outlines of rival machines, each struck through */}
        {[0, 1, 2].map((k) => { const x = 250; const y = 770 + k * 150; return <g key={k} opacity={ghosts * (1 - 0.35 * cross)}>
          <rect x={x - 150} y={y - 110} width={300} height={100} rx={10} fill="none" stroke={C.white} strokeWidth={3} strokeDasharray="12 10" />
          <path d={`M${x - 160} ${y - 30} L${x + 160} ${y - 90}`} stroke={C.white} strokeWidth={5} {...draw(cl(cross * 3 - k))} />
        </g>; })}
        <Tx x={250} y={1110} t="NO OTHER SELLER" size={22} col={C.white} ls={3} o={cross} />
        {/* the wafer: the most advanced chips, printed die by die */}
        <Wafer x={715} y={880} r={190} lit={lit} p={wp} />
        <Tx x={715} y={1110} t="LEADING-EDGE CHIPS" size={22} col={C.gold} ls={3} o={wp} />
      </Svg>
      <Big x={70} y={400} text="1" size={150} w={200} o={prog(f, tNo - 6, 8)} s={pulse(f, tNo + 6)} />
      <Label x={230} y={430} w={710} align="left" size={30} ls={4} color={C.white} text={'COMPANY\nSELLS EUV MACHINES'} o={prog(f, tNo - 2, 10)} />
      <Source text="ASML Annual Report 2025: 'currently the world's only manufacturer of EUV lithography systems'; Reuters, 30 Jul 2026" at={tNo - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tKeeps: number; tOut: number}> = ({tKeeps, tOut}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        {/* the machine behind a wall with three locks */}
        <Euv x={505} y={1080} s={0.95} f={f} dim={0.5} />
        <path d="M70 820 L940 820" stroke={C.white} strokeWidth={5} opacity={prog(f, -6, 10)} />
        {[0, 1, 2].map((k) => <Lock key={k} x={220 + k * 285} y={800} s={0.9} o={prog(f, -6 + k * 5, 10)} swing={Math.sin(f / 9 + k) * 6} />)}
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={48} color={C.gold} ls={6} text={'SO WHAT KEEPS\nEVERYONE ELSE OUT?'} o={prog(f, -4, 10)} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tLight: number; tShorter: number; tSmaller: number; tPrint: number}> = ({tLight, tShorter, tSmaller, tPrint}) => {
  const f = useCurrentFrame();
  const w1 = prog(f, -4, 24);
  const w2 = prog(f, tShorter - 10, 24);
  const pr = prog(f, tSmaller - 6, 30);
  // the two waves print onto resist strips: wide bars vs fine bars
  const Bars: React.FC<{y: number; pitch: number; col: string; p: number}> = ({y, pitch, col, p}) => (
    <g>
      <rect x={560} y={y - 50} width={370} height={100} fill={C.navy} stroke={C.line} strokeWidth={3} />
      {Array.from({length: Math.floor(370 / pitch)}, (_, k) => <rect key={k} x={566 + k * pitch} y={y - 44} width={pitch / 2} height={88 * cl(p * 1.6 - k * 0.04)} fill={col} opacity={0.85} />)}
    </g>
  );
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE LIGHT" at={0} />
      <Svg>
        <Lock x={860} y={470} s={0.55} open={prog(f, tLight - 4, 14)} mark="1" />
        <Tx x={90} y={700} t="DUV · 193 nm" size={24} col={C.white} a="start" ls={3} o={w1} />
        <Wave x0={90} x1={520} y={780} wl={150} amp={40} f={f} col={C.white} p={w1} />
        <Bars y={780} pitch={60} col={C.white} p={pr} />
        <Tx x={90} y={940} t="EUV · FAR SHORTER" size={24} col={C.goldHi} a="start" ls={3} o={w2} />
        <Wave x0={90} x1={520} y={1020} wl={26} amp={28} f={f * 1.6} col={C.goldHi} p={w2} w={4} />
        <Bars y={1020} pitch={16} col={C.goldHi} p={pr} />
        <Tx x={745} y={712} t="PATTERN" size={20} col={C.dim} ls={3} o={pr} />
      </Svg>
      <Label x={70} y={410} w={740} align="left" size={34} color={C.white} ls={5} text={'SHORTER WAVELENGTH,\nSMALLER PATTERNS'} o={prog(f, -4, 10)} />
      <Source text="ASML Annual Report 2025: 'The smaller the wavelength, the smaller the structures that can be printed'; ArF lasers at 193 nm (drawing not to scale)" at={tShorter - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tOptics: number; tMirror: number; tOne: number; tZeiss: number; tGermany: number}> = ({tOptics, tMirror, tOne, tZeiss, tGermany}) => {
  const f = useCurrentFrame();
  const tags = MIR.map((_, i) => prog(f, tMirror + i * 9, 8));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · THE OPTICS" at={0} />
      <Svg>
        <Euv x={505} y={1090} s={1.35} f={f} tags={tags} />
        <Lock x={860} y={470} s={0.55} open={prog(f, tOptics - 4, 14)} mark="2" />
        <Stamp x={330} y={588} t="1 SUPPLIER" p={prog(f, tOne - 2, 8)} w={290} rot={-6} />
      </Svg>
      <Label x={70} y={410} w={740} align="left" size={34} color={C.white} ls={5} text={'EVERY MIRROR\nAND LENS'} o={prog(f, -4, 10) * (1 - prog(f, tZeiss - 10, 8))} />
      <Label x={70} y={410} w={740} align="left" size={34} color={C.goldHi} ls={5} text={'CARL ZEISS SMT\nOBERKOCHEN, GERMANY'} o={prog(f, tZeiss - 4, 10)} />
      <Source text="ASML Annual Report 2025, risk factors: Carl Zeiss SMT, 'our sole supplier of lenses, mirrors, illuminators, collectors and other critical optical components'" at={tOne - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{t2016: number; tPaid: number; t1: number; tQuarter: number; tUnit: number}> = ({t2016, tPaid, t1, tQuarter, tUnit}) => {
  const f = useCurrentFrame();
  const cx = 600; const cy = 880; const r = 200;
  const pie = prog(f, -4, 14);
  const sl = prog(f, tQuarter - 12, 22);
  const ang = (24.9 / 100) * 360 * sl;
  const a0 = -90; const a1 = a0 + ang;
  const P = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = P(a0); const [x1, y1] = P(a1);
  // coin stack travels from the left into the slice
  const mv = prog(f, t1 - 6, 30);
  const coinX = interpolate(mv, [0, 1], [190, cx + 80]); const coinY = interpolate(mv, [0, 1], [1010, cy - 80]) - Math.sin(mv * Math.PI) * 90;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · THE 2016 DEAL" at={0} />
      <Svg>
        <circle cx={cx} cy={cy} r={r} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(pie)} />
        {Array.from({length: 12}, (_, k) => { const [a, b] = P(-90 + k * 30); return <path key={k} d={`M${cx} ${cy} L${a} ${b}`} stroke={C.line} strokeWidth={2} opacity={pie} />; })}
        {sl > 0 && <path d={`M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`} fill={GFILL} stroke={C.goldHi} strokeWidth={5} style={sl > 0.95 ? {filter: GLOW} : undefined} />}
        <Tx x={cx} y={cy + r + 44} t="CARL ZEISS SMT" size={24} col={C.white} ls={4} o={pie} />
        <Tx x={cx + 110} y={cy - 50} t="ASML" size={24} col={C.goldHi} ls={3} o={prog(f, tQuarter + 8, 10)} />
        {/* coins */}
        <g opacity={prog(f, tPaid - 10, 8) * (1 - prog(f, t1 + 26, 8))} transform={`translate(${coinX} ${coinY})`}>
          {[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={0} cy={-k * 14} rx={46} ry={14} fill={GFILL} stroke={C.goldHi} strokeWidth={3} />)}
          <Tx x={0} y={-74} t="€" size={30} col={C.goldHi} mono={false} />
        </g>
      </Svg>
      <Big x={70} y={400} text="€1B" size={130} w={420} o={prog(f, t1 - 4, 8)} s={pulse(f, t1 + 6)} />
      <Label x={70} y={545} w={420} align="left" size={22} color={C.gold} text={'PAID IN CASH · NOV 2016'} o={prog(f, t1 - 4, 8)} />
      <Label x={70} y={430} w={420} align="left" size={48} color={C.white} ls={6} text={'2016'} o={prog(f, t2016 - 4, 8) * (1 - prog(f, t1 - 8, 6))} />
      <Big x={520} y={400} text="24.9%" size={110} w={420} align="right" o={prog(f, tQuarter - 4, 8)} s={pulse(f, tQuarter + 8)} />
      <Label x={520} y={530} w={420} align="right" size={22} color={C.gold} text={'STAKE IN CARL ZEISS SMT'} o={prog(f, tQuarter - 4, 8)} />
      <Source text="ZEISS and ASML joint release, 3 Nov 2016: ASML buys 24.9% of Carl Zeiss SMT for EUR 1 billion in cash" at={t2016 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tReport: number; tStopped: number; tNo: number; tBusiness: number}> = ({tReport, tStopped, tNo, tBusiness}) => {
  const f = useCurrentFrame();
  const stop = prog(f, tStopped - 2, 14);
  const dark = prog(f, tNo - 6, 24);
  const q = prog(f, -4, 12);
  const hl = prog(f, tReport, Math.max(30, tNo - tReport + 10));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · THE RISK" at={0} />
      <div style={{position: 'absolute', left: COL.left, top: 400, width: 870, fontFamily: SERIF, fontStyle: 'italic', fontSize: 58, lineHeight: 1.12, color: C.white, opacity: q}}>
        “…we would effectively <span style={{color: C.goldHi, background: `linear-gradient(90deg, rgba(212,175,106,0.28) ${hl * 100}%, transparent ${hl * 100}%)`}}>cease to be able to conduct our business.</span>”
      </div>
      <Label x={70} y={590} w={870} align="left" size={20} ls={1} color={C.dim} o={prog(f, tReport - 4, 10)} text={'…IF CARL ZEISS SMT WERE TO TERMINATE ITS SUPPLY RELATIONSHIP WITH US OR BE UNABLE TO MAINTAIN PRODUCTION OF OPTICS OVER A PROLONGED PERIOD'} />
      <Svg>
        {/* Zeiss block feeding mirrors to the machine; the flow stops */}
        <rect x={80} y={800} width={230} height={200} rx={12} fill={FILL} stroke={C.white} strokeWidth={5} opacity={prog(f, -6, 10)} />
        <g transform="translate(195 880)" opacity={prog(f, -6, 10)}><path d="M-50 0 Q0 18 50 0" stroke={C.goldHi} strokeWidth={9} fill="none" /><path d="M-50 10 L50 10" stroke={C.line} strokeWidth={3} /></g>
        <Tx x={195} y={960} t="ZEISS" size={26} col={C.white} ls={4} o={prog(f, -6, 10)} />
        {Array.from({length: 4}, (_, k) => { const t = ((f / 40 + k / 4) % 1); const x = 320 + t * 150; const frozen = stop > 0.5; const fx = frozen ? 320 + ((k / 4 + (tStopped / 40)) % 1) * 150 : x; const fall = frozen ? dark * 160 : 0;
          return <path key={k} d={`M${fx - 16} ${900 + fall} Q${fx} ${908 + fall} ${fx + 16} ${900 + fall}`} stroke={C.goldHi} strokeWidth={6} fill="none" opacity={prog(f, -6, 10) * (1 - dark * 0.8)} />; })}
        <path d="M395 840 L395 960" stroke={C.goldHi} strokeWidth={6} strokeDasharray="10 10" opacity={stop} />
        <Tx x={395} y={830} t="STOPPED" size={20} col={C.goldHi} ls={3} o={stop} />
        <Euv x={710} y={1070} s={0.78} f={f * (1 - dark * 0.9)} dim={dark} />
      </Svg>
      <Source text="ASML Annual Report 2025, risk factors (exclusive arrangement with Carl Zeiss SMT)" at={tReport - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tMachine: number; tDepends: number; tMirrors: number; end: number}> = ({tMachine, tDepends, tMirrors, end}) => {
  const f = useCurrentFrame();
  const wm = prog(f, end - 30, 10);
  const chain = prog(f, tDepends - 6, 20);
  const mirror = prog(f, -2, Math.max(30, tDepends + 10));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · THE BLUEPRINT" at={0} />
      <Svg>
        <Euv x={280} y={1040} s={0.62} f={f} />
        <Tx x={280} y={1090} t="ASML" size={24} col={C.goldHi} ls={5} o={prog(f, tMachine - 6, 10)} />
        {/* chain links between them */}
        {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={494 + k * 38} cy={900} rx={24} ry={13} fill="none" stroke={C.gold} strokeWidth={6} opacity={cl(chain * 4 - k)} transform={k % 2 ? `rotate(0 ${494 + k * 38} 900)` : undefined} />)}
        <MirrorDisc x={770} y={880} r={120} f={f} p={mirror} />
        <Tx x={770} y={1090} t="ZEISS" size={24} col={C.goldHi} ls={5} o={mirror} />
      </Svg>
      <Label x={70} y={420} w={870} align="left" size={46} ls={6} color={C.white} text={'THE ONLY MACHINE'} o={prog(f, -4, 10)} />
      <Label x={70} y={512} w={870} align="left" size={46} ls={6} color={C.gold} text={'DEPENDS ON'} o={prog(f, tDepends - 8, 8)} />
      <Label x={70} y={604} w={870} align="left" size={46} ls={6} color={C.goldHi} text={'THE ONLY MIRRORS'} o={prog(f, tMirrors - 8, 8)} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const AsmlOpticsMonopoly: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tSold={a('L1', 'sold', 0)} t2025={a('L1', '2025', 0)} />,
    <S2 tNo={a('L2', 'no', 1)} tSells={a('L2', 'sells', 1)} tAdvanced={a('L2', 'advanced', 1)} tPrinted={a('L2', 'printed', 1)} />,
    <S3 tKeeps={a('L3', 'keeps', 2)} tOut={a('L3', 'out', 2)} />,
    <S4 tLight={a('L4', 'light', 3)} tShorter={a('L4', 'shorter', 3)} tSmaller={a('L4', 'smaller', 3)} tPrint={a('L4', 'print', 3)} />,
    <S5 tOptics={a('L5', 'optics', 4)} tMirror={a('L5', 'mirror', 4)} tOne={a('L5', 'one', 4)} tZeiss={a('L5', 'zeiss', 4)} tGermany={a('L5', 'germany', 4)} />,
    <S6 t2016={a('L6', '2016', 5)} tPaid={a('L6', 'paid', 5)} t1={a('L6', '€1', 5)} tQuarter={a('L6', 'quarter', 5)} tUnit={a('L6', 'unit', 5)} />,
    <S7 tReport={a('L7', 'report', 6)} tStopped={a('L7', 'stopped', 6)} tNo={a('L7', 'no', 6)} tBusiness={a('L7', 'business', 6)} />,
    <S8 tMachine={a('L8', 'machine', 7)} tDepends={a('L8', 'depends', 7)} tMirrors={a('L8', 'mirrors', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [820, 860, 900, 880, 860, 880, 860, 900];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 20, durationInFrames], [0, 1, 1, 0], {extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === last ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/asml-optics-monopoly/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L5', 'one') + 20} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L6', 'quarter') + 24} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L8', 'mirrors') + 16} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
