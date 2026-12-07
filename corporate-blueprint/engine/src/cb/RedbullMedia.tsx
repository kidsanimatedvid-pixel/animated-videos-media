// Corporate Blueprint #010 — Red Bull sells drinks, so why does it own two F1 teams? Media as the marketing engine (2025: 13.969bn cans, EUR 12.196bn)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './redbull-media.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const REDBULL_FRAMES = Math.round(vo.total * FPS) + 18;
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

// ---------- drawings (original, generic; no Red Bull logo, livery or likeness) ----------
// Drink can: body, lid ellipse, label band, rising bubbles inside
const Can: React.FC<{x: number; y: number; s?: number; p?: number; bub?: boolean; col?: string}> = ({x, y, s = 1, p = 1, bub = true, col = C.white}) => {
  const f = useCurrentFrame();
  const w = 120 * s, h = 300 * s;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x} ${y + 18 * s} Q${x} ${y} ${x + 14 * s} ${y} L${x + w - 14 * s} ${y} Q${x + w} ${y} ${x + w} ${y + 18 * s} L${x + w} ${y + h - 14 * s} Q${x + w} ${y + h} ${x + w - 12 * s} ${y + h} L${x + 12 * s} ${y + h} Q${x} ${y + h} ${x} ${y + h - 14 * s} Z`} stroke={col} strokeWidth={4} fill="rgba(12,23,38,0.92)" {...draw(p)} />
      <ellipse cx={x + w / 2} cy={y + 6 * s} rx={w / 2 - 10 * s} ry={8 * s} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <rect x={x + 4 * s} y={y + h * 0.3} width={w - 8 * s} height={h * 0.4} fill="rgba(212,175,106,0.16)" stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <text x={x + w / 2} y={y + h * 0.47} textAnchor="middle" fontFamily={MONO} fontSize={17 * s} letterSpacing={2} fill={C.gold} opacity={cl(p * 2 - 1)}>ENERGY</text>
      <text x={x + w / 2} y={y + h * 0.58} textAnchor="middle" fontFamily={MONO} fontSize={17 * s} letterSpacing={2} fill={C.gold} opacity={cl(p * 2 - 1)}>DRINK</text>
      {bub && [0, 1, 2, 3, 4].map((i) => {
        const q = ((f * (0.9 + i * 0.13) + i * 37) % 90) / 90;
        return <circle key={i} cx={x + w * (0.22 + 0.14 * i) + 4 * Math.sin(f / 8 + i)} cy={y + h - 20 * s - q * (h - 50 * s)} r={(2.5 + (i % 3)) * s} fill={C.goldHi} opacity={0.5 * Math.sin(q * Math.PI) * cl(p * 2 - 1)} />;
      })}
    </g>
  );
};

// Open-wheel race car, side view; wheels spin with `spin` (degrees)
const RaceCar: React.FC<{x: number; y: number; w: number; p?: number; spin?: number; col?: string}> = ({x, y, w, p = 1, spin = 0, col = C.white}) => {
  const k = w / 420;
  const wheel = (cx: number, r: number) => (
    <g key={cx}>
      <circle cx={cx} cy={y} r={r} stroke={col} strokeWidth={4} fill="rgba(7,9,13,0.9)" />
      <circle cx={cx} cy={y} r={r * 0.45} stroke={C.gold} strokeWidth={3} />
      {[0, 60, 120].map((a) => <line key={a} x1={cx} y1={y} x2={cx + r * 0.42 * Math.cos(((a + spin) * Math.PI) / 180)} y2={y + r * 0.42 * Math.sin(((a + spin) * Math.PI) / 180)} stroke={C.gold} strokeWidth={2} />)}
    </g>
  );
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {/* body: long nose, cockpit, sidepod, engine cover */}
      <path d={`M${x} ${y - 6 * k} L${x + 70 * k} ${y - 14 * k} L${x + 150 * k} ${y - 26 * k} L${x + 185 * k} ${y - 46 * k} L${x + 215 * k} ${y - 46 * k} L${x + 240 * k} ${y - 70 * k} L${x + 300 * k} ${y - 62 * k} L${x + 360 * k} ${y - 40 * k} L${x + 395 * k} ${y - 30 * k} L${x + 395 * k} ${y - 6 * k} Z`} stroke={col} strokeWidth={4} fill="rgba(12,23,38,0.95)" {...draw(p)} />
      {/* halo + front wing + rear wing */}
      <path d={`M${x + 178 * k} ${y - 46 * k} Q${x + 200 * k} ${y - 74 * k} ${x + 236 * k} ${y - 66 * k}`} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <path d={`M${x - 6 * k} ${y + 4 * k} L${x + 60 * k} ${y + 4 * k}`} stroke={C.gold} strokeWidth={5} opacity={cl(p * 2 - 1)} />
      <path d={`M${x + 380 * k} ${y - 30 * k} L${x + 390 * k} ${y - 92 * k} L${x + 425 * k} ${y - 92 * k} L${x + 420 * k} ${y - 30 * k}`} stroke={col} strokeWidth={4} fill="rgba(12,23,38,0.95)" opacity={cl(p * 2 - 0.8)} />
      {p > 0.5 && [wheel(x + 95 * k, 34 * k), wheel(x + 345 * k, 38 * k)]}
    </g>
  );
};

const Ball: React.FC<{cx: number; cy: number; r: number; o?: number; rot?: number}> = ({cx, cy, r, o = 1, rot = 0}) => {
  const pts = Array.from({length: 5}, (_, i) => { const a = ((rot + i * 72 - 90) * Math.PI) / 180; return `${cx + r * 0.42 * Math.cos(a)},${cy + r * 0.42 * Math.sin(a)}`; }).join(' ');
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill="rgba(12,23,38,0.95)" stroke={C.white} strokeWidth={3} />
      <polygon points={pts} fill={C.gold} />
    </g>
  );
};

const TV: React.FC<{x: number; y: number; w: number; h: number; p?: number; col?: string}> = ({x, y, w, h, p = 1, col = C.white}) => (
  <g fill="none" strokeLinejoin="round">
    <rect x={x} y={y} width={w} height={h} rx={14} stroke={col} strokeWidth={5} fill="rgba(12,23,38,0.92)" {...draw(p)} />
    <path d={`M${x + w / 2 - 50} ${y + h + 40} L${x + w / 2 + 50} ${y + h + 40} M${x + w / 2} ${y + h} L${x + w / 2} ${y + h + 40}`} stroke={C.line} strokeWidth={5} opacity={cl(p * 2 - 1)} />
  </g>
);

// Stylised "someone else's show": a host desk with two generic figures (no real people)
const ShowScene: React.FC<{x: number; y: number; s?: number; o?: number; col?: string}> = ({x, y, s = 1, o = 1, col = C.dim}) => (
  <g opacity={o} strokeLinecap="round" fill="none">
    <path d={`M${x} ${y + 70 * s} L${x + 260 * s} ${y + 70 * s} L${x + 240 * s} ${y + 110 * s} L${x + 20 * s} ${y + 110 * s} Z`} stroke={col} strokeWidth={3} />
    {[70, 190].map((dx) => (
      <g key={dx}>
        <circle cx={x + dx * s} cy={y + 10 * s} r={16 * s} fill={col} />
        <path d={`M${x + (dx - 28) * s} ${y + 66 * s} Q${x + dx * s} ${y + 20 * s} ${x + (dx + 28) * s} ${y + 66 * s}`} stroke={col} strokeWidth={5} />
      </g>
    ))}
  </g>
);

const Clapper: React.FC<{x: number; y: number; s?: number; open?: number; p?: number}> = ({x, y, s = 1, open = 0, p = 1}) => (
  <g fill="none" strokeLinejoin="round">
    <rect x={x} y={y} width={180 * s} height={120 * s} rx={8} stroke={C.goldHi} strokeWidth={4} fill="rgba(212,175,106,0.14)" {...draw(p)} />
    <g transform={`rotate(${-24 * open} ${x} ${y})`}>
      <rect x={x} y={y - 34 * s} width={180 * s} height={30 * s} rx={5} stroke={C.goldHi} strokeWidth={4} fill="rgba(19,35,58,0.98)" opacity={cl(p * 2 - 1)} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={x + (22 + i * 44) * s} y1={y - 34 * s} x2={x + (40 + i * 44) * s} y2={y - 4 * s} stroke={C.gold} strokeWidth={4} opacity={cl(p * 2 - 1)} />)}
    </g>
    <text x={x + 90 * s} y={y + 75 * s} textAnchor="middle" fontFamily={MONO} fontSize={24 * s} letterSpacing={3} fill={C.goldHi} opacity={cl(p * 2 - 1)}>TAKE 1</text>
  </g>
);

const SkipBtn: React.FC<{x: number; y: number; o?: number; dead?: number}> = ({x, y, o = 1, dead = 0}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={210} height={62} rx={8} fill="rgba(7,9,13,0.85)" stroke={dead > 0.5 ? C.line : C.white} strokeWidth={3} />
    <text x={x + 105} y={y + 41} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} fill={dead > 0.5 ? 'rgba(244,241,234,0.35)' : C.white}>SKIP AD ›</text>
    <line x1={x - 10} y1={y + 31} x2={x - 10 + 230 * dead} y2={y + 31} stroke={C.gold} strokeWidth={5} />
  </g>
);

// ---------- scenes ----------
// S1 · hook: an energy-drink can and two race cars, "2 F1 TEAMS" already on screen at frame 0
const S1: React.FC<{tTwo: number; tTeams: number}> = ({tTwo, tTeams}) => {
  const f = useCurrentFrame();
  const pz = prog(f, tTwo - 3, 10);
  const q = prog(f, tTeams - 2, 10);
  const bob = Math.sin(f / 10) * 4;
  return (
    <AbsoluteFill>
      <Kicker text="RED BULL · 2026" at={-20} />
      <Label x={70} y={392} w={300} align="left" size={22} color={C.white} text="SELLS THIS" o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g style={{filter: GLOW}} transform={`translate(0 ${bob}) rotate(${2.5 * Math.sin(f / 16)} 170 660)`}><Can x={95} y={470} s={1.25} /></g>
        {/* the two cars, driving in place */}
        {[0, 1].map((i) => {
          const y = 640 + i * 220;
          const dx = (i === 0 ? 25 - 50 * prog(f, 0, 130) : -30 + 60 * prog(f, 0, 130)) + 3 * Math.sin(f / 7 + i * 2);
          return (
            <g key={i} transform={`translate(${dx} 0)`}>
              {[0, 1, 2].map((j) => { const z = ((f * 3 + j * 40 + i * 20) % 120) / 120; return <line key={j} x1={390 - 140 * z} y1={y - 40 + j * 18} x2={430 - 140 * z} y2={y - 40 + j * 18} stroke={C.gold} strokeWidth={2} opacity={0.5 * (1 - z)} />; })}
              <line x1={380} y1={y + 42} x2={900} y2={y + 42} stroke={C.line} strokeWidth={3} strokeDasharray="26 18" strokeDashoffset={f * 9} />
              <RaceCar x={480} y={y} w={400} spin={f * 18} col={i === 0 ? C.white : C.white} />
            </g>
          );
        })}
        <circle cx={460} cy={470} r={58 + 8 * pz} fill="none" stroke={C.goldHi} strokeWidth={4} opacity={0.2 + 0.7 * pz} />
        <circle cx={460} cy={470} r={74} fill="none" stroke={C.gold} strokeWidth={2} strokeDasharray="10 12" strokeDashoffset={-f * 1.5} opacity={0.6} />
      </svg>
      <div style={{position: 'absolute', left: 402, top: 405, width: 120, textAlign: 'center', fontFamily: SERIF, fontSize: 120, lineHeight: 1, color: C.goldHi, filter: GLOW}}>2</div>
      <Label x={540} y={430} w={400} align="left" font={SANS} weight={800} size={40} ls={0} color={C.goldHi} text={'FORMULA ONE\nTEAMS'} o={1} />
      <Label x={520} y={985} w={400} align="right" size={20} color={C.white} text={'RED BULL RACING\nRACING BULLS'} o={1} />
      <div style={{position: 'absolute', left: 480, top: 1040, width: 430, textAlign: 'right', fontFamily: SERIF, fontSize: 90, lineHeight: 1, color: C.goldHi, opacity: q, transform: `scale(${0.8 + 0.2 * q})`, transformOrigin: '100% 50%'}}>why?</div>
      <Source text="Both teams ultimately owned by Red Bull GmbH (The Race, 19 Sep 2026) · drawings illustrative, not team liveries" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

// S2 · the empire map: can at the centre, spokes to F1, football clubs on three continents, media house (TV, audio, print)
const S2: React.FC<{tClubs: number; tThree: number; tMedia: number; tTV: number; tAudio: number; tPrint: number}> = ({tClubs, tThree, tMedia, tTV, tAudio, tPrint}) => {
  const f = useCurrentFrame();
  const cx = 505, cy = 760;
  const pClubs = prog(f, tClubs - 6, 14);
  const pMedia = prog(f, tMedia - 6, 14);
  const clubs: [string, string, number, number][] = [
    ['LEIPZIG', 'EUROPE', 210, 520],
    ['SALZBURG', 'EUROPE', 400, 470],
    ['NEW YORK', 'N. AMERICA', 200, 700],
    ['BRAGANTINO', 'S. AMERICA', 200, 900],
  ];
  const media: [string, number, number, number][] = [
    ['TV', tTV, 800, 560],
    ['AUDIO', tAudio, 840, 760],
    ['PRINT', tPrint, 790, 960],
  ];
  return (
    <AbsoluteFill>
      <Kicker text="WHAT IT OWNS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* F1 spoke (up) */}
        <path d={`M${cx} ${cy - 120} L${cx + 90} ${520}`} stroke={C.line} strokeWidth={3} {...draw(prog(f, 0, 14))} />
        <g transform="translate(560 520)"><RaceCar x={0} y={0} w={200} spin={f * 18} p={prog(f, 0, 16)} /></g>
        {clubs.map(([n, , x, y], i) => {
          const p = prog(f, tClubs - 6 + i * 5, 12);
          return (
            <g key={n} opacity={p}>
              <path d={`M${cx - 60} ${cy} L${x + 30} ${y}`} stroke={C.line} strokeWidth={3} {...draw(p)} />
              <Ball cx={x} cy={y} r={30} rot={f * 2 + i * 20} />
            </g>
          );
        })}
        {media.map(([n, t, x, y]) => {
          const p = prog(f, t - 6, 12);
          return (
            <g key={n} opacity={p}>
              <path d={`M${cx + 60} ${cy} L${x - 50} ${y}`} stroke={C.line} strokeWidth={3} {...draw(p)} />
              {n === 'TV' && <><rect x={x - 45} y={y - 32} width={90} height={60} rx={8} stroke={C.goldHi} strokeWidth={4} fill="rgba(212,175,106,0.12)" /><polygon points={`${x - 10},${y - 14} ${x - 10},${y + 10} ${x + 14},${y - 2}`} fill={C.goldHi} /></>}
              {n === 'AUDIO' && Array.from({length: 7}, (_, j) => { const hh = 12 + 30 * Math.abs(Math.sin(f / 5 + j)); return <rect key={j} x={x - 42 + j * 12} y={y - hh / 2} width={7} height={hh} rx={3} fill={C.goldHi} />; })}
              {n === 'PRINT' && <><rect x={x - 32} y={y - 40} width={64} height={80} rx={4} stroke={C.goldHi} strokeWidth={4} fill="rgba(212,175,106,0.12)" />{[0, 1, 2, 3].map((j) => <line key={j} x1={x - 20} y1={y - 22 + j * 15} x2={x + (j === 0 ? 20 : 14)} y2={y - 22 + j * 15} stroke={C.gold} strokeWidth={3} />)}</>}
            </g>
          );
        })}
        {/* media house block */}
        <g opacity={pMedia}>
          <rect x={cx + 90} y={cy + 250} width={250} height={70} rx={10} stroke={C.gold} strokeWidth={3} fill="rgba(19,35,58,0.95)" {...draw(pMedia)} />
        </g>
        <g style={{filter: GLOW}}><Can x={cx - 60} y={cy - 150} s={1} /></g>
      </svg>
      <Label x={560} y={420} w={330} align="left" size={20} color={C.white} text="2 F1 TEAMS" o={prog(f, 4, 10)} />
      {clubs.map(([n, c, x, y], i) => <Label key={n} x={x - 130} y={y + 36} w={260} size={18} ls={2} color={C.white} text={`${n}\n${c}`} o={prog(f, tClubs + i * 5, 10) * (i === 1 ? 1 : 1)} />)}
      <Label x={70} y={1030} w={420} align="left" font={SANS} weight={800} size={34} ls={0} color={C.goldHi} text="SELECTED CLUBS" o={prog(f, tThree - 4, 10)} />
      <Label x={cx + 90} y={cy + 262} w={250} size={20} ls={3} color={C.goldHi} text={'MEDIA HOUSE\nSINCE 2007'} o={pMedia} />
      <Source text="Red Bull Media House (founded 2007; TV, audio, print), redbullmediahouse.com · clubs: CBS Sports, 10 Oct 2024" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S3 · most brands buy attention: a coin buys a slot inside someone else's show
const S3: React.FC<{tBuy: number; tPay: number; tAd: number; tInside: number; tShow: number}> = ({tBuy, tPay, tAd, tInside, tShow}) => {
  const f = useCurrentFrame();
  const coin = prog(f, tPay - 6, 18);
  const slot = prog(f, tInside - 6, 14);
  const play = (f % 120) / 120;
  return (
    <AbsoluteFill>
      <Kicker text="HOW MOST BRANDS DO IT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <TV x={130} y={470} w={620} h={380} p={prog(f, 0, 16)} />
        <ShowScene x={300} y={600} s={1.1} o={prog(f, 6, 12) * (1 - 0.6 * slot)} />
        {/* scrubber with ad markers */}
        <line x1={160} y1={820} x2={720} y2={820} stroke={C.line} strokeWidth={6} />
        <line x1={160} y1={820} x2={160 + 560 * play} y2={820} stroke={C.white} strokeWidth={6} />
        {[0.32, 0.66].map((m) => <rect key={m} x={160 + 560 * m - 5} y={812} width={10} height={16} fill={C.goldHi} opacity={prog(f, tAd - 4, 10)} />)}
        {/* the bought ad slot slides into the show */}
        <g transform={`translate(${(1 - slot) * 420} 0)`} opacity={slot}>
          <rect x={360} y={560} width={300} height={170} rx={10} fill="rgba(19,35,58,0.98)" stroke={C.gold} strokeWidth={4} />
          <text x={510} y={655} textAnchor="middle" fontFamily={MONO} fontSize={30} letterSpacing={4} fill={C.gold}>YOUR AD</text>
        </g>
        {slot > 0.5 && <SkipBtn x={500} y={740} o={slot} />}
        {/* a coin travels from the brand to the show's owner */}
        <g transform={`translate(${880 - 460 * coin} ${1000 - 120 * Math.sin(coin * Math.PI)})`} opacity={prog(f, tPay - 6, 6) * (1 - prog(f, tPay + 14, 8))}>
          <circle r={34} fill="rgba(212,175,106,0.3)" stroke={C.goldHi} strokeWidth={4} />
          <text y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill={C.goldHi}>$</text>
        </g>
      </svg>
      <Label x={70} y={392} w={870} align="left" size={22} color={C.white} text="SOMEONE ELSE'S SHOW" o={prog(f, 4, 10)} />
      <Label x={530} y={960} w={380} align="right" font={SANS} weight={800} size={40} ls={0} color={C.white} text={'BRAND PAYS\nFOR A SLOT'} o={prog(f, tBuy - 4, 10)} />
      <Label x={70} y={1085} w={870} size={18} color={DIM} text="GENERIC EXAMPLE · ILLUSTRATIVE" o={prog(f, tShow - 10, 10)} />
    </AbsoluteFill>
  );
};

// S4 · Red Bull makes the show: the screen's content turns gold, a clapperboard snaps
const S4: React.FC<{tMakes: number; tShow: number}> = ({tMakes, tShow}) => {
  const f = useCurrentFrame();
  const g = prog(f, tMakes - 6, 12);
  const snap = prog(f, tShow - 2, 6);
  return (
    <AbsoluteFill>
      <Kicker text="RED BULL'S WAY" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <TV x={130} y={470} w={620} h={380} col={g > 0.5 ? C.gold : C.white} />
        <g style={{filter: GLOW}} opacity={0.3 + 0.7 * g}>
          <RaceCar x={230} y={760} w={300} spin={f * 22} col={C.goldHi} />
          <Can x={600} y={540} s={0.75} col={C.goldHi} />
        </g>
        <Clapper x={640} y={930} s={1.1} open={1 - snap} p={prog(f, 0, 12)} />
      </svg>
      <Label x={70} y={392} w={870} align="left" size={22} color={C.goldHi} text="ITS OWN SHOW" o={g} />
      <Label x={70} y={960} w={540} align="left" font={SANS} weight={800} size={44} ls={0} color={C.goldHi} text={'THE SHOW\nIS THE AD'} o={snap} />
      <Label x={70} y={1085} w={870} size={18} color={DIM} text="INTERPRETATION" o={snap} />
    </AbsoluteFill>
  );
};

// S5 · 2012: a capsule at the edge of space, a tiny falling figure; then "8 MILLION+ LIVE STREAMS AT ONCE"
const S5: React.FC<{tEdge: number; tJump: number; tYT: number; tMillion: number; end: number}> = ({tEdge, tJump, tYT, tMillion, end}) => {
  const f = useCurrentFrame();
  const fall = prog(f, tJump, Math.max(30, tYT - tJump + 30));
  const rise = interpolate(f, [0, tJump], [40, 0], {extrapolateRight: 'clamp'});
  const pStreams = prog(f, tYT - 4, 16);
  const pNum = prog(f, tMillion - 8, 10);
  // grid of tiny "screens" filling in = live streams (illustrative)
  const N = 12 * 7;
  return (
    <AbsoluteFill>
      <Kicker text="14 OCT 2012 · THE STRATOSPHERE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 26}, (_, i) => { const x = 160 + rnd(`sx${i}`) * 760, y = 400 + rnd(`sy${i}`) * 460; return <circle key={`st${i}`} cx={x} cy={y} r={1.5 + (i % 3)} fill={C.goldHi} opacity={(0.25 + 0.35 * Math.abs(Math.sin(f / 15 + i))) * (1 - 0.7 * pStreams)} />; })}
        {/* Earth's curve */}
        <path d="M-60 1120 Q505 930 1140 1120" stroke={C.gold} strokeWidth={5} fill="none" {...draw(prog(f, 0, 20))} />
        <path d="M-60 1150 Q505 975 1140 1150" stroke={C.line} strokeWidth={3} fill="none" opacity={0.7} />
        {/* altitude ruler */}
        <line x1={110} y1={470} x2={110} y2={1000} stroke={C.line} strokeWidth={3} />
        {Array.from({length: 11}, (_, i) => <line key={i} x1={110} y1={470 + i * 53} x2={i % 5 === 0 ? 140 : 126} y2={470 + i * 53} stroke={C.line} strokeWidth={3} />)}
        <text x={124} y={448} fontFamily={MONO} fontSize={20} fill={C.dim}>EDGE OF SPACE</text>
        {/* balloon line + capsule */}
        <g transform={`translate(0 ${rise}) translate(330 500) scale(${1.3 - 0.3 * pStreams}) translate(-330 -500)`} opacity={1 - 0.6 * pStreams}>
          <line x1={330} y1={400} x2={330} y2={470} stroke={C.line} strokeWidth={2} />
          <path d="M290 470 L370 470 L385 560 Q330 590 275 560 Z" stroke={C.white} strokeWidth={4} fill="rgba(12,23,38,0.95)" {...draw(prog(f, 0, 16))} />
          <circle cx={330} cy={520} r={16} stroke={C.gold} strokeWidth={3} fill="rgba(243,223,169,0.2)" />
          <rect x={362} y={500} width={6} height={50} fill={fall > 0 ? 'rgba(243,223,169,0.4)' : 'none'} />
        </g>
        {/* the jump: a tiny stylised figure falling along a dashed path */}
        {fall > 0 && (
          <g opacity={1 - 0.6 * pStreams}>
            <path d={`M375 560 Q${420 + 30 * fall} ${700} ${430} ${560 + 420 * fall}`} stroke={C.goldHi} strokeWidth={3} strokeDasharray="6 10" fill="none" />
            <g transform={`translate(${430} ${560 + 420 * fall}) rotate(${f * 6})`} style={{filter: GLOW}}>
              <circle cy={-14} r={7} fill={C.goldHi} />
              <path d="M0 -6 L0 14 M-14 0 L14 0 M0 14 L-10 28 M0 14 L10 28" stroke={C.goldHi} strokeWidth={4} strokeLinecap="round" />
            </g>
          </g>
        )}
        {/* live-stream grid */}
        <g opacity={pStreams}>
          {Array.from({length: N}, (_, i) => {
            const c = i % 12, r = Math.floor(i / 12);
            const on = prog(f, tYT + ((i * 37) % N) * ((Math.max(20, end - tYT - 20)) / N), 6);
            return <rect key={i} x={452 + c * 38} y={470 + r * 38} width={30} height={22} rx={3} fill={`rgba(243,223,169,${0.08 + 0.6 * on})`} stroke={C.gold} strokeWidth={1.5} opacity={0.5 + 0.5 * on} />;
          })}
        </g>
      </svg>
      <Label x={452} y={392} w={460} align="right" size={20} color={C.white} text="LIVE ON YOUTUBE" o={pStreams} />
      <div style={{position: 'absolute', left: 410, top: 755, width: 510, textAlign: 'right', fontFamily: SERIF, fontSize: 132, lineHeight: 1, color: C.goldHi, opacity: pNum, filter: GLOW}}>8M+</div>
      <Label x={410} y={895} w={510} align="right" size={22} color={C.gold} text={'LIVE STREAMS AT ONCE\nAT THE PEAK'} o={pNum} />
      <Label x={70} y={1010} w={300} align="left" size={18} color={DIM} text="DRAWING ILLUSTRATIVE" o={prog(f, tEdge, 10)} />
      <Source text="YouTube Official Blog, 14 Oct 2012: 'more than 8 million concurrent livestreams' (Red Bull Stratos)" at={8} y={1150} />
    </AbsoluteFill>
  );
};

// S6 · nobody skipped that ad: the skip button is ignored, then struck out
const S6: React.FC<{tSkipped: number; tAd: number}> = ({tSkipped, tAd}) => {
  const f = useCurrentFrame();
  const cur = prog(f, 0, Math.max(10, tSkipped));
  const dead = prog(f, tSkipped + 4, 10);
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <Kicker text="THE DIFFERENCE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <TV x={130} y={470} w={620} h={380} col={C.gold} />
        <g opacity={0.9}>
          <path d="M180 800 Q440 620 700 800" stroke={C.gold} strokeWidth={4} fill="none" />
          <g transform={`translate(${300 + 40 * Math.sin(f / 14)} ${640 + 20 * Math.cos(f / 10)})`}>
            <circle cy={-14} r={9} fill={C.goldHi} />
            <path d="M0 -4 L0 18 M-16 4 L16 4 M0 18 L-12 34 M0 18 L12 34" stroke={C.goldHi} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
        <SkipBtn x={500} y={740} dead={dead} />
        {/* cursor drifts toward SKIP, then leaves */}
        <g transform={`translate(${880 - 250 * cur + 220 * dead} ${1020 - 230 * cur + 160 * dead})`} opacity={1 - dead}>
          <path d="M0 0 L0 44 L12 32 L22 54 L30 50 L20 30 L36 30 Z" fill={C.white} stroke={C.obsidian} strokeWidth={2} />
        </g>
        <circle cx={605} cy={771} r={50 + 6 * pulse} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={0.6 * dead} />
      </svg>
      <Label x={70} y={960} w={870} align="left" font={SANS} weight={800} size={46} ls={0} color={C.goldHi} text="PEOPLE CHOSE TO WATCH" o={prog(f, tAd - 2, 10)} />
      <Label x={70} y={1085} w={870} size={18} color={DIM} text="INTERPRETATION" o={prog(f, tAd - 2, 10)} />
    </AbsoluteFill>
  );
};

// S7 · the cans pay for it: a pallet of cans grows; 13.97 BN CANS, EUR 12.2 BN; money flows up to the cars, balls, camera
const S7: React.FC<{tCans: number; t14: number; tSold: number; tWorth: number; tEur: number}> = ({tCans, t14, tSold, tWorth, tEur}) => {
  const f = useCurrentFrame();
  const pN = prog(f, t14 - 6, 10);
  const pE = prog(f, tEur - 6, 10);
  const flow = prog(f, tWorth, 30);
  const rows = 3, cols = 9;
  return (
    <AbsoluteFill>
      <Kicker text="WHO PAYS FOR IT · 2025" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* pallet of cans */}
        <rect x={110} y={1065} width={500} height={16} fill={C.line} />
        {Array.from({length: rows * cols}, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const p = prog(f, 2 + i * 1.6, 10);
          return <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * -30})`}><Can x={118 + c * 54} y={1065 - (r + 1) * 118} s={0.38} bub={false} /></g>;
        })}
        {/* flows: money from the cans up to what it pays for */}
        {[[760, 520], [820, 700], [760, 880]].map(([x, y], i) => (
          <path key={i} d={`M600 ${880 - i * 40} Q${700} ${y} ${x - 40} ${y}`} stroke={C.gold} strokeWidth={3} fill="none" strokeDasharray="10 10" strokeDashoffset={-f * 1.5} opacity={flow} />
        ))}
        <g opacity={flow}>
          <g transform="translate(700 545) scale(0.45)"><RaceCar x={0} y={0} w={420} spin={f * 18} /></g>
          <Ball cx={850} cy={700} r={34} rot={f * 3} />
          <Clapper x={760} y={865} s={0.6} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 70, top: 395, fontFamily: SERIF, fontSize: 124, lineHeight: 1, color: C.goldHi, opacity: pN, filter: GLOW}}>13.97<span style={{fontSize: 60}}> bn</span></div>
      <Label x={70} y={525} w={480} align="left" size={22} color={C.gold} text="CANS SOLD IN 2025" o={pN} />
      <div style={{position: 'absolute', left: 70, top: 580, fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1, color: C.white, opacity: pE}}>€12.2 bn</div>
      <Label x={70} y={655} w={480} align="left" size={22} color={C.white} text="GROUP TURNOVER, 2025" o={pE} />
      <Label x={610} y={1010} w={300} align="right" size={18} color={DIM} text={'PAYS FOR\nTHE SHOW'} o={flow} />
      <Source text="Red Bull company profile, 2025 figures: 13.969bn cans, EUR 12.196bn turnover · Salzburg24/APA, 21 Jan 2026" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S8 · the loop: can → race/jump → viewers → next can; then the reframe
