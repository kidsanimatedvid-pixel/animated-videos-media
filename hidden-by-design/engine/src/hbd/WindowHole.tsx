// Hidden by Design #001 — Why airplane windows have a tiny hole
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './window-hole.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadHbdFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const WINDOW_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const GLASS = 'rgba(120,170,210,0.16)';

// ---------- front view of a cabin window ----------
const WindowFront: React.FC<{p?: number; fog?: number; hole?: number; w?: number}> = ({p = 1, fog = 0, hole = 1, w = 440}) => {
  const f = useCurrentFrame();
  const h = w * 1.45;
  return (
    <svg width={w + 80} height={h + 80} viewBox={`-40 -40 ${w + 80} ${h + 80}`} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9EC3E0" stopOpacity="0.55" /><stop offset="1" stopColor="#E9DCC4" stopOpacity="0.5" /></linearGradient>
        <filter id="fogblur"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      {/* bezel */}
      <rect x={0} y={0} width={w} height={h} rx={w / 2} fill="#F7F2E8" stroke={C.ink} strokeWidth={10} {...draw(p)} />
      <rect x={48} y={60} width={w - 96} height={h - 120} rx={(w - 96) / 2} fill="url(#sky)" stroke={C.ink} strokeWidth={6} {...draw(Math.max(0, p * 1.4 - 0.3))} />
      {/* clouds drifting */}
      <g opacity={0.5 * Math.min(1, p * 2)} clipPath="none">
        {[0, 1].map((i) => <ellipse key={i} cx={((f * 0.6 + i * 180) % (w - 120)) + 60} cy={200 + i * 120} rx={60} ry={18} fill="#fff" />)}
      </g>
      {/* fog */}
      <g filter="url(#fogblur)" opacity={fog}>
        <ellipse cx={w * 0.38} cy={h * 0.62} rx={140} ry={95} fill="#C9D2D8" />
        <ellipse cx={w * 0.62} cy={h * 0.4} rx={120} ry={85} fill="#C9D2D8" />
      </g>
      <rect x={48} y={60} width={w - 96} height={h - 120} rx={(w - 96) / 2} fill="#FFFFFF" opacity={fog * 0.6} />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={70 + ((i * 53) % (w - 140))} cy={90 + ((i * 97) % (h - 180))} r={3 + (i % 3)} fill="#B8C4CC" opacity={fog * 0.8} />)}
      {/* the hole */}
      <circle cx={w / 2} cy={h - 150} r={7} fill={C.ink} opacity={hole} />
      <circle cx={w / 2} cy={h - 150} r={34 + Math.sin(f / 8) * 3} fill="none" stroke={C.red} strokeWidth={6} opacity={hole} />
    </svg>
  );
};

