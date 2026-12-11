// Corporate Blueprint #014 — How Disney really makes money: the parks out-earn the movies
// (Disney Q4/FY2026 earnings release, Exhibit 99.1 to Form 8-K, 17 Nov 2026; fiscal year ended 3 Oct 2026 (53 weeks):
//  segment operating income Entertainment $5,443m, Sports $3,094m, Experiences $11,191m, total $19,728m;
//  "Disney Experiences set an all-time global guests record, up 5% for the full fiscal year (4% excluding the 53rd week)";
//  FY2027 outlook: "capital expenditures of approximately $9 billion ... to turbocharge growth at Disney Experiences")
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './disney-parks-profit.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const DISNEY_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const DIM = 'rgba(244,241,234,0.6)';
const FILL = 'rgba(19,35,58,0.95)';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (original, generic: no brand marks, no known characters or buildings) ----------
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 14, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={C.goldHi} stroke={C.goldLo} strokeWidth={2} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 1.15} fill={C.goldLo}>$</text>
  </g>
);
// film reel: x,y centre
const Reel: React.FC<{x: number; y: number; r?: number; rot?: number; col?: string; p?: number}> = ({x, y, r = 110, rot = 0, col = C.white, p = 1}) => (
  <g fill="none" strokeLinecap="round">
    <circle cx={x} cy={y} r={r} stroke={col} strokeWidth={4} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
    <circle cx={x} cy={y} r={r * 0.9} stroke={C.line} strokeWidth={2} opacity={p} />
    <g transform={`rotate(${rot} ${x} ${y})`} opacity={cl(p * 1.5 - 0.3)}>
      {Array.from({length: 5}, (_, i) => {
        const a = (i * 2 * Math.PI) / 5;
        return <circle key={i} cx={x + r * 0.55 * Math.cos(a)} cy={y + r * 0.55 * Math.sin(a)} r={r * 0.22} stroke={col} strokeWidth={3} />;
      })}
      <circle cx={x} cy={y} r={r * 0.12} stroke={col} strokeWidth={3} />
      <line x1={x} y1={y - r * 0.12} x2={x} y2={y - r * 0.25} stroke={col} strokeWidth={3} />
    </g>
  </g>
);
// Ferris wheel: x,y hub centre; legs reach `ground`
const Wheel: React.FC<{x: number; y: number; r?: number; rot?: number; col?: string; p?: number; ground: number}> = ({x, y, r = 200, rot = 0, col = C.gold, p = 1, ground}) => {
  const n = 10;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x - r * 0.55} ${ground} L${x} ${y} L${x + r * 0.55} ${ground}`} stroke={C.line} strokeWidth={5} {...draw(p)} />
      <line x1={x - r * 0.75} y1={ground} x2={x + r * 0.75} y2={ground} stroke={C.line} strokeWidth={4} opacity={p} />
      <circle cx={x} cy={y} r={r} stroke={col} strokeWidth={4} {...draw(p)} />
      <circle cx={x} cy={y} r={r * 0.82} stroke={col} strokeWidth={1.5} opacity={0.5 * p} />
      <g transform={`rotate(${rot} ${x} ${y})`} opacity={cl(p * 1.6 - 0.4)}>
        {Array.from({length: n}, (_, i) => {
          const a = (i * 2 * Math.PI) / n;
          return <line key={i} x1={x} y1={y} x2={x + r * Math.cos(a)} y2={y + r * Math.sin(a)} stroke={col} strokeWidth={1.8} opacity={0.7} />;
        })}
      </g>
      {Array.from({length: n}, (_, i) => {
        const a = (i * 2 * Math.PI) / n + (rot * Math.PI) / 180;
        const gx = x + r * Math.cos(a), gy = y + r * Math.sin(a);
        const o = cl(p * n - i);
        return (
          <g key={i} opacity={o}>
            <line x1={gx} y1={gy} x2={gx} y2={gy + r * 0.09} stroke={col} strokeWidth={2} />
            <rect x={gx - r * 0.08} y={gy + r * 0.09} width={r * 0.16} height={r * 0.12} rx={r * 0.03} stroke={col} strokeWidth={2.5} fill={FILL} />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={r * 0.07} stroke={col} strokeWidth={3} fill={FILL} opacity={p} />
    </g>
  );
};
// cruise ship: x centre, y waterline
const Ship: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = C.gold}) => (
  <g fill="none" stroke={col} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${x - 80 * s} ${y - 30 * s} L${x + 90 * s} ${y - 30 * s} L${x + 66 * s} ${y} L${x - 70 * s} ${y} Z`} fill={FILL} />
    <path d={`M${x - 60 * s} ${y - 30 * s} L${x - 60 * s} ${y - 52 * s} L${x + 58 * s} ${y - 52 * s} L${x + 58 * s} ${y - 30 * s}`} />
    <path d={`M${x - 40 * s} ${y - 52 * s} L${x - 40 * s} ${y - 70 * s} L${x + 30 * s} ${y - 70 * s} L${x + 30 * s} ${y - 52 * s}`} />
    <path d={`M${x + 4 * s} ${y - 70 * s} L${x + 8 * s} ${y - 92 * s} L${x + 26 * s} ${y - 92 * s} L${x + 24 * s} ${y - 70 * s}`} fill={C.goldLo} />
    {Array.from({length: 6}, (_, i) => <circle key={i} cx={x - 55 * s + i * 22 * s} cy={y - 15 * s} r={3.5 * s} fill={col} stroke="none" />)}
  </g>
);
// ticket: x,y top-left
const Ticket: React.FC<{x: number; y: number; w?: number; col?: string; rot?: number}> = ({x, y, w = 150, col = C.gold, rot = 0}) => {
  const h = w * 0.5, n = w * 0.07;
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} fill="none" stroke={col} strokeWidth={3}>
      <path d={`M${x} ${y} H${x + w} V${y + h / 2 - n} A${n} ${n} 0 0 0 ${x + w} ${y + h / 2 + n} V${y + h} H${x} V${y + h / 2 + n} A${n} ${n} 0 0 0 ${x} ${y + h / 2 - n} Z`} fill={FILL} />
      <line x1={x + w * 0.7} y1={y + 6} x2={x + w * 0.7} y2={y + h - 6} strokeDasharray="5 6" strokeWidth={2} />
      <text x={x + w * 0.35} y={y + h * 0.6} textAnchor="middle" fontFamily={MONO} fontSize={w * 0.11} fill={col} stroke="none" letterSpacing={2}>ADMIT</text>
    </g>
  );
};
// hotel: x centre, y bottom
const Hotel: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = C.gold}) => {
  const f = useCurrentFrame();
  return (
    <g fill="none" stroke={col} strokeWidth={3}>
      <rect x={x - 50 * s} y={y - 130 * s} width={100 * s} height={130 * s} fill={FILL} />
      {Array.from({length: 12}, (_, i) => {
        const cx = x - 34 * s + (i % 3) * 26 * s, cy = y - 116 * s + Math.floor(i / 3) * 26 * s;
        const lit = Math.sin(f / 9 + i * 2.1) > -0.2;
        return <rect key={i} x={cx} y={cy} width={16 * s} height={14 * s} fill={lit ? C.goldHi : 'none'} fillOpacity={0.7} strokeWidth={1.5} />;
      })}
    </g>
  );
};
// spinning top toy: x centre, y bottom
const Top: React.FC<{x: number; y: number; s?: number; col?: string; spin?: number}> = ({x, y, s = 1, col = C.gold, spin = 0}) => (
  <g fill="none" stroke={col} strokeWidth={3} strokeLinejoin="round" transform={`rotate(${4 * Math.sin(spin)} ${x} ${y})`}>
    <path d={`M${x} ${y} L${x - 50 * s} ${y - 50 * s} Q${x} ${y - 82 * s} ${x + 50 * s} ${y - 50 * s} Z`} fill={FILL} />
    <path d={`M${x - 36 * s + 20 * s * Math.sin(spin)} ${y - 55 * s} Q${x} ${y - 44 * s} ${x + 36 * s} ${y - 58 * s}`} strokeWidth={2} />
    <line x1={x} y1={y - 68 * s} x2={x} y2={y - 92 * s} strokeWidth={4} />
  </g>
);
// original character: a gold spark sprite (teardrop with eyes)
const Sprite: React.FC<{x: number; y: number; s?: number; p?: number; blink?: number}> = ({x, y, s = 1, p = 1, blink = 1}) => (
  <g strokeLinejoin="round" strokeLinecap="round" style={{filter: GLOW}}>
    <path d={`M${x} ${y - 95 * s} C ${x + 30 * s} ${y - 50 * s}, ${x + 62 * s} ${y - 20 * s}, ${x + 62 * s} ${y + 18 * s} A ${62 * s} ${62 * s} 0 0 1 ${x - 62 * s} ${y + 18 * s} C ${x - 62 * s} ${y - 20 * s}, ${x - 30 * s} ${y - 50 * s}, ${x} ${y - 95 * s} Z`}
      stroke={C.goldHi} strokeWidth={4} fill="rgba(212,175,106,0.22)" fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
    <g opacity={cl(p * 2 - 1)}>
      <ellipse cx={x - 20 * s} cy={y + 12 * s} rx={7 * s} ry={11 * s * blink} fill={C.goldHi} />
      <ellipse cx={x + 20 * s} cy={y + 12 * s} rx={7 * s} ry={11 * s * blink} fill={C.goldHi} />
      <path d={`M${x - 16 * s} ${y + 40 * s} Q${x} ${y + 52 * s} ${x + 16 * s} ${y + 40 * s}`} stroke={C.goldHi} strokeWidth={3.5} fill="none" />
    </g>
  </g>
);
const blinkAt = (f: number) => (f % 70 < 4 ? 0.15 : 1);

