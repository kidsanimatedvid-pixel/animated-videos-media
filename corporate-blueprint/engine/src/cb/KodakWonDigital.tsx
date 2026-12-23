// Corporate Blueprint #026 — Kodak didn't miss digital: it won a race that paid less
// Sources: IDC via NBC News "Kodak tops U.S. digital-camera market" (2005 U.S. share 24.9%, No. 1 for a second year; 2004 21.9% per Kodak
//  release 2 Feb 2005); Steve Sasson (Kodak engineer) on the Dec 1975 prototype: 10,000 pixels, black and white, cassette tape (PetaPixel;
//  Marketplace 30 Dec 2016); Eastman Kodak 10-K FY2006 (filed 1 Mar 2007): CDG 2005 loss $131M, FPG 2005 earnings $540M (segment earnings
//  before interest, other income and taxes); gross margin 2005 CDG 18.6%, FPG 30.6%; FPG sales 2004 $7,051M, 2005 $5,325M, 2006 $4,156M;
//  Chapter 11 filed 19 Jan 2012 (Kodak release via Business Wire); 9 Feb 2012 release (SEC 8-K Ex. 99.1): phase out dedicated capture devices
//  (digital cameras, pocket video cameras, digital frames) in H1 2012, license the brand. −41% = 4,156 / 7,051 − 1 is our arithmetic.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './kodak-won-digital.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const KODAK_FRAMES = Math.round(vo.total * FPS) + 6;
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
// compact digital camera, rear view (screen), origin = centre, 460 x 300
const CamBack: React.FC<{x: number; y: number; s?: number; p?: number; o?: number; col?: string; screen?: React.ReactNode}> = ({x, y, s = 1, p = 1, o = 1, col = C.white, screen}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={5 / s} fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-200 -150 L200 -150 Q230 -150 230 -120 L230 120 Q230 150 200 150 L-200 150 Q-230 150 -230 120 L-230 -120 Q-230 -150 -200 -150 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M120 -150 L126 -168 L184 -168 L190 -150" {...draw(p)} />
    <path d="M-200 -150 L-196 -164 L-120 -164 L-116 -150" {...draw(p)} />
    <rect x={-195} y={-115} width={270} height={230} rx={10} fill="#0A1220" fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <circle cx={155} cy={20} r={44} {...draw(p)} />
    <circle cx={155} cy={20} r={16} {...draw(p)} />
    <circle cx={130} cy={-95} r={10} {...draw(p)} /><circle cx={180} cy={-95} r={10} {...draw(p)} />
    <path d="M120 110 L190 110" {...draw(p)} />
    <g opacity={cl(p * 2 - 1)}>{screen}</g>
  </g>
);
// compact camera, front view (lens), origin = centre, 200 x 130
const CamFront: React.FC<{x: number; y: number; s?: number; p?: number; o?: number; col?: string; dash?: boolean}> = ({x, y, s = 1, p = 1, o = 1, col = C.white, dash = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={5 / s} fill="none" strokeLinejoin="round" strokeDasharray={dash ? '10 8' : undefined}>
    <rect x={-100} y={-65} width={200} height={130} rx={18} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...(dash ? {} : draw(p))} />
    <circle cx={10} cy={4} r={42} {...(dash ? {} : draw(p))} />
    <circle cx={10} cy={4} r={22} {...(dash ? {} : draw(p))} />
    <rect x={-84} y={-50} width={34} height={20} rx={4} {...(dash ? {} : draw(p))} />
    <path d="M50 -65 L54 -78 L84 -78 L88 -65" {...(dash ? {} : draw(p))} />
  </g>
);
// 1975 prototype: a toaster-sized box with a lens and a cassette deck; origin = centre, 440 x 260
const Proto: React.FC<{x: number; y: number; s?: number; p?: number; f: number; spin: number}> = ({x, y, s = 1, p = 1, f, spin}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-220 -120 L220 -120 L220 130 L-220 130 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-120 -120 Q-120 -190 0 -190 Q120 -190 120 -120" {...draw(p)} />
    <path d="M-150 -120 L-150 130" stroke={C.line} {...draw(p)} />
    <circle cx={-185} cy={5} r={0.1} />
    <g transform="translate(-260 5)">
      <path d="M40 -70 L-10 -70 L-10 70 L40 70" {...draw(p)} />
      <circle cx={-10} cy={0} r={52} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      <circle cx={-10} cy={0} r={30} stroke={C.gold} {...draw(p)} />
      <circle cx={-10} cy={0} r={12} fill={C.gold} fillOpacity={0.4 * p} stroke="none" />
    </g>
    <rect x={-110} y={-80} width={300} height={170} rx={10} stroke={C.gold} {...draw(p)} />
    {[-20, 100].map((cx, i) => (
      <g key={i} transform={`translate(${cx} 5) rotate(${spin * (i ? 1 : 1.3)})`} stroke={C.gold}>
        <circle r={36} {...draw(p)} />
        <circle r={10} />
        {[0, 60, 120].map((a) => <path key={a} d={`M0 0 L${Math.cos(a * Math.PI / 180) * 32} ${Math.sin(a * Math.PI / 180) * 32}`} strokeWidth={4} opacity={p} />)}
      </g>
    ))}
    <path d="M-20 41 L100 41" stroke={C.gold} strokeWidth={3} opacity={p} />
    <Tx x={40} y={-95} t="CASSETTE" size={18} col={C.gold} ls={3} o={cl(p * 2 - 1)} />
    {[0, 1, 2].map((i) => <circle key={i} cx={-185} cy={-70 + i * 40} r={8} fill={i === Math.floor(f / 12) % 3 ? C.goldHi : 'none'} stroke={C.white} strokeWidth={3} opacity={p} />)}
  </g>
);
// film canister, origin = centre, 100 x 150
const Can: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} fill="none" strokeLinejoin="round">
    <path d="M-50 -60 L-50 70 Q0 86 50 70 L50 -60" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <ellipse cx={0} cy={-60} rx={50} ry={14} {...draw(p)} />
    <path d="M-14 -74 L-14 -92 L14 -92 L14 -74" {...draw(p)} />
    <path d="M50 -30 L70 -30 L70 40 L50 40" stroke={C.gold} {...draw(p)} />
  </g>
);
const Coin: React.FC<{x: number; y: number; s?: number; o?: number; glow?: boolean}> = ({x, y, s = 1, o = 1, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter={glow ? GLOW : undefined}>
    <ellipse rx={34} ry={11} cy={8} fill={C.goldLo} stroke={C.gold} strokeWidth={3} />
    <ellipse rx={34} ry={11} fill={GFILL} stroke={C.gold} strokeWidth={3} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{tAnyone: number; tAnd: number; tLost: number}> = ({tAnyone, tAnd, tLost}) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 24) * 5;
  const share = prog(f, tAnyone - 24, 24);
  const loss = prog(f, tLost - 4, 14);
  return (
    <AbsoluteFill>
      <Kicker text="KODAK, 2005" at={-20} />
      <Svg>
        <CamBack x={505} y={700 + bob} s={0.98} p={1} screen={
          <g>
            <Tx x={-60} y={-80} t="CONSUMER DIGITAL" size={19} col={C.dim} ls={2} />
            <Tx x={-60} y={-54} t="2005 RESULT" size={19} col={C.dim} ls={2} />
            <path d={`M-170 ${78} L-120 ${62} L-70 ${74} L-20 ${56} L40 ${92 + 12 * loss}`} stroke={C.gold} strokeWidth={4} fill="none" {...draw(0.35 + 0.65 * prog(f, 0, tAnd))} />
          </g>
        } />
        {/* rivals behind */}
        {[0, 1, 2, 3, 4, 5].map((i) => <CamFront key={i} x={140 + i * 146} y={1030} s={0.5} p={prog(f, 24 + i * 9, 14)} o={0.5} />)}
        <g opacity={share}>
          <rect x={70} y={1090} width={870} height={22} rx={4} fill="none" stroke={C.line} strokeWidth={3} />
          <rect x={72} y={1092} width={866 * 0.249 * share} height={18} rx={3} fill={C.gold} />
        </g>
        <CamFront x={140} y={1030} s={0.5} col={C.gold} o={share} />
      </Svg>
      <Big x={281} y={684} w={330} align="center" size={52} text="−$131M" s={pulse(f, tLost + 4, 0.03)} />
      <Big x={70} y={400} w={260} size={150} serif text="#1" s={pulse(f, tAnyone + 4, 0.04)} />
      <Label x={250} y={430} w={690} align="left" size={24} color={C.white} text={'IN U.S. DIGITAL CAMERAS\n24.9% SHARE (IDC)'} />
      <Label x={70} y={1124} w={870} align="left" size={20} color={C.gold} o={share} text="KODAK 24.9% OF U.S. DIGITAL CAMERAS, 2005" />
      <Source text="IDC VIA NBC NEWS · KODAK 10-K FY2006 (CONSUMER DIGITAL GROUP, 2005)" at={-20} y={1180} />
    </AbsoluteFill>
  );
};

