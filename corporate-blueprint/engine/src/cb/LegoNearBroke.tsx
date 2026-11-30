// Corporate Blueprint #003 — How LEGO nearly went broke (2003) and came back by doing less
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './lego-near-broke.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const LEGO_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
// absolute frame at which a word (first match inside a line) starts
const WT = (id: string, w: string) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const x = ln.words.find((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- drawings (all original; generic toy brick, no logos) ----------
// Isometric 2xN building brick in blueprint linework. (x,y) = top-left-back corner on screen.
const ISO = (u: number) => (a: number, b: number, c: number): [number, number] => [(a - b) * 0.866 * u, (a + b) * 0.5 * u - c * u];
const Brick: React.FC<{x: number; y: number; u?: number; n?: number; m?: number; p?: number; stroke?: string; fill?: string; sw?: number; glow?: boolean}> = ({x, y, u = 40, n = 4, m = 2, p = 1, stroke = C.gold, fill = 'rgba(212,175,106,0.08)', sw = 4, glow = false}) => {
  const P = ISO(u);
  const H = 1.2;
  const pt = (a: number, b: number, c: number) => P(a, b, c).map((v, i) => v + (i ? y : x)).join(' ');
  const poly = (pts: [number, number, number][]) => 'M' + pts.map((q) => pt(...q)).join(' L') + ' Z';
  const studs: React.ReactNode[] = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const [cx, cy] = P(i + 0.5, j + 0.5, H);
    const rx = 0.32 * u * 1.22, ry = 0.32 * u * 0.7, h = 0.22 * u;
    const k = cl(p * 2.2 - 1.1 - (i + j) * 0.05);
    studs.push(<g key={`${i}-${j}`} opacity={k}>
      <path d={`M${x + cx - rx} ${y + cy} L${x + cx - rx} ${y + cy - h} L${x + cx + rx} ${y + cy - h} L${x + cx + rx} ${y + cy} A${rx} ${ry} 0 0 1 ${x + cx - rx} ${y + cy} Z`} fill={C.navy} stroke="none" />
      <path d={`M${x + cx - rx} ${y + cy} L${x + cx - rx} ${y + cy - h} M${x + cx + rx} ${y + cy} L${x + cx + rx} ${y + cy - h} M${x + cx - rx} ${y + cy} A${rx} ${ry} 0 0 0 ${x + cx + rx} ${y + cy}`} />
      <ellipse cx={x + cx} cy={y + cy - h} rx={rx} ry={ry} fill={fill} />
    </g>);
  }
  return (
    <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" style={glow ? {filter: 'drop-shadow(0 0 12px rgba(212,175,106,0.55))'} : undefined}>
      <path d={poly([[0, m, 0], [n, m, 0], [n, 0, 0], [n, 0, H], [0, 0, H], [0, m, H]])} fill={C.navy} stroke="none" opacity={cl(p * 2)} />
      <path d={poly([[0, m, 0], [n, m, 0], [n, m, H], [0, m, H]])} fill={fill} {...draw(cl(p * 1.6))} />
      <path d={poly([[n, 0, 0], [n, m, 0], [n, m, H], [n, 0, H]])} fill={fill} {...draw(cl(p * 1.6 - 0.15))} />
      <path d={poly([[0, 0, H], [n, 0, H], [n, m, H], [0, m, H]])} fill={fill} {...draw(cl(p * 1.6 - 0.3))} />
      {studs}
    </g>
  );
};

// Generic icons for the side businesses
const Wheel: React.FC<{p: number; s?: number; f?: number}> = ({p, s = 1, f = 0}) => (
  <g transform={`scale(${s})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round">
    <circle cx={0} cy={0} r={52} {...draw(p)} />
    <g transform={`rotate(${f * 0.6})`} opacity={cl(p * 2 - 0.6)}>
      {Array.from({length: 8}, (_, i) => { const a = (i * Math.PI) / 4; return <g key={i}><line x1={0} y1={0} x2={52 * Math.cos(a)} y2={52 * Math.sin(a)} strokeWidth={2} /><rect x={52 * Math.cos(a) - 7} y={52 * Math.sin(a) - 4} width={14} height={11} rx={3} strokeWidth={3} /></g>; })}
    </g>
    <path d="M-30 78 L0 0 L30 78" {...draw(cl(p * 1.5 - 0.3))} />
  </g>
);
const Shirt: React.FC<{p: number; s?: number}> = ({p, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round">
    <path d="M-20 -50 Q0 -36 20 -50 L56 -34 L46 -6 L32 -12 L32 52 L-32 52 L-32 -12 L-46 -6 L-56 -34 Z" {...draw(p)} />
  </g>
);
const Pad: React.FC<{p: number; s?: number}> = ({p, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-40 -26 L40 -26 Q62 -26 64 0 L68 28 Q68 44 52 40 L34 20 L-34 20 L-52 40 Q-68 44 -68 28 L-64 0 Q-62 -26 -40 -26 Z" {...draw(p)} />
    <g opacity={cl(p * 2 - 1)}>
      <path d="M-40 -8 L-40 8 M-48 0 L-32 0" /><circle cx={34} cy={-6} r={4} /><circle cx={44} cy={4} r={4} />
    </g>
  </g>
);
const Tv: React.FC<{p: number; s?: number}> = ({p, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-58} y={-38} width={116} height={78} rx={8} {...draw(p)} />
    <path d="M-20 -62 L0 -40 L20 -62 M-30 40 L-38 56 M30 40 L38 56" {...draw(cl(p * 1.5 - 0.4))} />
  </g>
);

// A one-off piece: random silhouette built from a few rules (slopes, arches, rounds)
const OddPiece: React.FC<{seed: string; s?: number; stroke?: string}> = ({seed, s = 1, stroke = C.white}) => {
  const t = Math.floor(rnd(seed) * 6);
  const w = 40 + Math.floor(rnd(seed + 'w') * 3) * 18;
  const studs = Array.from({length: Math.max(1, Math.round(w / 22))}, (_, i) => <rect key={i} x={-w / 2 + 5 + i * 20} y={-30} width={12} height={7} rx={1} />);
  const body = [
    `M${-w / 2} 20 L${-w / 2} -22 L${w / 2} -22 L${w / 2} 20 Z`,
    `M${-w / 2} 20 L${-w / 2} -22 L${-w / 2 + 16} -22 L${w / 2} 14 L${w / 2} 20 Z`,
    `M${-w / 2} 20 L${-w / 2} -22 L${w / 2} -22 L${w / 2} 20 L${w / 4} 20 Q0 -4 ${-w / 4} 20 Z`,
    `M${-w / 2} 20 L${-w / 2} -8 Q0 -40 ${w / 2} -8 L${w / 2} 20 Z`,
    `M${-w / 2} 20 L${-w / 2} -22 L${w / 2} -22 L${w / 2} 4 L${w / 6} 4 L${w / 6} 20 Z`,
    `M0 -26 L${w / 2} 20 L${-w / 2} 20 Z`,
  ][t];
  return (
    <g transform={`scale(${s})`} fill="none" stroke={stroke} strokeWidth={3} strokeLinejoin="round">
      <path d={body} fill="rgba(244,241,234,0.05)" />
      {t < 3 || t === 4 ? <g>{studs}</g> : null}
    </g>
  );
};

// ---------- scenes ----------
// S1 — hook: a brick tower cracks while the 2003 numbers are already on screen (frame 0 fully visible)
const S1: React.FC<{tCash: number}> = ({tCash}) => {
  const f = useCurrentFrame();
  const cam = interpolate(f, [0, 170], [1.0, 1.06]);
  const fall = prog(f, 18, 40);
  const gauge = interpolate(f, [0, tCash + 6], [0.55, 0.06], {extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 2)});
  const arrow = prog(f, 50, 26);
  const bricks = 7;
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 40%'}}>
      <Kicker text="LEGO · 2003" at={-20} />
      <div style={{position: 'absolute', left: COL.left, top: 390, fontFamily: SANS, fontWeight: 800, fontSize: 132, lineHeight: 1, color: C.goldHi, textShadow: '0 0 30px rgba(212,175,106,0.45)'}}>−25%</div>
      <div style={{position: 'absolute', left: COL.left + 6, top: 532, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.gold}}>SALES VS 2002</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* ground */}
        <line x1={110} y1={1090} x2={900} y2={1090} stroke={C.line} strokeWidth={6} />
        {/* tower: bottom bricks steady, top two slide and tip */}
        {Array.from({length: bricks}, (_, i) => {
          const top = i >= bricks - 2;
          const off = i % 2 ? 22 : -22;
          const k = top ? fall * (i === bricks - 1 ? 1 : 0.55) : 0;
          const dx = k * (i === bricks - 1 ? 190 : 70);
          const dy = k * k * (i === bricks - 1 ? 300 : 40);
          const rot = k * (i === bricks - 1 ? 38 : 9);
          const bx = 330 + off, by = 1000 - i * 48 - 50;
          return <g key={i} transform={`translate(${dx} ${dy}) rotate(${rot} ${bx + 120} ${by + 40})`} opacity={i === bricks - 1 ? 1 - 0.5 * cl(fall * 1.4 - 0.6) : 1}>
            <Brick x={bx} y={by} u={38} p={1} stroke={i < 3 ? C.white : C.gold} fill={i < 3 ? 'rgba(244,241,234,0.05)' : 'rgba(212,175,106,0.08)'} sw={3.5} />
          </g>;
        })}
        {/* crack */}
        <path d="M420 742 L438 772 L428 800 L452 836 L444 872" stroke={C.goldHi} strokeWidth={4} fill="none" strokeLinecap="round" {...draw(prog(f, 8, 22))} />
        {/* falling arrow */}
        <g stroke={C.goldHi} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrow}>
          <path d={`M760 620 L760 ${620 + 260 * arrow}`} />
          <path d={`M732 ${590 + 260 * arrow} L760 ${622 + 260 * arrow} L788 ${590 + 260 * arrow}`} />
        </g>
      </svg>
      {/* cash gauge */}
      <div style={{position: 'absolute', left: 660, top: 930, width: 230}}>
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: C.dim, marginBottom: 10}}>CASH</div>
        <div style={{height: 26, border: `3px solid ${C.white}`, borderRadius: 4, padding: 3}}>
          <div style={{height: '100%', width: `${gauge * 100}%`, background: C.goldHi, borderRadius: 2, boxShadow: '0 0 14px rgba(243,223,169,0.6)'}} />
        </div>
        <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.gold, marginTop: 10, opacity: prog(f, tCash, 12)}}>ALMOST EMPTY</div>
      </div>
      <Source at={20} text="Sales −25% vs 2002: LEGO Company, 8 Jan 2004 · cash: Knowledge at Wharton, 2012" />
    </AbsoluteFill>
  );
};

// S2 — diagnosis: the brick is fine (white, familiar); the tangle around it is the problem (gold, hidden)
const S2: React.FC<{t2: number}> = ({t2}) => {
  const f = useCurrentFrame();
  const b = prog(f, 0, 24);
  const tangle = prog(f, t2 - 8, 40);
  const path = React.useMemo(() => {
    let d = 'M505 760';
    for (let i = 0; i < 26; i++) {
      const a = rnd(`ta${i}`) * Math.PI * 2;
      const r = 200 + rnd(`tr${i}`) * 170;
      const x = 505 + r * Math.cos(a), y = 770 + r * 0.8 * Math.sin(a);
      const ca = a + 1.4, cr = r * 1.15;
      d += ` Q${(505 + cr * Math.cos(ca)).toFixed(1)} ${(770 + cr * 0.8 * Math.sin(ca)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }, []);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 — THE DIAGNOSIS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={path} stroke={C.gold} strokeWidth={3} fill="none" opacity={0.85} {...draw(tangle)} />
        <g transform={`translate(${-12 * (1 - b)} ${(1 - b) * 20})`}>
          <Brick x={505 - 12} y={700} u={56} p={b} stroke={C.white} fill="rgba(244,241,234,0.07)" sw={4.5} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 420, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.white, opacity: prog(f, 6, 12)}}>THE BRICK: STILL LOVED</div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1085, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.goldHi, opacity: prog(f, t2 + 10, 12)}}>THE FOCUS: LOST</div>
    </AbsoluteFill>
  );
};

