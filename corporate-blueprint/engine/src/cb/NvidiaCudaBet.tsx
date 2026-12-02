// Corporate Blueprint #005 — NVIDIA's AI empire runs on software it made for scientists (CUDA, 2006)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './nvidia-cuda-bet.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const NVIDIA_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const x = ln.words.find((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontSize: size, letterSpacing: 4, color, opacity: o, lineHeight: 1.35}}>{text}</div>
);

// ---------- drawings (all original, generic hardware; no logos) ----------
// Generic 2006-era graphics card in side elevation: PCB, shroud, one blower fan, bracket, gold edge connector
const GpuCard: React.FC<{x: number; y: number; s?: number; p?: number; f: number; spin?: number}> = ({x, y, s = 1, p = 1, f, spin = 1}) => {
  const W = 600, H = 230;
  const a = (f * 9 * spin) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round" strokeLinecap="round">
      {/* bracket */}
      <path d={`M-30 -20 L0 -20 L0 ${H + 40} L-30 ${H + 40} Z`} stroke={C.line} strokeWidth={4} {...draw(p)} />
      {[30, 80, 130].map((yy) => <rect key={yy} x={-24} y={yy} width={18} height={34} rx={4} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />)}
      {/* PCB */}
      <rect x={0} y={0} width={W} height={H} rx={10} stroke={C.white} strokeWidth={4} fill="rgba(244,241,234,0.05)" {...draw(p)} />
      {/* shroud */}
      <path d={`M20 20 L${W - 20} 20 L${W - 20} ${H - 60} L20 ${H - 60} Z`} stroke={C.white} strokeWidth={3} opacity={cl(p * 2 - 0.7)} />
      {Array.from({length: 9}, (_, i) => <line key={i} x1={300 + i * 30} y1={36} x2={300 + i * 30} y2={H - 76} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.9)} />)}
      {/* fan */}
      <g transform={`translate(160 ${(H - 40) / 2})`} opacity={cl(p * 2 - 0.8)}>
        <circle r={72} stroke={C.gold} strokeWidth={4} />
        <g transform={`rotate(${a})`}>
          {Array.from({length: 7}, (_, i) => <path key={i} d="M0 0 Q 30 -18 60 -6" transform={`rotate(${i * 51.4})`} stroke={C.gold} strokeWidth={3} />)}
        </g>
        <circle r={14} stroke={C.goldHi} strokeWidth={3} fill={C.navy} />
      </g>
      {/* edge connector */}
      <g opacity={cl(p * 2 - 1)}>
        <path d={`M90 ${H} L90 ${H + 34} L540 ${H + 34} L540 ${H}`} stroke={C.gold} strokeWidth={3} />
        {Array.from({length: 30}, (_, i) => <line key={i} x1={100 + i * 14.6} y1={H + 6} x2={100 + i * 14.6} y2={H + 28} stroke={C.goldLo} strokeWidth={5} />)}
      </g>
    </g>
  );
};

// Chip die seen from above: a grid of cores; content per core comes from a render prop
const Die: React.FC<{cx: number; cy: number; n?: number; size?: number; p?: number; cell?: (i: number, j: number, x: number, y: number, c: number) => React.ReactNode}> = ({cx, cy, n = 8, size = 520, p = 1, cell}) => {
  const c = size / n;
  const x0 = cx - size / 2, y0 = cy - size / 2;
  return (
    <g>
      <rect x={x0 - 26} y={y0 - 26} width={size + 52} height={size + 52} rx={18} fill="rgba(12,23,38,0.8)" stroke={C.white} strokeWidth={4} {...draw(p)} />
      {Array.from({length: 4}, (_, side) => Array.from({length: 12}, (_, k) => {
        const t = (k + 0.5) / 12;
        const pts = [[x0 + t * size, y0 - 26, 0, -16], [x0 + size + 26, y0 + t * size, 16, 0], [x0 + t * size, y0 + size + 26, 0, 16], [x0 - 26, y0 + t * size, -16, 0]][side];
        return <line key={`${side}-${k}`} x1={pts[0]} y1={pts[1]} x2={pts[0] + pts[2]} y2={pts[1] + pts[3]} stroke={C.goldLo} strokeWidth={4} opacity={cl(p * 2 - 1)} />;
      }))}
      {Array.from({length: n * n}, (_, k) => {
        const i = k % n, j = Math.floor(k / n);
        const x = x0 + i * c, y = y0 + j * c;
        return <g key={k}>
          <rect x={x + 4} y={y + 4} width={c - 8} height={c - 8} rx={4} stroke={C.line} strokeWidth={2} fill="none" opacity={cl(p * 2 - 0.6)} />
          {cell ? cell(i, j, x, y, c) : null}
        </g>;
      })}
    </g>
  );
};

