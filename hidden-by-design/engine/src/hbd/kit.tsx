// Corporate Blueprint — reusable visual kit (brand: obsidian / navy / metallic gold, blueprint linework)
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, random, Easing} from 'remotion';

// Hidden by Design palette: ink on warm paper, one red accent
export const C = {
  paper: '#F3EDE2',
  paper2: '#EAE2D3',
  ink: '#1B1B1F',
  inkSoft: 'rgba(27,27,31,0.55)',
  line: 'rgba(27,27,31,0.18)',
  red: '#D23B2A',
  redSoft: 'rgba(210,59,42,0.14)',
  blue: '#2F5D8A',
};
export const SERIF = 'Fraunces, Georgia, serif';
export const SANS = 'Inter, system-ui, sans-serif';
export const MONO = '"Plex Mono", monospace';
// Content column: keep clear of the Shorts right-hand buttons (140 px) and the top/bottom UI.
export const COL = {left: 70, right: 940, cx: 505, top: 300, bottom: 1430};

const faces: [string, string, string, string][] = [
  ['Fraunces', 'fonts/fraunces-latin-600-normal.woff2', '600', 'normal'],
  ['Fraunces', 'fonts/fraunces-latin-600-italic.woff2', '600', 'italic'],
  ['Fraunces', 'fonts/fraunces-latin-400-italic.woff2', '400', 'italic'],
  ['Plex Mono', 'fonts/ibm-plex-mono-latin-500-normal.woff2', '500', 'normal'],
  ['Inter', 'fonts/inter-latin-500-normal.woff2', '500', 'normal'],
  ['Inter', 'fonts/inter-latin-600-normal.woff2', '600', 'normal'],
  ['Inter', 'fonts/inter-latin-700-normal.woff2', '700', 'normal'],
  ['Inter', 'fonts/inter-latin-800-normal.woff2', '800', 'normal'],
];
let loaded = false;
export const loadHbdFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('hbd-fonts');
  Promise.all(faces.map(([fam, file, weight, style]) => new FontFace(fam, `url(${staticFile(file)})`, {weight, style}).load().then((f) => document.fonts.add(f))))
    .then(() => continueRender(h), () => continueRender(h));
};

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const prog = (f: number, start: number, dur: number) => interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// Paper backdrop: warm paper, faint drafting grid (parallax), soft vignette, paper fibres
export const Backdrop: React.FC<{drift?: number; glow?: [number, number]}> = ({drift = 0.3, glow = [505, 760]}) => {
  const f = useCurrentFrame();
  const off = (f * drift) % 40;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at ${glow[0]}px ${glow[1]}px, #F8F3EA 0%, ${C.paper} 55%, ${C.paper2} 100%)`}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(rgba(27,27,31,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(27,27,31,0.05) 1px, transparent 1px)`, backgroundSize: '40px 40px', backgroundPosition: `${-off}px ${-off}px`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 60%, rgba(90,70,40,0.18) 100%)'}} />
    </AbsoluteFill>
  );
};

// Paper grain
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 3) % 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'multiply'}}>
        <filter id={`p${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={3} seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={1080} height={1920} filter={`url(#p${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Stroke "draw-on" helper props
export const draw = (p: number) => (p >= 0.999 ? {} : {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p});

export const Kicker: React.FC<{text: string; at: number; y?: number}> = ({text, at, y = 330}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 14);
  return (
    <div style={{position: 'absolute', left: COL.left, top: y, fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.red, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{width: 70 * p, height: 2, background: C.red}} />
      {text}
    </div>
  );
};

export const Source: React.FC<{text: string; at: number; y?: number}> = ({text, at, y = 1150}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 12);
  return <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: y, fontFamily: MONO, fontSize: 22, color: C.inkSoft, opacity: p * 0.9, letterSpacing: 1}}>{text}</div>;
};

// Word-synced captions: chunks of <=3 words, active word in gold
type W = {w: string; s: number; e: number};
export const Captions: React.FC<{words: W[]; y?: number}> = ({words, y = 1255}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const chunks: W[][] = [];
  let cur: W[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (cur.length >= 3 || /[.?!,:]$/.test(w.w)) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t >= c[0].s - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0].s - 0.05 : c[c.length - 1].e + 0.4));
  if (idx < 0) return null;
  const ch = chunks[idx];
  const pin = prog(f, Math.round((ch[0].s - 0.05) * fps), 5);
  return (
    <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 66, lineHeight: 1.15, color: C.ink, textShadow: '0 0 18px #F3EDE2, 0 0 6px #F3EDE2', opacity: pin, transform: `translateY(${(1 - pin) * 14}px)`}}>
      {ch.map((w, i) => (
        <span key={i} style={{color: t >= w.s - 0.03 && t < w.e + 0.08 ? C.red : C.ink}}>{w.w}{i < ch.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

// Counting number
export const useCount = (from: number, to: number, start: number, dur: number) => {
  const f = useCurrentFrame();
  return from + (to - from) * prog(f, start, dur);
};

export const fade = (f: number, a: number, b: number, inDur = 10, outDur = 10) =>
  Math.min(interpolate(f, [a, a + inDur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(f, [b - outDur, b], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

export const rnd = random;