// S3 — the spread: four branches out of the brick
const BR: {x: number; y: number; label: string; ic: string}[] = [
  {x: 260, y: 560, label: 'THEME PARKS', ic: 'wheel'},
  {x: 750, y: 560, label: 'CLOTHING', ic: 'shirt'},
  {x: 260, y: 1010, label: 'VIDEO GAMES', ic: 'pad'},
  {x: 750, y: 1010, label: 'TV', ic: 'tv'},
];
const Icon: React.FC<{ic: string; p: number; f: number; s?: number}> = ({ic, p, f, s = 1}) =>
  ic === 'wheel' ? <Wheel p={p} s={s} f={f} /> : ic === 'shirt' ? <Shirt p={p} s={s} /> : ic === 'pad' ? <Pad p={p} s={s} /> : <Tv p={p} s={s} />;

const S3: React.FC<{at: number[]}> = ({at}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 — THE SPREAD" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {BR.map((b, i) => {
          const p = prog(f, at[i] - 6, 16);
          return <g key={i}>
            <path d={`M505 785 L${b.x} ${b.y}`} stroke={C.gold} strokeWidth={4} strokeDasharray="1" pathLength={1} strokeDashoffset={1 - p} fill="none" />
            <circle cx={b.x} cy={b.y} r={86} stroke={C.line} strokeWidth={3} fill="rgba(12,23,38,0.85)" opacity={p} />
            <g transform={`translate(${b.x} ${b.y - 6})`}><Icon ic={b.ic} p={prog(f, at[i], 18)} f={f} s={0.9} /></g>
          </g>;
        })}
        <Brick x={505 - 8} y={735} u={34} p={1} stroke={C.white} fill="rgba(244,241,234,0.08)" sw={3.5} />
      </svg>
      {BR.map((b, i) => (
        <div key={i} style={{position: 'absolute', left: b.x - 150, width: 300, top: b.y + (b.y < 800 ? -150 : 100), textAlign: 'center', fontFamily: MONO, fontSize: 25, letterSpacing: 4, color: C.gold, opacity: prog(f, at[i] + 4, 10)}}>{b.label}</div>
      ))}
    </AbsoluteFill>
  );
};