// Simple science glyphs (atom, helix, storm swirl)
const Atom: React.FC<{x: number; y: number; p: number; f: number}> = ({x, y, p, f}) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={C.white} strokeWidth={3.5}>
    {[0, 60, 120].map((r) => <ellipse key={r} rx={78} ry={28} transform={`rotate(${r + f * 0.6})`} {...draw(p)} />)}
    <circle r={10} fill={C.gold} stroke="none" opacity={p} />
  </g>
);
const Helix: React.FC<{x: number; y: number; p: number; f: number}> = ({x, y, p, f}) => {
  const ph = f / 12;
  const pa = Array.from({length: 41}, (_, i) => { const t = i / 40; return `${i ? 'L' : 'M'}${(Math.sin(t * 9 + ph) * 34).toFixed(1)} ${(t * 170 - 85).toFixed(1)}`; }).join(' ');
  const pb = Array.from({length: 41}, (_, i) => { const t = i / 40; return `${i ? 'L' : 'M'}${(-Math.sin(t * 9 + ph) * 34).toFixed(1)} ${(t * 170 - 85).toFixed(1)}`; }).join(' ');
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeWidth={3.5}>
      <path d={pa} stroke={C.white} {...draw(p)} />
      <path d={pb} stroke={C.gold} {...draw(p)} />
      {Array.from({length: 9}, (_, i) => { const t = (i + 0.5) / 9; const xx = Math.sin(t * 9 + ph) * 34; return <line key={i} x1={xx} y1={t * 170 - 85} x2={-xx} y2={t * 170 - 85} stroke={C.line} strokeWidth={3} opacity={p} />; })}
    </g>
  );
};
const Storm: React.FC<{x: number; y: number; p: number; f: number}> = ({x, y, p, f}) => {
  const pa = Array.from({length: 80}, (_, i) => { const t = i / 79; const r = 6 + t * 74; const a = t * 13 + f / 15; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * 0.8).toFixed(1)}`; }).join(' ');
  return <g transform={`translate(${x} ${y})`} fill="none"><path d={pa} stroke={C.white} strokeWidth={3.5} {...draw(p)} /></g>;
};

// ---------- scenes ----------
// S1 — hook: the 2006 card and "$115.8B / quarter" already on screen at frame 0; "for scientists ✓ / for AI ✗" tags land on the words
const S1: React.FC<{tSci: number; tAI: number}> = ({tSci, tAI}) => {
  const f = useCurrentFrame();
  const sci = prog(f, tSci, 12), ai = prog(f, tAI, 12);
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 05 · THE ACCIDENTAL EMPIRE" at={-14} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <GpuCard x={190} y={420} s={1.05} f={f} />
        {/* arrow from 2006 card to the number */}
        <path d={`M505 750 L505 ${800 + 10 * pulse}`} stroke={C.gold} strokeWidth={4} fill="none" />
        <path d={`M488 ${786 + 10 * pulse} L505 ${806 + 10 * pulse} L522 ${786 + 10 * pulse}`} stroke={C.gold} strokeWidth={4} fill="none" />
        {/* tags */}
        <g opacity={sci} transform={`translate(${(1 - sci) * -30} 0)`}>
          <rect x={110} y={1020} width={380} height={86} rx={12} fill="rgba(212,175,106,0.12)" stroke={C.goldHi} strokeWidth={3} style={{filter: GLOW}} />
        </g>
        <g opacity={ai} transform={`translate(${(1 - ai) * 30} 0)`}>
          <rect x={530} y={1020} width={380} height={86} rx={12} fill="rgba(244,241,234,0.04)" stroke={C.white} strokeWidth={3} />
          <line x1={620} y1={1063} x2={820} y2={1063} stroke={C.white} strokeWidth={4} {...draw(prog(f, tAI + 6, 10))} />
        </g>
      </svg>
      <Label x={130} y={712} w={300} text="2006" o={1} color={C.white} size={30} align="left" />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 820, textAlign: 'center', fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: C.goldHi, textShadow: '0 0 34px rgba(212,175,106,0.5)'}}>$115.8B</div>
      <Label x={COL.left} y={975} w={COL.right - COL.left} text="REVENUE IN ONE QUARTER · 2026" o={1} color={C.gold} size={26} />
      <Label x={110} y={1046} w={380} text="FOR SCIENTISTS" o={sci} color={C.goldHi} size={26} />
      <Label x={530} y={1046} w={380} text="FOR AI" o={ai} color={C.white} size={26} />
    </AbsoluteFill>
  );
};

// S2 — Nov 2006: the card on a store shelf, a monitor filling with game pixels
const S2: React.FC<{tGame: number; tCards: number}> = ({tGame, tCards}) => {
  const f = useCurrentFrame();
  const mon = prog(f, 0, 20);
  const shelf = prog(f, tCards - 6, 16);
  const N = 14, PX = 34;
  return (
    <AbsoluteFill>
      <Kicker text="NOVEMBER 2006" at={2} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* monitor */}
        <g fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round">
          <rect x={258} y={420} width={N * PX + 20} height={N * PX * 0.62 + 20} rx={14} {...draw(mon)} />
          <path d={`M455 ${430 + N * PX * 0.62 + 10} L440 760 L640 760 L625 ${430 + N * PX * 0.62 + 10}`} {...draw(mon)} />
        </g>
        {/* pixel landscape filling in, row by row */}
        {Array.from({length: N * 8}, (_, k) => {
          const i = k % N, j = Math.floor(k / N);
          const hill = 4.6 + Math.sin(i / 2.2) * 1.4;
          const isSun = (i - 10) ** 2 + (j - 1.6) ** 2 < 2.2;
          const ground = j > hill;
          const on = cl((f - 8 - (i + j * 2) * (tGame / 40)) / 6);
          const fill = isSun ? C.goldHi : ground ? 'rgba(212,175,106,0.55)' : 'rgba(43,68,102,0.55)';
          return <rect key={k} x={268 + i * PX} y={430 + j * (N * PX * 0.62 / 8)} width={PX - 3} height={N * PX * 0.62 / 8 - 3} fill={fill} opacity={on} />;
        })}
        {/* shelf with three boxed cards */}
        <g opacity={shelf} transform={`translate(0 ${(1 - shelf) * 30})`} fill="none" stroke={C.white} strokeWidth={3.5} strokeLinejoin="round">
          <line x1={110} y1={1080} x2={910} y2={1080} strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${150 + i * 250} 830)`}>
              <path d="M0 250 L0 20 L190 0 L190 230 Z" fill="rgba(244,241,234,0.05)" stroke={i === 1 ? C.goldHi : C.white} style={i === 1 ? {filter: GLOW} : undefined} />
              <circle cx={95} cy={110} r={46} stroke={i === 1 ? C.gold : C.line} />
              {Array.from({length: 5}, (_, b) => <path key={b} d="M0 0 Q 18 -10 36 -2" transform={`translate(95 110) rotate(${b * 72 + f * 4})`} stroke={i === 1 ? C.gold : C.line} strokeWidth={2.5} />)}
              <line x1={22} y1={196} x2={168} y2={186} stroke={C.line} />
            </g>
          ))}
        </g>
      </svg>
      <Label x={COL.left} y={780} w={COL.right - COL.left} text="PIXELS · GAMES" o={prog(f, tGame, 12)} color={C.gold} size={26} />
      <Source at={tCards} y={1110} text="GeForce 8800 GTX on shelves 8 Nov 2006: NVIDIA, 5 Nov 2026" />
    </AbsoluteFill>
  );
};