// ---------- scenes ----------
// S1 · hook: a small film reel beside a big Ferris wheel; "2×" already on screen
const S1: React.FC<{tMovies: number; tParks: number; tTwice: number}> = ({tMovies, tParks, tTwice}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.08 * Math.max(0, 1 - Math.abs(f - tTwice) / 9);
  const hiM = cl(1 - Math.abs(f - tMovies - 8) / 18), hiP = prog(f, tParks - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="DISNEY · FISCAL 2026" at={-20} />
      <div style={{position: 'absolute', left: 62, top: 380, fontFamily: SERIF, fontSize: 230, lineHeight: 1, color: C.goldHi, transform: `scale(${pop})`, transformOrigin: '10% 70%', textShadow: '0 0 30px rgba(243,223,169,0.35)'}}>2×</div>
      <Label x={330} y={470} w={600} align="left" size={26} color={C.goldHi} text={'THE PROFIT'} o={1} />
      <Label x={330} y={510} w={600} align="left" size={22} color={DIM} text={'PARKS VS. MOVIES'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={1080} x2={940} y2={1080} stroke={C.line} strokeWidth={4} />
        <g style={{filter: hiM > 0.2 ? 'drop-shadow(0 0 10px rgba(244,241,234,0.5))' : undefined}}>
          <Reel x={235} y={960} r={110} rot={f * 2.2} />
          <path d={`M235 1070 L235 1080`} stroke={C.white} strokeWidth={3} />
        </g>
        <g style={{filter: hiP > 0.3 ? GLOW : undefined}}>
          <Wheel x={665} y={835} r={215} rot={f * 0.45} ground={1080} col={hiP > 0.3 ? C.goldHi : C.gold} />
        </g>
      </svg>
      <Label x={60} y={1095} w={370} size={20} ls={3} color={C.white} text={'MOVIES · TV · STREAMING\n$5.4B'} o={1} />
      <Label x={470} y={1095} w={420} size={20} ls={3} color={C.goldHi} text={'PARKS · CRUISES · MERCH\n$11.2B'} o={1} />
      <Source text="SEGMENT OPERATING INCOME · FY ENDED 3 OCT 2026 · DISNEY Q4 FY26 RELEASE" at={-20} y={1180} />
    </AbsoluteFill>
  );
};

// Bar chart used by S2 and S3: the left (white) bar and the right (gold) bar
const BASE = 1050, H_MAX = 470;
const Chart: React.FC<{pL: number; pR: number; tIcons: number[]; right: boolean; pre: number}> = ({pL, pR, tIcons, right, pre}) => {
  const f = useCurrentFrame();
  const hL = (5443 / 11191) * H_MAX * pL, hR = H_MAX * pR;
  const icon = (i: number) => prog(f, tIcons[i] - 5, 10);
  const strip = (f * 2.4) % 60;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* film strip running across the top of the chart */}
        <g opacity={right ? 0.15 : 1}>
          <defs><clipPath id="fs"><rect x={70} y={440} width={870} height={70} /></clipPath></defs>
          <rect x={70} y={440} width={870} height={70} fill="rgba(19,35,58,0.9)" stroke={C.white} strokeWidth={2.5} />
          <g clipPath="url(#fs)">
            {Array.from({length: 17}, (_, i) => (
              <g key={i}>
                <rect x={60 + i * 60 - strip} y={446} width={14} height={9} rx={2} fill={C.white} opacity={0.7} />
                <rect x={60 + i * 60 - strip} y={495} width={14} height={9} rx={2} fill={C.white} opacity={0.7} />
                <rect x={78 + i * 60 - strip} y={460} width={36} height={30} stroke={C.line} strokeWidth={2} fill="none" />
              </g>
            ))}
          </g>
        </g>
        <line x1={70} y1={BASE} x2={940} y2={BASE} stroke={C.line} strokeWidth={4} />
        {/* left bar */}
        <rect x={150} y={BASE - Math.max(hL, 2)} width={250} height={Math.max(hL, 2)} fill="rgba(244,241,234,0.12)" stroke={C.white} strokeWidth={3} />
        {/* right bar: dashed placeholder, then gold */}
        <rect x={560} y={BASE - H_MAX} width={250} height={H_MAX} fill="none" stroke={C.line} strokeWidth={2.5} strokeDasharray="10 10" opacity={pre * (1 - pR)} />
        <rect x={560} y={BASE - Math.max(hR, 0)} width={250} height={Math.max(hR, 0)} fill="rgba(212,175,106,0.25)" stroke={C.goldHi} strokeWidth={3} style={{filter: pR > 0.5 ? GLOW : undefined}} />
        {/* icons: entertainment (left) */}
        {!right && (
          <g>
            <g opacity={icon(0)} transform={`translate(0 ${(1 - icon(0)) * 20})`}>
              {/* clapperboard */}
              <rect x={115} y={600} width={90} height={60} stroke={C.white} strokeWidth={3} fill={FILL} />
              <path d={`M115 600 L205 600 L205 582 L115 582 Z`} stroke={C.white} strokeWidth={3} fill={FILL} transform={`rotate(${-12 * (1 - prog(f, tIcons[0], 6))} 115 600)`} />
            </g>
            <g opacity={icon(1)} transform={`translate(0 ${(1 - icon(1)) * 20})`}>
              <rect x={232} y={590} width={86} height={62} rx={6} stroke={C.white} strokeWidth={3} fill={FILL} />
              <path d="M262 664 L288 664 M275 652 L275 664" stroke={C.white} strokeWidth={3} />
            </g>
            <g opacity={icon(2)} transform={`translate(0 ${(1 - icon(2)) * 20})`}>
              <circle cx={390} cy={622} r={34} stroke={C.white} strokeWidth={3} fill={FILL} />
              <path d="M380 606 L404 622 L380 638 Z" fill={C.white} />
            </g>
          </g>
        )}
        {right && (
          <g>
            <g opacity={icon(0)}><Wheel x={685} y={690} r={58} rot={f * 1.2} ground={770} col={C.goldHi} /></g>
            <g opacity={icon(1)} transform={`translate(0 ${3 * Math.sin(f / 8)})`}><Ship x={685} y={880} s={0.7} col={C.goldHi} /></g>
            <g opacity={icon(2)}><Top x={685} y={1030} s={0.8} col={C.goldHi} spin={f / 3} /></g>
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', left: 150, width: 250, top: BASE - hL - 96, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.white, opacity: cl(pL * 3 - 2)}}>$5.4B</div>
      <div style={{position: 'absolute', left: 540, width: 290, top: BASE - hR - 116, textAlign: 'center', fontFamily: SERIF, fontSize: 100, color: C.goldHi, opacity: cl(pR * 3 - 2), textShadow: '0 0 24px rgba(243,223,169,0.35)'}}>$11.2B</div>
      <Label x={110} y={BASE + 16} w={330} size={20} color={C.white} text={'ENTERTAINMENT\nFILMS · TV · STREAMING'} o={1} />
      <Label x={520} y={BASE + 16} w={330} size={20} color={C.goldHi} text={'EXPERIENCES\nPARKS · CRUISES · MERCH'} o={right ? 1 : 0.45} />
    </>
  );
};
const S2: React.FC<{tFilms: number; tTv: number; tStream: number; tBn: number}> = ({tFilms, tTv, tStream, tBn}) => {
  const f = useCurrentFrame();
  const pL = Math.max(prog(f, 0, 30) * 0.18, prog(f, tBn - 8, 22));
  return (
    <AbsoluteFill>
      <Kicker text="OPERATING INCOME · FY2026" at={-10} />
      <Chart pL={pL} pR={0} tIcons={[tFilms, tTv, tStream]} right={false} pre={prog(f, 0, 14)} />
      <Source text="FISCAL YEAR ENDED 3 OCT 2026 (53 WEEKS) · DISNEY Q4 FY26 EARNINGS RELEASE, 17 NOV 2026" at={6} y={1150} />
    </AbsoluteFill>
  );
};
const S3: React.FC<{tParks: number; tCruise: number; tMerch: number; tBn: number}> = ({tParks, tCruise, tMerch, tBn}) => {
  const f = useCurrentFrame();
  const pR = Math.max(prog(f, 0, 30) * 0.2, prog(f, tBn - 10, 24));
  const pX = prog(f, tBn + 14, 14);
  return (
    <AbsoluteFill>
      <Kicker text="OPERATING INCOME · FY2026" at={-30} />
      <Chart pL={1} pR={pR} tIcons={[tParks, tCruise, tMerch]} right pre={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M420 ${BASE - (5443 / 11191) * H_MAX} L470 ${BASE - (5443 / 11191) * H_MAX} M445 ${BASE - (5443 / 11191) * H_MAX} L445 ${BASE - H_MAX} M420 ${BASE - H_MAX} L540 ${BASE - H_MAX}`} stroke={C.gold} strokeWidth={2.5} fill="none" {...draw(pX)} />
      </svg>
      <Label x={405} y={BASE - H_MAX * 0.78} w={90} size={30} color={C.goldHi} font={SANS} weight={800} ls={0} text="2.1×" o={pX} />
      <Source text="DISNEY Q4 FY26 RELEASE · EXPERIENCES INCLUDES PARKS, RESORTS, CRUISES AND CONSUMER PRODUCTS" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S4 · a hit film creates a character — once: a cinema screen, the sprite steps out, a "MADE ONCE" stamp
const S4: React.FC<{tHit: number; tChar: number; tOnce: number}> = ({tHit, tChar, tOnce}) => {
  const f = useCurrentFrame();
  const pScr = Math.max(0.6, prog(f, -6, 14));
  const pC = prog(f, tChar - 10, 18);
  const out = prog(f, tChar - 4, 22);
  const stamp = prog(f, tOnce - 3, 8);
  const flick = 0.85 + 0.15 * Math.sin(f * 1.3);
  return (
    <AbsoluteFill>
      <Kicker text="THE SOURCE" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* projector beam */}
        <path d={`M505 1060 L190 520 L820 520 Z`} fill="rgba(243,223,169,0.06)" opacity={flick * pScr} />
        <rect x={150} y={430} width={710} height={420} rx={8} stroke={C.white} strokeWidth={4} fill="rgba(12,23,38,0.85)" {...draw(pScr)} fillOpacity={pScr} />
        {Array.from({length: 7}, (_, i) => <line key={i} x1={150} y1={460 + i * 60} x2={860} y2={460 + i * 60} stroke={C.line} strokeWidth={1} opacity={0.4} />)}
        <circle cx={505} cy={1080} r={26} stroke={C.white} strokeWidth={3} fill={FILL} />
        {/* the clapper snaps on "hit" */}
        <g opacity={cl(1 - out * 1.4) + 0.2}>
          <rect x={185} y={760} width={110} height={70} stroke={C.white} strokeWidth={3} fill={FILL} />
          <path d={`M185 760 L295 760 L295 738 L185 738 Z`} stroke={C.white} strokeWidth={3} fill={FILL} transform={`rotate(${-16 * (1 - prog(f, tHit, 5))} 185 760)`} />
        </g>
        {/* sprite steps out of the screen toward us */}
        <g transform={`translate(${505} ${interpolate(out, [0, 1], [660, 760])}) scale(${interpolate(out, [0, 1], [0.8, 1.45])}) translate(-505 -660)`}>
          <g opacity={0.3 * (1 - pC)} style={{filter: 'none'}}><path d={`M505 565 C 535 610, 567 640, 567 678 A 62 62 0 0 1 443 678 C 443 640, 475 610, 505 565 Z`} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-f} fill="none" /></g>
          <Sprite x={505} y={660} s={1} p={pC} blink={blinkAt(f)} />
        </g>
      </svg>
      <Label x={560} y={960} w={360} align="right" size={24} color={C.goldHi} text="1 NEW CHARACTER" o={out} />
      <div style={{position: 'absolute', left: 600, top: 470, width: 230, padding: '10px 0', border: `4px solid ${C.goldHi}`, color: C.goldHi, fontFamily: MONO, fontSize: 34, letterSpacing: 6, textAlign: 'center', opacity: stamp, transform: `rotate(-8deg) scale(${interpolate(stamp, [0, 1], [1.6, 1])})`}}>MADE ONCE</div>
      <Label x={70} y={1120} w={870} align="left" size={20} color={DIM} text="ILLUSTRATIVE CHARACTER · NOT A DISNEY CHARACTER" o={pScr} />
    </AbsoluteFill>
  );
};

// S5 · sold again and again: the sprite at the hub, a loop of ticket, hotel, ship, toy, each paying in
const S5: React.FC<{tAgain: number; tTix: number; tHotel: number; tCruise: number; tToys: number}> = ({tAgain, tTix, tHotel, tCruise, tToys}) => {
  const f = useCurrentFrame();
  const cx = 505, cy = 770, R = 270;
  const ring = Math.max(0.3, prog(f, tAgain - 10, 30));
  const nodes = [tTix, tHotel, tCruise, tToys];
  const ang = [-90, 0, 90, 180].map((a) => (a * Math.PI) / 180);
  const pn = (i: number) => Math.max(0.18, prog(f, nodes[i] - 6, 10));
  return (
    <AbsoluteFill>
      <Kicker text="SOLD AGAIN AND AGAIN" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} stroke={C.gold} strokeWidth={3} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 1.6} opacity={ring} />
        {/* arrowheads travelling around the loop */}
        {[0, 1, 2].map((i) => {
          const a = f / 22 + (i * 2 * Math.PI) / 3;
          const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
          return <path key={i} d="M-12 -10 L10 0 L-12 10" transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} stroke={C.goldHi} strokeWidth={4} fill="none" opacity={ring} />;
        })}
        <Sprite x={cx} y={cy + 10} s={0.95} blink={blinkAt(f + 20)} />
        {/* nodes */}
        {nodes.map((_, i) => {
          const x = cx + R * Math.cos(ang[i]), y = cy + R * Math.sin(ang[i]);
          const p = pn(i);
          const hot = cl(1 - Math.abs(f - nodes[i] - 6) / 20);
          return (
            <g key={i} opacity={p} transform={`translate(${x} ${y}) scale(${1 + 0.12 * hot}) translate(${-x} ${-y})`}>
              <circle cx={x} cy={y} r={78} fill={FILL} stroke={p > 0.5 ? C.goldHi : C.line} strokeWidth={3} />
              {i === 0 && <Ticket x={x - 58} y={y - 30} w={116} col={C.goldHi} rot={-8} />}
              {i === 1 && <Hotel x={x} y={y + 52} s={0.78} col={C.goldHi} />}
              {i === 2 && <g transform={`translate(0 ${3 * Math.sin(f / 8)})`}><Ship x={x} y={y + 28} s={0.7} col={C.goldHi} /></g>}
              {i === 3 && <Top x={x} y={y + 40} s={0.85} col={C.goldHi} spin={f / 3} />}
            </g>
          );
        })}
        {/* coins flowing from each lit node to the centre */}
        {nodes.map((t, i) => Array.from({length: 2}, (_, k) => {
          if (f < t) return null;
          const q = ((f - t) * 0.03 + k / 2) % 1;
          const x0 = cx + (R - 80) * Math.cos(ang[i]), y0 = cy + (R - 80) * Math.sin(ang[i]);
          const x = interpolate(q, [0, 1], [x0, cx]), y = interpolate(q, [0, 1], [y0, cy]);
          return <Coin key={`${i}${k}`} x={x} y={y} r={12} o={interpolate(q, [0, 0.15, 0.7, 0.85], [0, 1, 1, 0])} />;
        }))}
      </svg>
      <Label x={70} y={1135} w={870} size={22} color={C.white} text="TICKETS · HOTEL ROOMS · CRUISES · TOYS" o={pn(0)} />
    </AbsoluteFill>
  );
};

// S6 · record guests: a park gate, a stream of guests, a turnstile counter
const S6: React.FC<{tRecord: number; tUp: number}> = ({tRecord, tUp}) => {
  const f = useCurrentFrame();
  const pRec = Math.max(0.3, prog(f, tRecord - 8, 12));
  const pUp = prog(f, tUp - 4, 10);
  const gx = 505, gy = 1000;
  return (
    <AbsoluteFill>
      <Kicker text="GLOBAL GUESTS · FY2026" at={-10} />
      <div style={{position: 'absolute', left: 70, top: 400, fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: C.goldHi, opacity: pUp, transform: `translateY(${(1 - pUp) * 20}px)`, textShadow: '0 0 24px rgba(243,223,169,0.35)'}}>+5%</div>
      <Label x={330} y={440} w={600} align="left" size={30} color={C.goldHi} text="ALL-TIME RECORD" o={pRec} />
      <Label x={330} y={482} w={600} align="left" size={20} color={DIM} text={'53-WEEK YEAR · +4% WITHOUT THE EXTRA WEEK'} o={pRec} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={gy} x2={940} y2={gy} stroke={C.line} strokeWidth={4} />
        {/* gate: two pillars + arch */}
        <path d={`M${gx - 220} ${gy} L${gx - 220} ${gy - 260} M${gx + 220} ${gy} L${gx + 220} ${gy - 260} M${gx - 240} ${gy - 260} Q${gx} ${gy - 420} ${gx + 240} ${gy - 260}`} stroke={C.gold} strokeWidth={5} fill="none" {...draw(prog(f, -6, 16))} />
        {[-1, 1].map((s) => <rect key={s} x={gx + s * 220 - 22} y={gy - 290} width={44} height={30} stroke={C.gold} strokeWidth={3} fill={FILL} />)}
        {Array.from({length: 7}, (_, i) => <circle key={i} cx={gx - 150 + i * 50} cy={gy - 300 - 40 * Math.sin((i / 6) * Math.PI)} r={5} fill={C.goldHi} opacity={0.4 + 0.6 * (Math.sin(f / 5 + i) > 0 ? 1 : 0.2)} />)}
        {/* stream of guests walking through */}
        {Array.from({length: 26}, (_, i) => {
          const q = ((f * 0.012 + i / 26) % 1);
          const x = interpolate(q, [0, 1], [110, 900]);
          const lane = (i % 3) * 22;
          const y = gy - 20 - lane;
          const inside = x > gx;
          return (
            <g key={i} opacity={interpolate(q, [0, 0.06, 0.94, 1], [0, 1, 1, 0])}>
              <circle cx={x} cy={y - 34} r={9} fill={inside ? C.goldHi : C.white} opacity={0.85} />
              <rect x={x - 8} y={y - 24} width={16} height={24} rx={6} fill={inside ? C.goldHi : C.white} opacity={0.6} />
            </g>
          );
        })}
      </svg>
      <Source text="DISNEY Q4 FY26 EARNINGS RELEASE, 17 NOV 2026 · PARKS AND CRUISES, WORLDWIDE" at={0} y={1150} />
    </AbsoluteFill>
  );
};

// S7 · $9B planned: a crane draws a new coaster track on the construction grid
const S7: React.FC<{tBn: number; tParks: number}> = ({tBn, tParks}) => {
  const f = useCurrentFrame();
  const dur = Math.max(60, tParks + 30);
  const pTrack = prog(f, 0, dur);
  const pBn = Math.max(0.35, prog(f, tBn - 8, 14));
  const pP = prog(f, tParks - 6, 12);
  const track = 'M110 1040 L170 1040 C 240 1040, 260 700, 330 700 C 400 700, 410 940, 470 940 C 540 940, 540 800, 600 800 C 680 800, 690 1000, 760 1000 C 820 1000, 830 880, 900 880';
  const hookX = interpolate(pTrack, [0, 1], [300, 860]);
  return (
    <AbsoluteFill>
      <Kicker text="DISNEY OUTLOOK · FY2027" at={-10} />
      <div style={{position: 'absolute', left: 64, top: 390, fontFamily: SERIF, fontSize: 170, lineHeight: 1, color: C.goldHi, opacity: pBn, textShadow: '0 0 26px rgba(243,223,169,0.35)'}}>≈$9B</div>
      <Label x={420} y={420} w={520} align="left" size={24} color={C.white} text={'PLANNED CAPITAL\nSPENDING'} o={pBn} />
      <Label x={420} y={494} w={520} align="left" size={22} color={C.goldHi} text={'TO GROW DISNEY\nEXPERIENCES'} o={pP} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={1060} x2={940} y2={1060} stroke={C.line} strokeWidth={4} />
        {/* crane */}
        <path d="M150 1060 L150 600 M180 1060 L180 600 M150 600 L180 600" stroke={C.white} strokeWidth={3} fill="none" />
        {Array.from({length: 9}, (_, i) => <line key={i} x1={150} y1={1060 - i * 51} x2={180} y2={1060 - (i + 1) * 51} stroke={C.white} strokeWidth={1.5} opacity={0.6} />)}
        <path d="M100 600 L900 600 M120 600 L165 560 L900 600" stroke={C.white} strokeWidth={3} fill="none" />
        <rect x={hookX - 20} y={600} width={40} height={14} fill={C.white} />
        <line x1={hookX} y1={614} x2={hookX} y2={660 + 30 * Math.sin(f / 15)} stroke={C.white} strokeWidth={2} />
        <path d={`M${hookX - 8} ${660 + 30 * Math.sin(f / 15)} q8 14 16 0`} stroke={C.white} strokeWidth={3} fill="none" />
        {/* coaster track drawing on, with supports */}
        <path d={track} stroke={C.goldHi} strokeWidth={5} fill="none" {...draw(pTrack)} style={{filter: GLOW}} />
        <path d={track} stroke={C.gold} strokeWidth={2} fill="none" transform="translate(0 16)" {...draw(pTrack)} />
        {[250, 330, 410, 470, 540, 600, 690, 760, 830, 900].map((x, i) => {
          const tops = [870, 700, 800, 940, 860, 800, 900, 1000, 920, 880];
          return <line key={i} x1={x} y1={tops[i] + 18} x2={x} y2={1060} stroke={C.line} strokeWidth={3} opacity={cl(pTrack * 10 - i)} />;
        })}
      </svg>
      <Source text={'"CAPITAL EXPENDITURES OF APPROXIMATELY $9 BILLION" · FY2027 GUIDANCE, DISNEY RELEASE 17 NOV 2026'} at={0} y={1150} />
    </AbsoluteFill>
  );
};

// S8 · payoff: the film reel turns into an ad hoarding pointing at the wheel; the wheel takes the money
const S8: React.FC<{tAd: number; tPark: number; tProfit: number; end: number}> = ({tAd, tPark, tProfit, end}) => {
  const f = useCurrentFrame();
  const pAd = Math.max(0.4, prog(f, tAd - 8, 12));
  const pPark = Math.max(0.3, prog(f, tPark - 6, 12));
  const pPro = prog(f, tProfit - 6, 12);
  const out = prog(f, end - 34, 14);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE BLUEPRINT" at={-10} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <line x1={70} y1={1050} x2={940} y2={1050} stroke={C.line} strokeWidth={4} />
          {/* hoarding with the reel on it */}
          <rect x={90} y={620} width={300} height={200} rx={6} stroke={C.white} strokeWidth={4} fill={FILL} opacity={pAd} />
          <path d="M150 820 L150 1050 M330 820 L330 1050" stroke={C.white} strokeWidth={4} opacity={pAd} />
          <Reel x={185} y={720} r={62} rot={f * 2.5} p={pAd} />
          <text x={320} y={738} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={52} fill={C.white} opacity={pAd}>AD</text>
          {/* arrow: ad → park */}
          <path d="M400 720 C 470 690, 520 690, 560 720" stroke={C.gold} strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={-f * 1.4} fill="none" opacity={pPark} />
          <path d="M546 700 L566 724 L538 732" stroke={C.gold} strokeWidth={4} fill="none" opacity={pPark} />
          <g style={{filter: pPark > 0.5 ? GLOW : undefined}}>
            <Wheel x={735} y={830} r={185} rot={f * 0.5} ground={1050} col={pPark > 0.5 ? C.goldHi : C.gold} p={pPark} />
          </g>
          {Array.from({length: 5}, (_, k) => {
            const q = ((f * 0.025 + k / 5) % 1);
            return <Coin key={k} x={735 + 30 * Math.sin(k * 2.3)} y={interpolate(q, [0, 1], [600, 820])} r={13} o={pPro * interpolate(q, [0, 0.15, 0.8, 1], [0, 1, 1, 0])} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 70, top: 410, fontFamily: SERIF, fontSize: 120, lineHeight: 1, color: C.goldHi, opacity: pPro, textShadow: '0 0 24px rgba(243,223,169,0.35)'}}>57%</div>
        <Label x={300} y={420} w={640} align="left" size={22} color={C.white} text={"OF DISNEY'S SEGMENT\nOPERATING INCOME, FY2026"} o={pPro} />
        <Label x={300} y={484} w={640} align="left" size={18} color={DIM} text={'$11.2B ÷ $19.7B · OUR CALCULATION'} o={pPro} />
        <Label x={90} y={1066} w={300} size={20} color={C.white} text="THE MOVIE" o={pAd} />
        <Label x={590} y={1066} w={300} size={20} color={C.goldHi} text="THE PARK" o={pPark} />
        <Label x={70} y={1120} w={870} align="left" size={18} color={DIM} text="INTERPRETATION" o={pAd} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Wheel x={505} y={780} r={150} rot={f * 0.5} ground={950} col={C.goldHi} />
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 990, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const DisneyParksProfit: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tMovies={WT('L1', 'movies')} tParks={WT('L1', 'parks')} tTwice={WT('L1', 'twice')} />,
    <S2 tFilms={r(1, WT('L2', 'films'))} tTv={r(1, WT('L2', 'tv'))} tStream={r(1, WT('L2', 'streaming'))} tBn={r(1, WT('L2', '$5.4'))} />,
    <S3 tParks={r(2, WT('L3', 'parks'))} tCruise={r(2, WT('L3', 'cruises'))} tMerch={r(2, WT('L3', 'merch'))} tBn={r(2, WT('L3', '$11.2'))} />,
    <S4 tHit={r(3, WT('L4', 'hit'))} tChar={r(3, WT('L4', 'character'))} tOnce={r(3, WT('L4', 'once'))} />,
    <S5 tAgain={r(4, WT('L5', 'again'))} tTix={r(4, WT('L5', 'tickets'))} tHotel={r(4, WT('L5', 'hotel'))} tCruise={r(4, WT('L5', 'cruises'))} tToys={r(4, WT('L5', 'toys'))} />,
    <S6 tRecord={r(5, WT('L6', 'record'))} tUp={r(5, WT('L6', 'up'))} />,
    <S7 tBn={r(6, WT('L7', '$9'))} tParks={r(6, WT('L7', 'parks'))} />,
    <S8 tAd={r(7, WT('L8', 'ad'))} tPark={r(7, WT('L8', 'park'))} tProfit={r(7, WT('L8', 'profit'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [820, 760, 760, 700, 770, 820, 820, 800];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.04 * speech(fr));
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
      <Audio src={staticFile('cb/disney-parks-profit/vo.wav')} />
      <Audio src={staticFile('sfx/px_the-epic-dramatic-movie-score-short.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'twice')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', '$5.4')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', '$11.2')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L4', 'once')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L6', 'record')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L7', '$9')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L8', 'profit')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