// S4 — complexity: one-off pieces multiply; each costs design, mould, shelf space
const S4: React.FC<{t2: number}> = ({t2}) => {
  const f = useCurrentFrame();
  const N = 42;
  const shown = Math.floor(interpolate(f, [0, 70], [3, N], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => t * t}));
  const steps = ['DESIGN', 'MAKE', 'STORE'];
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 — ONE-OFF PIECES" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: N}, (_, i) => {
          const x = 130 + (i % 6) * 130, y = 470 + Math.floor(i / 6) * 78;
          const on = i < shown;
          const k = on ? cl((f - i * 70 / N * Math.sqrt(i / N)) / 6) : 0;
          return <g key={i} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}><OddPiece seed={`op${i}`} s={0.9} stroke={i % 7 === 3 ? C.goldHi : C.white} /></g>;
        })}
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1035, display: 'flex', justifyContent: 'space-around'}}>
        {steps.map((s, i) => {
          const at = t2 + i * 11;
          const p = prog(f, at, 10);
          return <div key={s} style={{fontFamily: MONO, fontSize: 30, letterSpacing: 5, color: p > 0.5 ? C.goldHi : C.dim, border: `2px solid ${p > 0.5 ? C.gold : C.line}`, padding: '10px 18px', borderRadius: 6, transform: `translateY(${(1 - p) * 10}px)`, background: p > 0.5 ? 'rgba(212,175,106,0.1)' : 'transparent'}}>+{s}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// S5 — the loss: a bar plunges below zero and the number counts down
const S5: React.FC<{t2: number}> = ({t2}) => {
  const f = useCurrentFrame();
  const d = prog(f, t2 - 18, 36);
  const n = Math.round(1498 * d);
  const Z = 560;
  return (
    <AbsoluteFill>
      <Kicker text="2003 · PRE-TAX RESULT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={110} y1={Z} x2={900} y2={Z} stroke={C.white} strokeWidth={3} opacity={0.7} />
        <text x={120} y={Z - 16} fill={C.dim} fontFamily="JetBrains Mono" fontSize={22} letterSpacing={3}>0</text>
        {/* hatched pit */}
        <defs><pattern id="lh" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={16} stroke={C.gold} strokeWidth={3} opacity={0.5} /></pattern></defs>
        <rect x={210} y={Z} width={200} height={440 * d} fill="url(#lh)" stroke={C.goldHi} strokeWidth={4} />
        <rect x={600} y={Z - 60 * prog(f, 0, 16)} width={200} height={60 * prog(f, 0, 16)} fill="rgba(244,241,234,0.08)" stroke={C.white} strokeWidth={3} />
        <text x={700} y={Z - 80} fill={C.dim} fontFamily="JetBrains Mono" fontSize={22} letterSpacing={3} textAnchor="middle" opacity={prog(f, 6, 10)}>BREAK-EVEN</text>
      </svg>
      <div style={{position: 'absolute', left: 450, top: 760, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: C.goldHi, lineHeight: 1, opacity: cl(d * 3), textShadow: '0 0 30px rgba(212,175,106,0.45)'}}>−{(n / 1000).toFixed(n >= 1000 ? 2 : 2).replace(/0$/, '')}<span style={{fontSize: 60}}>bn</span></div>
      <div style={{position: 'absolute', left: 456, top: 880, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.gold, opacity: cl(d * 3)}}>DANISH KRONER</div>
      <div style={{position: 'absolute', left: 456, top: 925, fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: C.dim, opacity: prog(f, t2 + 30, 12)}}>A COMPANY RECORD</div>
      <Source at={10} text="2003 pre-tax result DKK −1,498m · LEGO Annual Report 2004 (6 Apr 2005)" />
    </AbsoluteFill>
  );
};

// S6 — the cut: same branch map, scissors snip each branch, one-off pieces shrink, the brick returns to centre
const S6: React.FC<{tName: number; tNo: number; tCut: number; tSold: number; tBack: number}> = ({tName, tNo, tCut, tSold, tBack}) => {
  const f = useCurrentFrame();
  const stamp = prog(f, tNo, 8);
  const back = prog(f, tBack, 26);
  const snipAt = [tSold, tCut + 16, tCut + 28, tCut + 40];
  return (
    <AbsoluteFill>
      <Kicker text="2004 · NEW CEO" at={0} />
      <div style={{position: 'absolute', left: COL.left, top: 390, fontFamily: MONO, fontSize: 28, letterSpacing: 4, color: C.white, opacity: prog(f, tName - 6, 12)}}>JØRGEN VIG KNUDSTORP</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {BR.map((b, i) => {
          const s = prog(f, snipAt[i], 14);
          const mx = (505 + b.x) / 2, my = (785 + b.y) / 2;
          const drift = s * 1;
          return <g key={i} opacity={(1 - 0.75 * s) * (1 - back * 0.6)}>
            <path d={`M505 785 L${mx} ${my}`} stroke={C.gold} strokeWidth={4} opacity={1 - s} />
            <g transform={`translate(${(b.x - 505) * 0.12 * drift} ${(b.y - 785) * 0.12 * drift + 40 * drift})`}>
              <path d={`M${mx} ${my} L${b.x} ${b.y}`} stroke={C.gold} strokeWidth={4} strokeDasharray="10 8" />
              <circle cx={b.x} cy={b.y} r={86} stroke={C.line} strokeWidth={3} fill="rgba(12,23,38,0.85)" />
              <g transform={`translate(${b.x} ${b.y - 6})`}><Icon ic={b.ic} p={1} f={f} s={0.9} /></g>
            </g>
            {/* scissors mark at the cut */}
            <g transform={`translate(${mx} ${my}) rotate(${Math.atan2(b.y - 785, b.x - 505) * 57.3 + 90})`} opacity={s > 0 && s < 1 ? 1 : s >= 1 ? 0.6 : 0} stroke={C.goldHi} strokeWidth={4} fill="none">
              <circle cx={-14} cy={22} r={9} /><circle cx={14} cy={22} r={9} />
              <path d={`M-8 14 L${10 - 10 * s} -24 M8 14 L${-10 + 10 * s} -24`} />
            </g>
          </g>;
        })}
        <g transform={`translate(${505 - 505 * (1 + back * 0.9) + 8 * back} ${785 - 785 * (1 + back * 0.9)}) scale(${1 + back * 0.9})`}>
          <Brick x={505 - 8} y={735} u={34} p={1} stroke={back > 0.5 ? C.goldHi : C.white} fill={back > 0.5 ? 'rgba(212,175,106,0.12)' : 'rgba(244,241,234,0.08)'} sw={3.5} glow={back > 0.5} />
        </g>
      </svg>
      {/* the parks tag */}
      <div style={{position: 'absolute', left: 70, top: 700, width: 340, textAlign: 'center', background: 'rgba(12,23,38,0.9)', padding: '6px 0', fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: C.goldHi, opacity: prog(f, tSold + 6, 10) * (1 - back)}}>70% STAKE SOLD · 2005</div>
      {/* the NO stamp */}
      <div style={{position: 'absolute', left: 600, top: 640, fontFamily: SANS, fontWeight: 800, fontSize: 150, color: C.goldHi, letterSpacing: 6, border: `8px solid ${C.goldHi}`, borderRadius: 14, padding: '0 26px', lineHeight: 1.15, transform: `rotate(-12deg) scale(${1.8 - 0.8 * stamp})`, opacity: stamp * (1 - prog(f, tCut - 6, 10)), textShadow: '0 0 30px rgba(212,175,106,0.5)'}}>NO</div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1085, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.goldHi, opacity: back}}>BACK TO THE BRICK</div>
      <Source at={tSold} text="Legoland: 70% stake sold to Blackstone, 2005 (Knowledge at Wharton, 2012)" />
    </AbsoluteFill>
  );
};

// S7 — back in profit: line crosses zero, 2004 → 2005
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 6, 40);
  const Z = 760;
  const pts: [number, number][] = [[180, Z + 250], [790, Z - 105]];
  const x = pts[0][0] + (pts[1][0] - pts[0][0]) * p, y = pts[0][1] + (pts[1][1] - pts[0][1]) * p;
  return (
    <AbsoluteFill>
      <Kicker text="PRE-TAX RESULT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={110} y1={Z} x2={900} y2={Z} stroke={C.white} strokeWidth={3} opacity={0.7} />
        <text x={880} y={Z - 14} fill={C.dim} fontFamily="JetBrains Mono" fontSize={22} textAnchor="end">0</text>
        <line x1={pts[0][0]} y1={pts[0][1]} x2={x} y2={y} stroke={C.goldHi} strokeWidth={7} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px rgba(243,223,169,0.6))'}} />
        <circle cx={pts[0][0]} cy={pts[0][1]} r={12} fill={C.white} />
        <circle cx={x} cy={y} r={14} fill={C.goldHi} opacity={p} />
        <circle cx={180 + 610 * 250 / 355} cy={Z} r={30 * prog(f, 26, 14)} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={1 - prog(f, 40, 20)} />
      </svg>
      <div style={{position: 'absolute', left: 140, top: pts[0][1] + 30, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: C.white}}>2004 · −DKK 1,688M</div>
      <div style={{position: 'absolute', left: 470, top: pts[1][1] - 130, fontFamily: SANS, fontWeight: 800, fontSize: 84, color: C.goldHi, opacity: prog(f, 36, 12), lineHeight: 1}}>+702M</div>
      <div style={{position: 'absolute', left: 476, top: pts[1][1] - 36, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: C.gold, opacity: prog(f, 36, 12)}}>2005 · DKK</div>
      <Source at={20} text="LEGO Group results release, 15 Feb 2006" />
    </AbsoluteFill>
  );
};