// S3 — CUDA: the cores of the chip flip from pixels to math
const S3: React.FC<{tCuda: number; tMath: number}> = ({tCuda, tMath}) => {
  const f = useCurrentFrame();
  const die = prog(f, 0, 22);
  const glyphs = ['×', '+', 'Σ', '÷', '√', 'π', '=', '∫'];
  return (
    <AbsoluteFill>
      <Kicker text="CUDA · ANNOUNCED NOV 2006" at={tCuda - 4} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Die cx={505} cy={760} n={8} size={500} p={die} cell={(i, j, x, y, c) => {
          const flip = cl((f - tMath + 6 - (i + j) * 1.6) / 8);
          const scan = (i + j) === Math.floor(f / 3) % 15 ? 1 : 0;
          return <g>
            <rect x={x + 6} y={y + 6} width={c - 12} height={c - 12} rx={4} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={scan * (1 - flip) * die} />
            <rect x={x + 10} y={y + 10} width={c - 20} height={c - 20} rx={3} fill={(i * 3 + j) % 4 === 0 ? 'rgba(212,175,106,0.5)' : 'rgba(43,68,102,0.6)'} opacity={die * (1 - flip)} />
            <text x={x + c / 2} y={y + c / 2 + 14} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={38} fill={(i + j) % 3 === 0 ? C.goldHi : C.white} opacity={flip}>{glyphs[(i * 5 + j * 3) % glyphs.length]}</text>
          </g>;
        }} />
      </svg>
      <Label x={COL.left} y={420} w={420} text="PIXELS →" o={die * (1 - prog(f, tMath, 12) * 0.6)} color={C.white} size={28} align="left" />
      <Label x={520} y={420} w={420} text="MATH" o={prog(f, tMath, 12)} color={C.goldHi} size={28} align="right" />
      <Source at={tCuda} y={1110} text="NVIDIA announced CUDA in Nov 2006: NVIDIA blog 'CUDA at 20', 16 Nov 2026" />
    </AbsoluteFill>
  );
};