const PIX = 20; // 20 x 20 preview grid standing in for the 100 x 100 sensor
const S2: React.FC<{tMiss: number; tBuilt: number; t1975: number; end: number}> = ({tMiss, tBuilt, t1975, end}) => {
  const f = useCurrentFrame();
  const fill = prog(f, 0, end - 4);
  const yr = prog(f, t1975 - 6, 12);
  const gx = 610, gy = 880, cs = 14;
  // a simple house-and-sun picture, drawn in pixels
  const on = (r: number, c: number) => {
    const sun = (r - 4) ** 2 + (c - 15) ** 2 < 7;
    const roof = r >= 6 && r <= 10 && Math.abs(c - 7) <= r - 6;
    const wall = r > 10 && r < 18 && c >= 2 && c <= 12 && !(r > 13 && c >= 6 && c <= 8);
    const ground = r >= 18;
    return sun || roof || wall || ground;
  };
  return (
    <AbsoluteFill>
      <Kicker text="KODAK DIDN'T MISS IT" at={-20} />
      <Svg>
        <Proto x={560} y={640} s={0.86} p={prog(f, -14, 30)} f={f} spin={f * 3.2} />
        <rect x={gx - 6} y={gy - 6} width={PIX * cs + 12} height={PIX * cs + 12} fill="none" stroke={C.line} strokeWidth={3} />
        {Array.from({length: PIX * PIX}, (_, i) => {
          const r = Math.floor(i / PIX), c = i % PIX;
          if (i / (PIX * PIX) > fill) return null;
          return <rect key={i} x={gx + c * cs} y={gy + r * cs} width={cs - 2} height={cs - 2} fill={on(r, c) ? C.white : '#1A2B44'} opacity={on(r, c) ? 0.9 : 0.8} />;
        })}
        <path d={`M${gx - 6} ${gy + fill * PIX * cs} L${gx + PIX * cs + 6} ${gy + fill * PIX * cs}`} stroke={C.goldHi} strokeWidth={3} opacity={fill > 0 && fill < 1 ? 1 : 0} />
      </Svg>
      <Big x={70} y={880} w={480} size={170} serif text="1975" o={0.15 + 0.85 * yr} s={pulse(f, t1975 + 4, 0.03)} />
      <Label x={70} y={1060} w={500} align="left" size={22} color={C.gold} o={prog(f, tBuilt - 4, 12)} text={'10,000 PIXELS\nBLACK AND WHITE\nSAVED TO CASSETTE TAPE'} />
      <Label x={70} y={420} w={870} align="left" size={22} color={C.dim} o={prog(f, tMiss - 6, 12)} text="A KODAK ENGINEER'S PROTOTYPE" />
      <Source text="STEVE SASSON, KODAK ENGINEER (PETAPIXEL; MARKETPLACE, 2016)" at={-20} y={1190} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tFilm: number; tAgain: number; tRoll: number; tPrint: number}> = ({tFilm, tAgain, tRoll, tPrint}) => {
  const f = useCurrentFrame();
  const unroll = prog(f, -8, 56);
  const fr = 7, fw = 96;
  const loop = (f * 2.2) % 360;
  const coins = Math.min(9, Math.max(0, Math.floor((f - tFilm + 4) / 9)));
  const prints = prog(f, tPrint - 6, 16);
  return (
    <AbsoluteFill>
      <Kicker text="FILM: PAID FOR AGAIN AND AGAIN" at={-20} />
      <Svg>
        <Can x={150} y={560} s={1.1} p={prog(f, -14, 20)} col={f > tRoll - 4 && f < tRoll + 12 ? C.goldHi : C.white} />
        <g>
          <rect x={235} y={505} width={fr * fw * unroll} height={110} fill={GFILL} stroke={C.gold} strokeWidth={4} />
          {Array.from({length: fr * 2}, (_, i) => i * (fw / 2) < fr * fw * unroll - 20 ? <g key={i}><rect x={245 + i * fw / 2} y={512} width={20} height={12} rx={3} fill={C.obsidian} /><rect x={245 + i * fw / 2} y={596} width={20} height={12} rx={3} fill={C.obsidian} /></g> : null)}
          {Array.from({length: fr}, (_, i) => i * fw < fr * fw * unroll - 70 ? <rect key={i} x={248 + i * fw} y={532} width={fw - 22} height={56} fill={C.goldLo} fillOpacity={0.35 + 0.2 * Math.sin(f / 8 + i)} stroke={C.gold} strokeWidth={2} /> : null)}
        </g>
        {/* loop arrow: roll → prints → roll */}
        <g transform="translate(505 880)">
          <circle r={150} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="14 12" />
          <g transform={`rotate(${loop})`}><path d="M150 0 L134 -22 M150 0 L170 -18" stroke={C.goldHi} strokeWidth={5} fill="none" /></g>
          <Tx x={0} y={-170} t="BUY A ROLL" size={20} col={C.white} ls={3} />
          <Tx x={0} y={196} t="PAY FOR PRINTS" size={20} col={C.white} ls={3} o={prints} />
        </g>
        {Array.from({length: coins}, (_, i) => <Coin key={i} x={505} y={930 - i * 16} s={1.2} glow={i === coins - 1} />)}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={prints} transform={`translate(${790 + i * 22} ${820 + i * 18}) rotate(${-8 + i * 7})`}>
            <rect x={-60} y={-44} width={120} height={88} fill={FILL} stroke={C.white} strokeWidth={4} />
            <path d="M-46 30 L-14 -6 L10 18 L26 2 L46 30 Z" fill="none" stroke={C.gold} strokeWidth={3} />
          </g>
        ))}
      </Svg>
      <Label x={70} y={1110} w={870} align="left" size={20} color={C.dim} o={prog(f, tAgain, 12)} text="ILLUSTRATION: FILM AND PRINTS WERE BOUGHT EVERY TIME YOU SHOT" />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tOnce: number; tCrowded: number; tThinner: number}> = ({tOnce, tCrowded, tThinner}) => {
  const f = useCurrentFrame();
  const crowd = prog(f, 0, tCrowded + 6);
  const m = prog(f, tThinner - 14, 20);
  const coin = prog(f, tOnce - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="A CAMERA: PAID FOR ONCE" at={-20} />
      <Svg>
        {[[-1, 0], [1, 0], [-2, 1], [2, 1], [-1, 2], [1, 2]].map(([dx, row], i) => (
          <CamFront key={i} x={505 + dx * 170 * crowd} y={520 + row * 70 + (1 - crowd) * 40} s={0.6} o={0.45 * crowd} />
        ))}
        <CamFront x={505} y={600} s={1.05} p={prog(f, -14, 18)} col={C.gold} />
        <Coin x={505} y={740 + (1 - coin) * -60} s={1.4} o={coin} glow />
        <Tx x={505} y={800} t="×1" size={30} col={C.goldHi} o={coin} />
        {/* gross margins */}
        <g opacity={m}>
          <Tx x={70} y={890} t="GROSS MARGIN, 2005" size={22} col={C.dim} a="start" ls={3} />
          <rect x={70} y={915} width={640 * m} height={52} fill={FILL} stroke={C.white} strokeWidth={4} />
          <Tx x={84} y={951} t="FILM & PHOTOFINISHING" size={20} a="start" ls={2} />
          <rect x={70} y={990} width={640 * 0.186 / 0.306 * m} height={52} fill={GFILL} stroke={C.gold} strokeWidth={4} />
          <Tx x={84} y={1026} t="CONSUMER DIGITAL" size={20} col={C.goldHi} a="start" ls={2} />
        </g>
      </Svg>
      <Label x={790} y={922} w={150} align="right" size={32} color={C.white} o={m} text="30.6%" />
      <Label x={790} y={997} w={150} align="right" size={32} color={C.goldHi} o={m} text="18.6%" />
      <Source text="KODAK 10-K FY2006, SEGMENT GROSS PROFIT MARGIN 2005" at={-20} y={1170} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tEarned: number; t540: number; tConsumer: number; tLost: number; t131: number}> = ({tEarned, t540, tConsumer, tLost, t131}) => {
  const f = useCurrentFrame();
  const ax = 820, sc = 0.62; // px per $M
  const up = prog(f, tEarned - 8, 22), dn = prog(f, tLost - 6, 18);
  return (
    <AbsoluteFill>
      <Kicker text="2005 SEGMENT EARNINGS" at={-20} />
      <Svg>
        <path d={`M70 ${ax} L940 ${ax}`} stroke={C.line} strokeWidth={4} />
        <Tx x={936} y={ax - 12} t="$0" size={20} col={C.dim} a="end" />
        <rect x={150} y={ax - 540 * sc * up} width={250} height={540 * sc * up} fill={FILL} stroke={C.white} strokeWidth={5} />
        <Can x={275} y={ax - 540 * sc * up - 70} s={0.6} p={prog(f, -10, 18)} />
        <rect x={560} y={ax} width={250} height={131 * sc * dn} fill={GFILL} stroke={C.gold} strokeWidth={5} filter={dn > 0.95 ? GLOW : undefined} />
        <CamFront x={685} y={ax - 70} s={0.62} p={prog(f, t540 + 18, 24)} col={C.gold} />
        <Tx x={275} y={ax + 44} t="FILM & PHOTO" size={20} ls={2} />
        <Tx x={275} y={ax + 70} t="PRINTING" size={20} ls={2} />
        <Tx x={685} y={ax + 131 * sc + 40} t="CONSUMER DIGITAL" size={20} col={C.gold} ls={2} o={prog(f, tConsumer - 6, 12)} />
      </Svg>
      <Big x={150} y={ax - 540 * sc * up + 24} w={250} align="center" size={50} color={C.white} text="+$540M" o={prog(f, t540 - 8, 10)} s={pulse(f, t540 + 4, 0.05)} />
      <Big x={540} y={ax + 131 * sc + 70} w={290} align="center" size={50} text="−$131M" o={prog(f, t131 - 8, 10)} s={pulse(f, t131 + 4, 0.05)} />
      <Label x={70} y={1070} w={870} align="left" size={20} color={C.dim} o={prog(f, tEarned, 12)} text="EARNINGS BEFORE INTEREST AND TAXES, BY SEGMENT" />
      <Source text="KODAK 10-K FY2006 (FILM & PHOTOFINISHING SYSTEMS; CONSUMER DIGITAL IMAGING)" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tSales: number; t7: number; t4: number; tTwo: number}> = ({tSales, t7, t4, tTwo}) => {
  const f = useCurrentFrame();
  const vals = [7051, 5325, 4156], yrs = ['2004', '2005', '2006'];
  const ts = [t7 - 8, Math.round((t7 + t4) / 2) - 8, t4 - 8];
  const base = 1010, sc = 0.072;
  const drop = prog(f, tTwo - 6, 14);
  return (
    <AbsoluteFill>
      <Kicker text="KODAK FILM SALES" at={-20} />
      <Svg>
        {vals.map((v, i) => {
          const p = prog(f, Math.min(ts[i], tSales + i * 6), 18);
          const h = v * sc * p, x = 110 + i * 280;
          return <g key={i}>
            <rect x={x} y={base - h} width={200} height={h} fill={i === 2 ? GFILL : FILL} stroke={i === 2 ? C.gold : C.white} strokeWidth={5} />
            {Array.from({length: Math.floor(h / 40)}, (_, k) => <g key={k}><rect x={x + 12} y={base - 30 - k * 40} width={16} height={14} rx={3} fill={C.obsidian} /><rect x={x + 172} y={base - 30 - k * 40} width={16} height={14} rx={3} fill={C.obsidian} /></g>)}
            <Tx x={x + 100} y={base + 44} t={yrs[i]} size={24} col={i === 2 ? C.gold : C.white} ls={3} />
          </g>;
        })}
        <path d={`M210 ${base - 7051 * sc - 30} L770 ${base - 4156 * sc - 30}`} stroke={C.goldHi} strokeWidth={4} strokeDasharray="12 10" opacity={drop} />
      </Svg>
      <Big x={110} y={base - 7051 * sc + 20} w={200} align="center" size={50} color={C.white} text="$7.05B" o={prog(f, ts[0], 10)} />
      <Big x={390} y={base - 5325 * sc + 20} w={200} align="center" size={50} color={C.white} text="$5.33B" o={prog(f, ts[1], 10)} />
      <Big x={670} y={base - 4156 * sc + 20} w={200} align="center" size={50} text="$4.16B" o={prog(f, ts[2], 10)} s={pulse(f, t4 + 4, 0.05)} />
      <Label x={560} y={430} w={380} align="right" size={30} color={C.goldHi} o={drop} text="−41% IN TWO YEARS" />
      <Label x={560} y={478} w={380} align="right" size={18} color={C.dim} o={drop} text="(OUR ARITHMETIC)" />
      <Source text="KODAK 10-K FY2006, FILM & PHOTOFINISHING SYSTEMS GROUP SALES" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tFiled: number; tBank: number; tStopped: number}> = ({tFiled, tBank, tStopped}) => {
  const f = useCurrentFrame();
  const doc = prog(f, -12, 20);
  const stamp = prog(f, tBank - 2, 8);
  const stop = prog(f, tStopped - 6, 16);
  return (
    <AbsoluteFill>
      <Kicker text="2012" at={-20} />
      <Svg>
        <g transform={`translate(110 470) rotate(${-3 + Math.sin(f / 30)})`} opacity={doc}>
          <rect width={430} height={540} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(doc)} />
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M40 ${90 + i * 46} L${i % 3 === 2 ? 260 : 390} ${90 + i * 46}`} stroke={C.line} strokeWidth={6} opacity={prog(f, tFiled - 20 + i * 2, 8)} />)}
          <Tx x={40} y={56} t="VOLUNTARY PETITION" size={22} col={C.dim} a="start" ls={2} />
          <g transform={`translate(215 330) rotate(-12) scale(${1 + 0.4 * (1 - stamp)})`} opacity={stamp}>
            <rect x={-170} y={-50} width={340} height={100} fill="none" stroke={C.goldHi} strokeWidth={6} />
            <Tx x={0} y={-6} t="CHAPTER 11" size={38} col={C.goldHi} mono={false} ls={2} />
            <Tx x={0} y={32} t="19 JAN 2012" size={22} col={C.goldHi} ls={3} />
          </g>
        </g>
        <CamFront x={760} y={700} s={0.9} p={1} col={C.gold} o={1 - stop} />
        <CamFront x={760} y={700} s={0.9} p={1} col={C.white} o={0.6 * stop} dash />
        <path d="M660 610 L860 790" stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" {...draw(stop)} />
      </Svg>
      <Label x={600} y={830} w={330} size={22} color={C.gold} o={stop} text={'OWN CAMERAS\nPHASED OUT, 2012\nBRAND LICENSED'} />
      <Source text="KODAK RELEASES, 19 JAN 2012 AND 9 FEB 2012 (SEC 8-K)" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tWon: number; tPaid: number; end: number}> = ({tWon, tPaid, end}) => {
  const f = useCurrentFrame();
  const wm = prog(f, end - 34, 14);
  const run = prog(f, -6, tWon + 4);
  const camX = 150 + 610 * run;
  const prize = prog(f, 4, tWon);
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT" at={-20} />
      <Svg>
        {[0, 1, 2].map((i) => <path key={i} d={`M70 ${820 + i * 60} L940 ${820 + i * 60}`} stroke={C.line} strokeWidth={3} strokeDasharray="20 14" strokeDashoffset={-f * 3} />)}
        {Array.from({length: 6}, (_, i) => <rect key={i} x={870 + (i % 2) * 20} y={790 + i * 30} width={20} height={30} fill={i % 2 ? C.white : C.obsidian} opacity={0.8} />)}
        <CamFront x={camX} y={870} s={0.9} col={run > 0.98 ? C.goldHi : C.gold} />
        <Tx x={camX} y={790} t="#1" size={34} col={C.goldHi} o={prog(f, tWon - 6, 10)} mono={false} />
        {/* the prize: a thin coin vs the old film stack */}
        <g opacity={prize}>
          {Array.from({length: 10}, (_, i) => <Coin key={i} x={260} y={600 - i * 14} s={1.3} o={0.45} />)}
          <Tx x={260} y={660} t="FILM, 2005: +$540M" size={20} col={C.dim} ls={2} />
          <Coin x={760} y={600} s={1.3} glow />
          <Tx x={760} y={660} t="DIGITAL: −$131M" size={20} col={C.gold} ls={2} />
        </g>
      </Svg>
      <Label x={70} y={430} w={870} size={24} color={C.white} o={prog(f, -6, 12)} text="KODAK WON THE RACE TO DIGITAL" />
      <Label x={70} y={1040} w={870} size={24} color={C.goldHi} o={prog(f, tPaid - 8, 14)} text="THE PRIZE PAID LESS THAN FILM" />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const KodakWonDigital: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tAnyone={a('L1', 'anyone', 0)} tAnd={a('L1', 'and', 0)} tLost={a('L1', 'lost', 0)} />,
    <S2 tMiss={a('L2', 'miss', 1)} tBuilt={a('L2', 'built', 1)} t1975={a('L2', '1975', 1)} end={cut[2] - cut[1]} />,
    <S3 tFilm={a('L3', 'film', 2)} tAgain={a('L3', 'again', 2)} tRoll={a('L3', 'roll', 2)} tPrint={a('L3', 'print', 2)} />,
    <S4 tOnce={a('L4', 'once', 3)} tCrowded={a('L4', 'crowded', 3)} tThinner={a('L4', 'thinner', 3)} />,
    <S5 tEarned={a('L5', 'earned', 4)} t540={a('L5', '$540', 4)} tConsumer={a('L5', 'consumer', 4)} tLost={a('L5', 'lost', 4)} t131={a('L5', '$131', 4)} />,
    <S6 tSales={a('L6', 'sales', 5)} t7={a('L6', '$7', 5)} t4={a('L6', '$4', 5)} tTwo={a('L6', 'two', 5)} />,
    <S7 tFiled={a('L7', 'filed', 6)} tBank={a('L7', 'bankruptcy', 6)} tStopped={a('L7', 'stopped', 6)} />,
    <S8 tWon={a('L8', 'won', 7)} tPaid={a('L8', 'paid', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 700, 760, 800, 780, 860, 740, 820];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 7 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/kodak-won-digital/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L1', 'lost') + 18} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L2', '1975') + 22} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', 'once') + 16} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L5', '$540') + 26} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L5', '$131') + 26} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L7', 'bankruptcy') + 22} file="stamp.wav" vol={0.06} />
      <SFX at={WT('L8', 'less') + 16} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