// S8 — 2025: the tower rebuilt, record profit counts up
const S8: React.FC<{t2: number}> = ({t2}) => {
  const f = useCurrentFrame();
  const n = interpolate(f, [t2 - 4, t2 + 26], [0, 16.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
  const bricks = 9;
  return (
    <AbsoluteFill>
      <Kicker text="LEGO · 2025" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={110} y1={1090} x2={900} y2={1090} stroke={C.line} strokeWidth={6} />
        {Array.from({length: bricks}, (_, i) => {
          const k = prog(f, i * 5, 12);
          const off = i % 2 ? 16 : -16;
          return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * -60})`}>
            <Brick x={640 + off} y={1000 - i * 48 - 50} u={30} p={1} stroke={i === bricks - 1 ? C.goldHi : C.gold} fill="rgba(212,175,106,0.09)" sw={3} glow={i === bricks - 1} />
          </g>;
        })}
      </svg>
      <div style={{position: 'absolute', left: COL.left, top: 430, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.gold}}>NET PROFIT</div>
      <div style={{position: 'absolute', left: COL.left, top: 470, fontFamily: SANS, fontWeight: 800, fontSize: 130, color: C.goldHi, lineHeight: 1, textShadow: '0 0 30px rgba(212,175,106,0.45)'}}>{n.toFixed(1)}<span style={{fontSize: 64}}>bn</span></div>
      <div style={{position: 'absolute', left: COL.left + 4, top: 610, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.gold}}>DANISH KRONER · RECORD</div>
      <div style={{position: 'absolute', left: COL.left, top: 760, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: C.dim, opacity: prog(f, t2 + 30, 12), lineHeight: 1.6}}>REVENUE<br /><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 54, color: C.white, letterSpacing: 0}}>DKK 83.5bn</span><br />+12% VS 2024</div>
      <Source at={14} text="LEGO Group annual results, 10 Mar 2026" />
    </AbsoluteFill>
  );
};

// S9 — payoff: MORE (a sprawl) vs LESS (one clean tower), then the wordmark
const S9: React.FC<{t2: number; end: number}> = ({t2, end}) => {
  const f = useCurrentFrame();
  const a = prog(f, 0, 18);
  const b = prog(f, t2 - 4, 18);
  const out = prog(f, end - 32, 16);
  return (
    <AbsoluteFill>
      <div style={{opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g opacity={(1 - 0.6 * b) * a}>
            {Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${150 + rnd(`mx${i}`) * 250} ${690 + rnd(`my${i}`) * 330}) rotate(${(rnd(`mr${i}`) - 0.5) * 70})`}><OddPiece seed={`pl${i}`} s={0.85} /></g>)}
          </g>
          {Array.from({length: 5}, (_, i) => {
            const k = prog(f, t2 - 4 + i * 4, 10);
            return <g key={i} opacity={k}><Brick x={700 + (i % 2 ? 14 : -14)} y={1000 - i * 44 - 40} u={28} p={1} stroke={C.goldHi} fill="rgba(212,175,106,0.12)" sw={3} glow={i === 4} /></g>;
          })}
          <line x1={110} y1={1060} x2={900} y2={1060} stroke={C.line} strokeWidth={5} />
        </svg>
        <div style={{position: 'absolute', left: 120, width: 360, top: 470, textAlign: 'center', fontFamily: SERIF, fontSize: 120, color: C.white, opacity: a * (1 - 0.5 * b), lineHeight: 1}}>
          <span style={{position: 'relative'}}>more<span style={{position: 'absolute', left: -10, right: -10, top: '55%', height: 6, background: C.goldHi, transform: `scaleX(${b})`, transformOrigin: 'left'}} /></span>
        </div>
        <div style={{position: 'absolute', left: 560, width: 360, top: 470, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 120, color: C.goldHi, opacity: b, lineHeight: 1, textShadow: '0 0 30px rgba(212,175,106,0.5)'}}>less</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}><Brick x={505 - 8} y={640} u={44} p={1} stroke={C.goldHi} fill="rgba(212,175,106,0.12)" sw={4} glow /></svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 860, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const LegoNearBroke: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cut = [0, L.L2.s - 6, L.L3.s - 6, L.L4.s - 6, L.L5.s - 6, L.L6.s - 6, L.L8.s - 6, L.L9.s - 6, L.L10.s - 6, durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tCash={WT('L1', 'cash')} />,
    <S2 t2={r(1, WT('L2', 'LEGO'))} />,
    <S3 at={[r(2, WT('L3', 'theme')), r(2, WT('L3', 'clothing')), r(2, WT('L3', 'video')), r(2, WT('L3', 'TV'))]} />,
    <S4 t2={r(3, WT('L4', 'design'))} />,
    <S5 t2={r(4, WT('L5', '1.5'))} />,
    <S6 tName={r(5, WT('L6', 'Jørgen'))} tNo={r(5, WT('L6', 'no.'))} tCut={r(5, WT('L7', 'cut'))} tSold={r(5, WT('L7', 'sold'))} tBack={r(5, WT('L7', 'back'))} />,
    <S7 />,
    <S8 t2={r(7, WT('L9', '16.7'))} />,
    <S9 t2={r(8, WT('L10', 'It'))} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [760, 780, 785, 700, 760, 785, 760, 760, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  // music bed ducks under the voice (0.08) and lifts in the gaps (0.11)
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.11 - 0.03 * speech(fr));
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
      <Audio src={staticFile('cb/lego-near-broke/vo.wav')} />
      <Audio src={staticFile('sfx/px_unsolved-story-documentary-music.mp3')} volume={music} />
      {cut.slice(1, 9).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={30} file="stamp.wav" vol={0.16} />
      <SFX at={WT('L4', 'design')} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L4', 'make')} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L4', 'store')} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L5', '1.5')} file="stamp.wav" vol={0.22} />
      <SFX at={WT('L6', 'no.')} file="stamp.wav" vol={0.25} />
      <SFX at={WT('L9', '16.7')} file="shimmer.wav" vol={0.2} />
      <SFX at={WT('L10', 'It')} file="cb_tick.wav" vol={0.18} />
    </AbsoluteFill>
  );
};