// S4 — scientists: atom, helix and storm wired to the chip
const S4: React.FC<{tSci: number; tSim: number}> = ({tSci, tSim}) => {
  const f = useCurrentFrame();
  const chip = prog(f, 0, 14);
  const ic = [prog(f, tSci, 14), prog(f, tSci + 8, 14), prog(f, tSim, 14)];
  const nodes = [[220, 560], [505, 500], [790, 560]];
  return (
    <AbsoluteFill>
      <Kicker text="2006–2012 · SCIENCE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g fill="none" stroke={C.white} strokeWidth={4}>
          <rect x={385} y={860} width={240} height={160} rx={14} fill="rgba(12,23,38,0.8)" {...draw(chip)} />
          {Array.from({length: 16}, (_, k) => <rect key={k} x={403 + (k % 4) * 52} y={876 + Math.floor(k / 4) * 34} width={42} height={26} rx={3} stroke={C.gold} strokeWidth={2} opacity={chip * (0.4 + 0.6 * ((k + Math.floor(f / 5)) % 5 === 0 ? 1 : 0.3))} />)}
        </g>
        {nodes.map(([x, y], i) => {
          const p = ic[i];
          const t = ((f / 30 + i * 0.33) % 1);
          const sx = 505 + (x - 505) * 0.1, sy = 860;
          return <g key={i}>
            <path d={`M${x} ${y + 110} Q ${x} ${780} ${sx} ${sy}`} stroke={C.line} strokeWidth={3} fill="none" {...draw(p)} />
            <circle cx={x + (sx - x) * t} cy={y + 110 + (sy - y - 110) * t - Math.sin(t * Math.PI) * 30 * (i === 1 ? 0 : 1)} r={7} fill={C.goldHi} opacity={p * (1 - t)} />
          </g>;
        })}
        <Atom x={220} y={560} p={ic[0]} f={f} />
        <Helix x={505} y={500} p={ic[1]} f={f} />
        <Storm x={790} y={560} p={ic[2]} f={f} />
      </svg>
      <Label x={120} y={655} w={200} text="PHYSICS" o={ic[0]} color={C.gold} size={22} />
      <Label x={405} y={605} w={200} text="BIOLOGY" o={ic[1]} color={C.gold} size={22} />
      <Label x={690} y={655} w={200} text="CLIMATE" o={ic[2]} color={C.gold} size={22} />
      <Source at={tSci} y={1110} text="CUDA introduced to scientists at SC06: NVIDIA blog, 16 Nov 2026 · fields illustrative" />
    </AbsoluteFill>
  );
};