// ---------- side section through the three panes ----------
const Section: React.FC<{flow: number; equal: number; load: number; crack: number; mid?: number}> = ({flow, equal, load, crack, mid = 0}) => {
  const f = useCurrentFrame();
  const Y0 = 500, Y1 = 1070, HY = 890; // pane top/bottom, hole y
  const xi = 330, xm = 520, xo = 710; // inner, middle, outer pane x
  const parts = Array.from({length: 26}, (_, i) => {
    const t = ((f * 0.9 + rnd(`t${i}`) * 120) % 120) / 120;
    const into = i % 2 === 0 && flow > 0;
    // cabin air drifting; half of it threads through the hole into the gap
    if (into) {
      const k = Math.min(1, t * 1.4);
      const x = interpolate(k, [0, 0.55, 1], [120 + rnd(`x${i}`) * 150, xm, xm + 40 + rnd(`g${i}`) * 120]);
      const y = interpolate(k, [0, 0.55, 1], [600 + rnd(`y${i}`) * 450, HY, 620 + rnd(`h${i}`) * 420]);
      return {x, y, o: flow * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.9 + 0.2)};
    }
    return {x: 110 + rnd(`x${i}`) * 180 + Math.sin(f / 15 + i) * 12, y: 560 + rnd(`y${i}`) * 520 + Math.cos(f / 19 + i) * 12, o: 0.8};
  });
  const crackPath = 'M712 560 L732 640 L696 720 L740 800 L700 880 L734 960';
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <text x={110} y={Y0 - 30} fill={C.inkSoft} fontFamily={MONO} fontSize={24} letterSpacing={3}>CABIN</text>
      <text x={780} y={Y0 - 30} fill={C.inkSoft} fontFamily={MONO} fontSize={24} letterSpacing={3}>OUTSIDE</text>
      {/* gap tint */}
      <rect x={xm + 8} y={Y0} width={xo - xm - 16} height={Y1 - Y0} fill={C.redSoft} opacity={flow} />
      {/* panes */}
      <rect x={xi - 6} y={Y0 + 30} width={12} height={Y1 - Y0 - 60} rx={6} fill={C.inkSoft} />
      <rect x={xm - 12} y={Y0} width={24} height={HY - Y0 - 10} rx={8} fill={C.ink} />
      <rect x={xm - 12} y={HY + 10} width={24} height={Y1 - HY - 10} rx={8} fill={C.ink} />
      <rect x={xo - 14} y={Y0} width={28} height={Y1 - Y0} rx={8} fill={load > 0 ? C.red : C.ink} opacity={1 - crack * 0.55} />
      <path d={crackPath} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" {...draw(crack)} />
      <path d="M690 700 L760 690 M688 820 L752 840" fill="none" stroke={C.ink} strokeWidth={5} {...draw(Math.max(0, crack * 2 - 1))} />
      <g opacity={mid} stroke={C.red} strokeWidth={10} strokeLinecap="round" fill="none">
        {[580, 760, 1000].map((y) => <path key={y} d={`M${xm - 160 - Math.sin(f / 6) * 6} ${y} L${xm - 24} ${y} M${xm - 48} ${y - 20} L${xm - 24} ${y} L${xm - 48} ${y + 20}`} />)}
      </g>
      {/* labels */}
      <text x={xi} y={Y1 + 50} textAnchor="middle" fill={C.inkSoft} fontFamily={MONO} fontSize={22}>INNER</text>
      <text x={xm} y={Y1 + 50} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={22}>MIDDLE</text>
      <text x={xo} y={Y1 + 50} textAnchor="middle" fill={load > 0 ? C.red : C.ink} fontFamily={MONO} fontSize={22}>OUTER</text>
      <circle cx={xm} cy={HY} r={30} fill="none" stroke={C.red} strokeWidth={5} opacity={flow} />
      {/* air */}
      {parts.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={7} fill={C.blue} opacity={Math.max(0, q.o) * 0.75} />)}
      {/* equal arrows on both sides of the middle pane */}
      <g opacity={equal} stroke={C.red} strokeWidth={8} strokeLinecap="round" fill="none">
        {[620, 740, 1010].map((y) => <g key={y}><path d={`M${xm - 120} ${y} L${xm - 22} ${y} M${xm - 40} ${y - 16} L${xm - 22} ${y} L${xm - 40} ${y + 16}`} />
          <path d={`M${xm + 120} ${y} L${xm + 22} ${y} M${xm + 40} ${y - 16} L${xm + 22} ${y} L${xm + 40} ${y + 16}`} /></g>)}
      </g>
      {/* load on the outer pane */}
      <g opacity={load * (1 - crack)} stroke={C.red} strokeWidth={10} strokeLinecap="round" fill="none">
        {[580, 800, 1020].map((y) => <path key={y} d={`M${xo - 150 - Math.sin(f / 6) * 6} ${y} L${xo - 24} ${y} M${xo - 48} ${y - 20} L${xo - 24} ${y} L${xo - 48} ${y + 20}`} />)}
      </g>
    </svg>
  );
};

// ---------- scenes ----------
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 150], [1, 1.18]);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 — CABIN WINDOW" at={0} />
      <div style={{position: 'absolute', left: COL.cx - 260, top: 420, transform: `scale(${z})`, transformOrigin: '260px 560px'}}>
        <WindowFront />
      </div>
      <div style={{position: 'absolute', left: COL.cx + 150, top: 1010, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 58, color: C.red, opacity: 1, transform: `rotate(-4deg)`}}>← why?</div>
    </AbsoluteFill>
  );
};