const S8: React.FC<{tRace: number; tJump: number; tNext: number; tMedia: number; tDrinks: number; end: number}> = ({tRace, tJump, tNext, tMedia, tDrinks, end}) => {
  const f = useCurrentFrame();
  const out = prog(f, end - 30, 12);
  const pMed = prog(f, tMedia - 8, 12);
  const cx = 505, cy = 760, R = 230;
  const nodes: [number, number][] = [[-90, 0], [30, 0], [150, 0]];
  const pos = (a: number) => [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)];
  const dotA = (f * 2.2) % 360;
  const [dx, dy] = pos(dotA - 90);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE LOOP" at={0} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <circle cx={cx} cy={cy} r={R} stroke={C.line} strokeWidth={4} fill="none" strokeDasharray="14 12" strokeDashoffset={-f} opacity={prog(f, 0, 14)} />
          <circle cx={dx} cy={dy} r={10} fill={C.goldHi} style={{filter: GLOW}} />
          {/* top: can */}
          <g style={{filter: GLOW}}>{(() => { const [x, y] = pos(nodes[0][0]); return <Can x={x - 42} y={y - 105} s={0.7} />; })()}</g>
          {/* right: race */}
          {(() => { const [x, y] = pos(nodes[1][0]); const p = prog(f, tRace - 6, 12); return <g opacity={p}><RaceCar x={x - 100} y={y + 20} w={210} spin={f * 20} /></g>; })()}
          {/* left: jump */}
          {(() => { const [x, y] = pos(nodes[2][0]); const p = prog(f, tJump - 6, 12); return (
            <g opacity={p} transform={`translate(${x} ${y + 6 * Math.sin(f / 8)})`}>
              <path d="M-50 -60 Q0 -110 50 -60 L0 -10 Z" stroke={C.white} strokeWidth={3} fill="rgba(12,23,38,0.9)" />
              <line x1={0} y1={-10} x2={0} y2={10} stroke={C.white} strokeWidth={2} />
              <circle cy={18} r={7} fill={C.goldHi} />
              <path d="M0 25 L0 45 M-12 32 L12 32" stroke={C.goldHi} strokeWidth={4} strokeLinecap="round" />
            </g>); })()}
          {/* "next can" ghost appearing at the top */}
          {(() => { const [x, y] = pos(-90); const p = prog(f, tNext - 4, 10); return <g opacity={p}><Can x={x + 40} y={y - 95} s={0.55} col={C.goldHi} bub={false} /></g>; })()}
        </svg>
        <Label x={cx - 170} y={cy - 20} w={340} size={22} color={C.white} text={'CONTENT\n→ VIEWERS\n→ CANS'} o={prog(f, tNext - 6, 10) * (1 - pMed)} />
        <Label x={630} y={500} w={300} align="left" size={20} color={C.goldHi} text="+1 CAN" o={prog(f, tNext - 4, 10)} />
        <Label x={70} y={1035} w={870} font={SANS} weight={800} size={46} ls={0} color={C.goldHi} text={'A MEDIA COMPANY\nTHAT SELLS DRINKS'} o={pMed} />
        <Label x={70} y={1168} w={870} size={18} color={DIM} text="INTERPRETATION" o={prog(f, tDrinks - 4, 10)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Can x={445} y={560} s={1} /></g>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 920, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const RedbullMedia: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tTwo={WT('L1', 'two')} tTeams={WT('L1', 'teams')} />,
    <S2 tClubs={r(1, WT('L2', 'clubs'))} tThree={r(1, WT('L2', 'world'))} tMedia={r(1, WT('L2', 'media'))} tTV={r(1, WT('L2', 'tv'))} tAudio={r(1, WT('L2', 'audio'))} tPrint={r(1, WT('L2', 'print'))} />,
    <S3 tBuy={r(2, WT('L3', 'buy'))} tPay={r(2, WT('L3', 'pay'))} tAd={r(2, WT('L3', 'ad'))} tInside={r(2, WT('L3', 'inside'))} tShow={r(2, WT('L3', 'show'))} />,
    <S4 tMakes={r(3, WT('L4', 'makes'))} tShow={r(3, WT('L4', 'show'))} />,
    <S5 tEdge={r(4, WT('L5', 'edge'))} tJump={r(4, WT('L5', 'jump'))} tYT={r(4, WT('L5', 'youtube'))} tMillion={r(4, WT('L5', 'million'))} end={cut[5] - cut[4]} />,
    <S6 tSkipped={r(5, WT('L6', 'skipped'))} tAd={r(5, WT('L6', 'ad'))} />,
    <S7 tCans={r(6, WT('L7', 'cans'))} t14={r(6, WT('L7', '14'))} tSold={r(6, WT('L7', 'sold'))} tWorth={r(6, WT('L7', 'worth'))} tEur={r(6, WT('L7', '€'))} />,
    <S8 tRace={r(7, WT('L8', 'race'))} tJump={r(7, WT('L8', 'jump'))} tNext={r(7, WT('L8', 'next'))} tMedia={r(7, WT('L8', 'media'))} tDrinks={r(7, WT('L8', 'drinks'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 760, 660, 660, 760, 660, 760, 760];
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
      <Audio src={staticFile('cb/redbull-media/vo.wav')} />
      <Audio src={staticFile('sfx/px_epic-sport-trap.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'two')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L4', 'show')} file="stamp.wav" vol={0.14} />
      <SFX at={WT('L5', 'million')} file="shimmer.wav" vol={0.16} />
      <SFX at={WT('L6', 'skipped') + 4} file="stamp.wav" vol={0.12} />
      <SFX at={WT('L7', '14')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L8', 'media')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