// S5 — 2012: AlexNet, a layered network powered by two cards
const S5: React.FC<{tNet: number; tTwo: number}> = ({tNet, tTwo}) => {
  const f = useCurrentFrame();
  const net = prog(f, 2, Math.max(30, tNet + 10));
  const two = prog(f, tTwo - 4, 14);
  const layers = [5, 7, 7, 5, 3];
  const LX = (li: number) => 170 + li * 170;
  const NY = (li: number, k: number) => 690 + (k - (layers[li] - 1) / 2) * 62;
  return (
    <AbsoluteFill>
      <Kicker text="2012 · TORONTO" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {layers.slice(0, -1).map((n, li) => Array.from({length: n}, (_, a) => Array.from({length: layers[li + 1]}, (_, b) => {
          const on = cl(net * 5 - li - 0.2);
          const hot = (a + b + li + Math.floor(f / 4)) % 9 === 0;
          return <line key={`${li}-${a}-${b}`} x1={LX(li)} y1={NY(li, a)} x2={LX(li + 1)} y2={NY(li + 1, b)} stroke={hot ? C.goldHi : C.line} strokeWidth={hot ? 2.5 : 1.5} opacity={on * (hot ? 0.9 : 0.6)} />;
        })))}
        {layers.map((n, li) => Array.from({length: n}, (_, k) => (
          <circle key={`${li}-${k}`} cx={LX(li)} cy={NY(li, k)} r={14} fill={C.navy} stroke={li === layers.length - 1 ? C.goldHi : C.white} strokeWidth={3} opacity={cl(net * 5 - li + 0.5)} />
        )))}
        {/* two cards powering it */}
        {[0, 1].map((i) => (
          <g key={i} opacity={two} transform={`translate(${250 + i * 300} ${1000 + (1 - two) * 30})`} fill="none" stroke={C.gold} strokeWidth={3.5}>
            <rect x={0} y={0} width={220} height={78} rx={8} fill="rgba(212,175,106,0.10)" style={{filter: GLOW}} />
            <circle cx={60} cy={39} r={26} />
            <path d={`M0 0 Q 10 -6 22 -1`} transform={`translate(60 39) rotate(${f * 12})`} />
            <path d={`M0 0 Q 10 -6 22 -1`} transform={`translate(60 39) rotate(${f * 12 + 120})`} />
            <path d={`M0 0 Q 10 -6 22 -1`} transform={`translate(60 39) rotate(${f * 12 + 240})`} />
            {Array.from({length: 5}, (_, k) => <line key={k} x1={110 + k * 20} y1={18} x2={110 + k * 20} y2={60} stroke={C.line} />)}
            <path d={`M110 0 L ${i ? 0 : 220} ${-80}`} stroke={C.goldLo} strokeDasharray="6 8" opacity={0.8} />
          </g>
        ))}
      </svg>
      <Label x={COL.left} y={445} w={COL.right - COL.left} text="ALEXNET · NEURAL NETWORK" o={net} color={C.white} size={28} />
      <Label x={COL.left} y={948} w={COL.right - COL.left} text="× 2 NVIDIA GTX 580" o={two} color={C.goldHi} size={28} />
      <Source at={tTwo} y={1110} text="Krizhevsky, Sutskever & Hinton, NIPS 2012: 5–6 days on two GTX 580 GPUs" />
    </AbsoluteFill>
  );
};