const S2: React.FC<{l3: number}> = ({l3}) => {
  const f = useCurrentFrame();
  const sep = prog(f, 4, 30);
  const d = prog(f, l3, 14);
  const W = 230, H = 520, STEP = 190;
  const x0 = COL.cx - (W + 2 * STEP) / 2;
  const panes = [ // back to front
    {i: 2, label: 'OUTER', sub: 'outermost', hole: false, dim: 0, hl: d},
    {i: 1, label: 'MIDDLE', sub: 'has the hole', hole: true, dim: 0, hl: d},
    {i: 0, label: 'INNER', sub: 'scratch pane', hole: false, dim: d, hl: 0},
  ];
  const wob = Math.sin(f / 30) * 1.5;
  return (
    <AbsoluteFill>
      <Kicker text="THREE PANES" at={0} />
      {panes.map((q) => {
        const x = x0 + q.i * STEP * sep + STEP * (1 - sep);
        const y = 520 - q.i * 40 * sep;
        return (
          <React.Fragment key={q.label}>
            <div style={{position: 'absolute', left: x, top: y, width: W, height: H, borderRadius: W / 2, border: `8px solid ${q.hl > 0.5 ? C.red : C.ink}`, background: GLASS, opacity: 1 - q.dim * 0.65,
              transform: `skewY(${-14 + wob}deg)`, boxShadow: '0 20px 40px rgba(60,40,20,0.12)'}}>
              {q.hole ? <div style={{position: 'absolute', left: W / 2 - 12, top: H - 140, width: 16, height: 16, borderRadius: 8, background: C.ink, boxShadow: `0 0 0 12px ${C.redSoft}`}} /> : null}
            </div>
            <div style={{position: 'absolute', left: x + 10, top: 1110, width: STEP, fontFamily: MONO, fontSize: 24, letterSpacing: 2, color: q.hl > 0.5 ? C.red : C.ink, opacity: sep * (1 - q.dim * 0.6)}}>
              {q.label}<div style={{fontSize: 18, letterSpacing: 0, color: C.inkSoft}}>{q.sub}</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: COL.left, top: 400, fontFamily: MONO, fontSize: 22, color: C.inkSoft, opacity: sep}}>CABIN SIDE ←{'   '}→ OUTSIDE</div>
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 24);
  const CX = COL.cx, CY = 800, R = 300;
  const pulse = 1 + 0.06 * Math.sin(f / 7);
  return (
    <AbsoluteFill>
      <Kicker text="AT ~35,000 FT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={CX} cy={CY} r={R} fill="rgba(255,255,255,0.35)" stroke={C.ink} strokeWidth={10} {...draw(p)} />
        <line x1={CX - R + 30} y1={CY + 120} x2={CX + R - 30} y2={CY + 120} stroke={C.ink} strokeWidth={6} {...draw(p)} />
        {[-1, 1].map((s) => <rect key={s} x={CX + s * (R - 4) - 8} y={CY - 90} width={16} height={110} rx={8} fill={C.ink} opacity={p} />)}
        {Array.from({length: 10}, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
          const k = prog(f, 14 + i * 3, 18);
          const r0 = 70, r1 = (R - 40) * pulse;
          return <g key={i} opacity={k} stroke={C.red} strokeWidth={8} strokeLinecap="round">
            <line x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * (r0 + (r1 - r0) * k)} y2={CY + Math.sin(a) * (r0 + (r1 - r0) * k)} />
          </g>;
        })}
        <rect x={CX - 170} y={CY - 24} width={340} height={48} rx={24} fill={C.paper} stroke={C.ink} strokeWidth={3} opacity={p} />
        <text x={CX} y={CY + 9} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={24} letterSpacing={3} opacity={p}>PRESSURIZED CABIN</text>
        <text x={CX} y={CY + R + 80} textAnchor="middle" fill={C.inkSoft} fontFamily={MONO} fontSize={24} letterSpacing={3} opacity={p}>THIN AIR OUTSIDE</text>
      </svg>
    </AbsoluteFill>
  );
};

const S4: React.FC<{l6: number}> = ({l6}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Kicker text="THE BREATHER HOLE" at={0} />
      <Section flow={prog(f, 10, 20)} equal={prog(f, l6 + 10, 16)} load={prog(f, l6 + 70, 12)} crack={0} />
      <Source at={l6 + 80} y={1165} text={'"The outer pane is the primary structural window" — M. Moncur, GKN Aerospace (Gizmodo, 2015)'} />
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const c = prog(f, 40, 30);
  const tag = prog(f, 90, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE FAIL-SAFE" at={0} />
      <Section flow={1} equal={1 - c} load={1} crack={c} mid={prog(f, 70, 16)} />
      <div style={{position: 'absolute', left: 380, top: 440, padding: '6px 18px', border: `4px solid ${C.red}`, fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.red, opacity: tag, transform: `rotate(-6deg) scale(${1.4 - 0.4 * tag})`, background: C.paper}}>SPARE</div>
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  const fog = interpolate(f, [0, 40, 100, 140], [0, 0.9, 0.45, 0.6], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="SIDE JOB: MOISTURE" at={0} />
      <div style={{position: 'absolute', left: COL.cx - 260, top: 430}}><WindowFront fog={fog} /></div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 14}, (_, i) => {
          const t = ((f + rnd(`m${i}`) * 60) % 60) / 60;
          const sx = COL.cx - 120 + rnd(`mx${i}`) * 240, sy = 620 + rnd(`my${i}`) * 300;
          return <circle key={i} cx={sx + (COL.cx - sx) * t} cy={sy + (1050 - sy) * t} r={6} fill={C.blue} opacity={Math.sin(t * Math.PI) * 0.7} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const S7: React.FC<{end: number}> = ({end}) => {
  const f = useCurrentFrame();
  const out = prog(f, end - 36, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: COL.cx - 260, top: 420, transform: `scale(${interpolate(f, [0, 120], [1.12, 1])})`, transformOrigin: '260px 560px'}}><WindowFront /></div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1185, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.red, opacity: out}}>HIDDEN BY DESIGN</div>
    </AbsoluteFill>
  );
};

const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const WindowHole: React.FC = () => {
  loadHbdFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cut = [0, L.L2.s - 6, L.L4.s - 6, L.L5.s - 6, L.L7.s - 6, L.L8.s - 6, L.L9.s - 6, durationInFrames];
  const scenes = [<S1 />, <S2 l3={L.L3.s - cut[1]} />, <S3 />, <S4 l6={L.L6.s - cut[3]} />, <S5 />, <S6 />, <S7 end={durationInFrames - cut[6]} />];
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 0.14, 0.14, 0.02], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Backdrop />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.1}px)`}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('hbd/window-hole/vo.wav')} />
      <Audio src={staticFile('sfx/px_inspiration-piano-music.mp3')} startFrom={30} volume={music} />
      {cut.slice(1, 7).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.1} />)}
      <SFX at={L.L7.s + 40} file="cb_tick.wav" vol={0.3} />
    </AbsoluteFill>
  );
};