// S6 — ImageNet: a wall of labelled thumbnails, then the error bars
const S6: React.FC<{t15: number; t26: number}> = ({t15, t26}) => {
  const f = useCurrentFrame();
  const wall = prog(f, 0, 18);
  const b1 = prog(f, t15 - 4, 18), b2 = prog(f, t26 - 4, 18);
  const X = 260, W = 640, MAX = 30;
  return (
    <AbsoluteFill>
      <Kicker text="IMAGENET CHALLENGE · 2012" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 24}, (_, k) => {
          const i = k % 8, j = Math.floor(k / 8);
          const x = 100 + i * 104, y = 420 + j * 84;
          const ok = rnd(`ok${k}`) > 0.2;
          const o = cl(wall * 3 - (i + j) * 0.12);
          const shape = k % 4;
          return <g key={k} opacity={o * 0.9} fill="none" stroke="#5D7BA3" strokeWidth={2.5}>
            <rect x={x} y={y} width={90} height={70} rx={5} />
            {shape === 0 && <circle cx={x + 45} cy={y + 35} r={18} />}
            {shape === 1 && <path d={`M${x + 18} ${y + 52} L${x + 45} ${y + 18} L${x + 72} ${y + 52} Z`} />}
            {shape === 2 && <rect x={x + 22} y={y + 22} width={46} height={28} rx={4} />}
            {shape === 3 && <path d={`M${x + 16} ${y + 46} Q ${x + 45} ${y + 10} ${x + 74} ${y + 46}`} />}
            <path d={`M${x + 64} ${y + 8} l6 6 l10 -12`} stroke={ok ? C.gold : 'none'} strokeWidth={3} opacity={b1} />
          </g>;
        })}
        {/* bars: top-5 error, lower is better */}
        {[{p: b1, v: 15.3, y: 760, hi: true}, {p: b2, v: 26.2, y: 900, hi: false}].map((b, i) => (
          <g key={i}>
            <rect x={X} y={b.y} width={W} height={84} rx={8} fill="rgba(244,241,234,0.03)" stroke={C.line} strokeWidth={2} opacity={wall} />
            <rect x={X} y={b.y} width={W * (b.v / MAX) * b.p} height={84} rx={8} fill={b.hi ? 'rgba(212,175,106,0.45)' : 'rgba(244,241,234,0.12)'} stroke={b.hi ? C.goldHi : C.white} strokeWidth={3} style={b.hi ? {filter: GLOW} : undefined} />
          </g>
        ))}
      </svg>
      <Label x={COL.left} y={790} w={180} text="ALEXNET" o={b1} color={C.goldHi} size={24} align="left" />
      <Label x={COL.left} y={930} w={180} text="NO. 2" o={b2} color={C.white} size={24} align="left" />
      <div style={{position: 'absolute', left: X + W * (15.3 / MAX) * b1 + 18, top: 768, fontFamily: SANS, fontWeight: 800, fontSize: 60, color: C.goldHi, opacity: b1}}>{(15.3 * b1).toFixed(1)}%</div>
      <div style={{position: 'absolute', left: X + W * (26.2 / MAX) * b2 - 190, top: 908, width: 170, textAlign: 'right', fontFamily: SANS, fontWeight: 800, fontSize: 60, color: C.white, opacity: b2}}>{(26.2 * b2).toFixed(1)}%</div>
      <Label x={COL.left} y={1000} w={COL.right - COL.left} text="TOP-5 ERROR RATE · LOWER IS BETTER" o={b1} color={C.gold} size={22} />
      <Source at={t15} y={1110} text="ILSVRC-2012 test set: Krizhevsky et al., NIPS 2012" />
    </AbsoluteFill>
  );
};

// S7 — deep learning takes off: a tower built on a CUDA foundation slab; 11M+ developers
const S7: React.FC<{tOff: number; tCuda: number}> = ({tOff, tCuda}) => {
  const f = useCurrentFrame();
  const slab = prog(f, 0, 16);
  const floors = ['RESEARCH LABS', 'DEEP LEARNING', 'CLOUD AI', 'CHATBOTS'];
  return (
    <AbsoluteFill>
      <Kicker text="2012 → TODAY" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {floors.map((_, i) => {
          const p = prog(f, tOff - 6 + i * 9, 14);
          const w = 560 - i * 70;
          return <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * -60})`}>
            <rect x={505 - w / 2} y={880 - (i + 1) * 104} width={w} height={92} rx={8} fill="rgba(244,241,234,0.05)" stroke={C.white} strokeWidth={3.5} />
          </g>;
        })}
        <rect x={155} y={890} width={700} height={110} rx={10} fill="rgba(212,175,106,0.18)" stroke={C.goldHi} strokeWidth={4} style={{filter: GLOW}} {...draw(slab)} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={185 + i * 58} y1={1000} x2={165 + i * 58} y2={1030} stroke={C.goldLo} strokeWidth={3} opacity={slab} />)}
      </svg>
      {floors.map((t, i) => <Label key={t} x={205} y={880 - (i + 1) * 104 + 30} w={600} text={t} o={prog(f, tOff - 6 + i * 9, 14)} color={C.white} size={24} />)}
      <div style={{position: 'absolute', left: 155, width: 700, top: 908, textAlign: 'center', fontFamily: SERIF, fontSize: 70, lineHeight: 1, color: C.goldHi, opacity: slab}}>CUDA</div>
      <Label x={155} y={1040} w={700} text="11 MILLION+ DEVELOPERS" o={prog(f, tCuda, 14)} color={C.gold} size={26} />
      <Source at={tCuda} y={1110} text="'More than 11 million developers': NVIDIA blog, 16 Nov 2026" />
    </AbsoluteFill>
  );
};

// S8 — FY2007: one small stack of coins, the whole year
const S8: React.FC<{t3: number}> = ({t3}) => {
  const f = useCurrentFrame();
  const n = Math.round(6 * prog(f, 2, Math.max(20, t3 - 2)));
  const lab = prog(f, t3, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FY2007 · THE YEAR OF CUDA" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: n}, (_, i) => (
          <g key={i}>
            <ellipse cx={505} cy={960 - i * 30} rx={120} ry={34} fill={C.navy} stroke={C.gold} strokeWidth={4} />
            <path d={`M385 ${960 - i * 30} L385 ${972 - i * 30} M625 ${960 - i * 30} L625 ${972 - i * 30}`} stroke={C.gold} strokeWidth={4} />
          </g>
        ))}
        <path d="M200 1010 L810 1010" stroke={C.line} strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 470, textAlign: 'center', fontFamily: SERIF, fontSize: 170, lineHeight: 1, color: C.white, opacity: lab}}>$3.07B</div>
      <Label x={COL.left} y={650} w={COL.right - COL.left} text="REVENUE · WHOLE FISCAL YEAR 2007" o={lab} color={C.gold} size={26} />
      <Source at={t3} y={1110} text="FY2007 = year to 28 Jan 2007: NVIDIA results release, 13 Feb 2007 (SEC 8-K)" />
    </AbsoluteFill>
  );
};

// S9 — one quarter of 2026 against that whole year
const S9: React.FC<{tTot: number; tDC: number}> = ({tTot, tDC}) => {
  const f = useCurrentFrame();
  const tot = prog(f, 4, tTot + 4), dc = prog(f, tDC - 4, 22);
  const Y0 = 1020, H = 560, MAX = 115.8;
  const h = (v: number) => H * (v / MAX);
  return (
    <AbsoluteFill>
      <Kicker text="AUG–OCT 2026 · ONE QUARTER" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={110} y1={Y0} x2={910} y2={Y0} stroke={C.line} strokeWidth={3} />
        {/* FY2007 whole year */}
        <rect x={180} y={Y0 - h(3.07)} width={140} height={h(3.07)} fill="rgba(244,241,234,0.25)" stroke={C.white} strokeWidth={3} />
        {/* Q3 FY2027 */}
        <rect x={520} y={Y0 - h(115.8) * tot} width={260} height={h(115.8) * tot} rx={4} fill="rgba(244,241,234,0.06)" stroke={C.white} strokeWidth={3.5} />
        <rect x={526} y={Y0 - h(107.6) * dc} width={248} height={h(107.6) * dc} rx={3} fill="rgba(212,175,106,0.42)" stroke={C.goldHi} strokeWidth={3} style={{filter: GLOW}} />
      </svg>
      <Label x={110} y={Y0 + 14} w={280} text="FY2007 · 1 YEAR" o={1} color={C.white} size={22} />
      <Label x={120} y={Y0 - h(3.07) - 44} w={260} text="$3.07B" o={1} color={C.white} size={26} />
      <Label x={500} y={Y0 + 14} w={300} text="Q3 FY2027 · 3 MONTHS" o={tot} color={C.goldHi} size={22} />
      <div style={{position: 'absolute', left: 300, width: 220, top: Y0 - h(115.8) * tot - 6, textAlign: 'right', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, opacity: tot}}>${(115.8 * tot).toFixed(1)}B</div>
      <div style={{position: 'absolute', left: 536, width: 228, top: Y0 - h(107.6) * dc * 0.55, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.goldHi, opacity: dc}}>${(107.6 * dc).toFixed(1)}B</div>
      <div style={{position: 'absolute', left: 536, width: 228, top: Y0 - h(107.6) * dc * 0.55 + 58, textAlign: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.gold, opacity: dc}}>DATA CENTER</div>
      <Source at={tTot} y={1110} text="Quarter to 25 Oct 2026: NVIDIA Q3 FY2027 results, 17 Nov 2026" />
    </AbsoluteFill>
  );
};

// S10 — payoff: a door drawn in 2006 swings open, "AI" walks through; wordmark in the last second
const S10: React.FC<{tDoor: number; tWalk: number; end: number}> = ({tDoor, tWalk, end}) => {
  const f = useCurrentFrame();
  const frame = prog(f, 0, 20);
  const open = prog(f, tDoor - 4, 26);
  const walk = prog(f, tWalk - 10, 34);
  const out = prog(f, end - 32, 12);
  const DX = 360, DY = 470, DW = 290, DH = 560;
  const leafW = DW * Math.cos(open * 1.15);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgba(243,223,169,0.55)" />
              <stop offset="1" stopColor="rgba(243,223,169,0)" />
            </linearGradient>
          </defs>
          {/* light spilling out on the floor */}
          <path d={`M${DX} ${DY + DH} L${DX + DW} ${DY + DH} L${DX + DW + 200} ${DY + DH + 120} L${DX - 200} ${DY + DH + 120} Z`} fill="url(#beam)" opacity={open} />
          <rect x={DX} y={DY} width={DW} height={DH} fill="rgba(243,223,169,0.22)" opacity={open} style={{filter: 'blur(2px)'}} />
          {/* frame */}
          <path d={`M${DX - 16} ${DY + DH} L${DX - 16} ${DY - 16} L${DX + DW + 16} ${DY - 16} L${DX + DW + 16} ${DY + DH}`} stroke={C.gold} strokeWidth={6} fill="none" {...draw(frame)} />
          <line x1={150} y1={DY + DH} x2={860} y2={DY + DH} stroke={C.line} strokeWidth={3} />
          {/* door leaf, hinged on the left, swinging toward the viewer */}
          <path d={`M${DX} ${DY} L${DX + leafW} ${DY - 30 * open} L${DX + leafW} ${DY + DH + 30 * open} L${DX} ${DY + DH} Z`} fill={C.navy} stroke={C.white} strokeWidth={4} opacity={frame} />
          <circle cx={DX + leafW * 0.86} cy={DY + DH * 0.52} r={9} fill={C.gold} opacity={frame * (1 - open * 0.8)} />
          <text x={DX + leafW / 2} y={DY + DH * 0.3} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={4} fill={C.gold} opacity={frame * (1 - open)}>CUDA · 2006</text>
        </svg>
        {/* "AI" walking through the door toward us */}
        <div style={{position: 'absolute', left: DX + DW / 2 - 200, width: 400, top: DY + 170 + walk * 120, textAlign: 'center', fontFamily: SERIF, fontSize: 120 + walk * 110, lineHeight: 1, color: C.goldHi, opacity: cl(walk * 2), textShadow: '0 0 40px rgba(212,175,106,0.7)'}}>AI</div>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 360, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 60, color: C.white, opacity: prog(f, 4, 14)}}>it didn't predict AI —</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <GpuCard x={260} y={600} s={0.82} f={f} />
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 880, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const NvidiaCudaBet: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tSci={WT('L1', 'scientists')} tAI={WT('L1', 'AI.')} />,
    <S2 tGame={r(1, WT('L2', 'gaming'))} tCards={r(1, WT('L2', 'graphics'))} />,
    <S3 tCuda={r(2, WT('L3', 'CUDA'))} tMath={r(2, WT('L3', 'math'))} />,
    <S4 tSci={r(3, WT('L4', 'Scientists'))} tSim={r(3, WT('L4', 'simulations'))} />,
    <S5 tNet={r(4, WT('L5', 'neural'))} tTwo={r(4, WT('L5', 'two'))} />,
    <S6 t15={r(5, WT('L6', '15%'))} t26={r(5, WT('L6', '26%'))} />,
    <S7 tOff={r(6, WT('L7', 'takes'))} tCuda={r(6, WT('L7', 'CUDA'))} />,
    <S8 t3={r(7, WT('L8', '$3'))} />,
    <S9 tTot={r(8, WT('L9', '$115.8'))} tDC={r(8, WT('L9', '$107.6'))} />,
    <S10 tDoor={r(9, WT('L10', 'door'))} tWalk={r(9, WT('L10', 'walked'))} end={durationInFrames - cut[9]} />,
  ];
  const glowY = [760, 650, 760, 700, 690, 820, 700, 800, 760, 700];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.11 - 0.03 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.12}px) scale(${1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/nvidia-cuda-bet/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {cut.slice(1, 10).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'AI.')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', 'math')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', '15%')} file="stamp.wav" vol={0.2} />
      <SFX at={WT('L8', '$3')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L9', '$115.8')} file="shimmer.wav" vol={0.2} />
      <SFX at={WT('L10', 'door')} file="shimmer.wav" vol={0.18} />
    </AbsoluteFill>
  );
};
