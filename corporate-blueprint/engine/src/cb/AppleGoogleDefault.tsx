// Corporate Blueprint #016 — How Apple makes money from Google: the default search deal
// (U.S. v. Google LLC, No. 20-cv-3010 (APM), Memorandum Opinion, D.D.C., 5 Aug 2024 (ECF 1033):
//  ¶294 ISA requires Google as Safari's default on all Apple devices; ¶296 Google receives almost 95% of
//  general search queries on iPhones (only 5.1% on another engine); ¶298 Google pays Apple a (redacted) % of
//  its ad revenue on Safari; ¶299 2022 payment an estimated $20 billion (worldwide), nearly double 2020, when it
//  equalled 17.5% of Apple's operating profit; ¶302 / p.103 Apple has not built its own engine.
//  Remedies Mem. Op., 2 Sept 2025 (ECF 1436, pp. 3-4): payments not barred, no exclusive contracts; final judgment
//  5 Dec 2025; Google appealed Jan 2026, DOJ and states cross-appealed Feb 2026 (9to5Mac 3 Feb 2026).)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './apple-google-default.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const AGD_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%'-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const WGLOW = 'drop-shadow(0 0 10px rgba(244,241,234,0.45))';
const DIM = 'rgba(244,241,234,0.6)';
const FILL = 'rgba(19,35,58,0.95)';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; s?: number}> = ({x, y, text, o, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : '50% 60%', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const pulse = (f: number, at: number) => 1 + 0.07 * Math.max(0, 1 - Math.abs(f - at) / 9);

// ---------- drawings (original and generic: no brand marks, no real app screens) ----------
// a plain smartphone: x,y top-left; typed = how many characters of the query show
const Phone: React.FC<{x: number; y: number; w?: number; h?: number; p?: number; col?: string; query?: string; typed?: number; screen?: React.ReactNode}> = ({x, y, w = 300, h = 560, p = 1, col = C.white, query = '', typed = 0, screen}) => {
  const f = useCurrentFrame();
  const o = cl(p * 2 - 1);
  const shown = query.slice(0, Math.floor(typed));
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fill="none">
      <rect x={x} y={y} width={w} height={h} rx={w * 0.14} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4.5} {...draw(p)} />
      <rect x={x + w * 0.06} y={y + w * 0.08} width={w * 0.88} height={h - w * 0.16} rx={w * 0.09} stroke={col} strokeWidth={1.5} opacity={0.35 * o} />
      <line x1={x + w * 0.38} y1={y + w * 0.05} x2={x + w * 0.62} y2={y + w * 0.05} stroke={col} strokeWidth={5} opacity={o} />
      {query !== '' && (
        <g opacity={o}>
          <rect x={x + w * 0.11} y={y + h * 0.12} width={w * 0.78} height={h * 0.085} rx={h * 0.042} stroke={C.gold} strokeWidth={3} />
          <circle cx={x + w * 0.2} cy={y + h * 0.16} r={w * 0.032} stroke={C.gold} strokeWidth={2.5} />
          <line x1={x + w * 0.222} y1={y + h * 0.172} x2={x + w * 0.245} y2={y + h * 0.188} stroke={C.gold} strokeWidth={2.5} />
          <text x={x + w * 0.28} y={y + h * 0.173} fontFamily={MONO} fontSize={w * 0.062} fill={col} stroke="none">{shown}{f % 20 < 10 ? '|' : ''}</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={x + w * 0.11} y={y + h * (0.27 + i * 0.13)} width={w * 0.78} height={h * 0.09} rx={8} stroke={col} strokeWidth={1.5} opacity={0.3} />)}
        </g>
      )}
      {screen}
    </g>
  );
};
// a company as a plain labelled block (name in text only)
const Block: React.FC<{x: number; y: number; w?: number; h?: number; name: string; p?: number; col?: string; glow?: boolean}> = ({x, y, w = 280, h = 110, name, p = 1, col = C.white, glow = false}) => (
  <g style={{filter: glow ? GLOW : undefined}}>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} {...draw(p)} />
    <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={6} fill="none" stroke={col} strokeWidth={1.2} opacity={0.4 * cl(p * 2 - 1)} />
    <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fontFamily={MONO} fontSize={Math.min(36, w * 0.13)} letterSpacing={w < 220 ? 4 : 8} fill={col} opacity={cl(p * 2 - 1)}>{name}</text>
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; col?: string}> = ({x, y, r = 16, o = 1, col = C.goldHi}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={col} stroke={C.goldLo} strokeWidth={2} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 1.15} fill={C.goldLo}>$</text>
  </g>
);
// things flowing along a quadratic path a -> b with control c
const Flow: React.FC<{a: [number, number]; b: [number, number]; c: [number, number]; n?: number; speed?: number; o?: number; kind?: 'coin' | 'dot'; r?: number; seed?: number}> = ({a, b, c, n = 5, speed = 0.025, o = 1, kind = 'coin', r = 14, seed = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({length: n}, (_, k) => {
        const q = (f * speed + k / n + seed) % 1;
        const x = (1 - q) * (1 - q) * a[0] + 2 * (1 - q) * q * c[0] + q * q * b[0];
        const y = (1 - q) * (1 - q) * a[1] + 2 * (1 - q) * q * c[1] + q * q * b[1];
        const oo = o * interpolate(q, [0, 0.12, 0.85, 1], [0, 1, 1, 0]);
        return kind === 'coin' ? <Coin key={k} x={x} y={y} r={r} o={oo} /> : <circle key={k} cx={x} cy={y} r={r * 0.5} fill={C.white} opacity={oo * 0.85} />;
      })}
    </g>
  );
};
// magnifying glass icon: x,y centre
const Glass: React.FC<{x: number; y: number; s?: number; col?: string; o?: number; fillO?: number}> = ({x, y, s = 1, col = C.white, o = 1, fillO = 0}) => (
  <g opacity={o} fill="none" stroke={col} strokeLinecap="round">
    <circle cx={x - 8 * s} cy={y - 8 * s} r={26 * s} strokeWidth={5 * s} fill={col} fillOpacity={fillO} />
    <line x1={x + 11 * s} y1={y + 11 * s} x2={x + 32 * s} y2={y + 32 * s} strokeWidth={8 * s} />
  </g>
);
// classical court facade: x centre, y bottom
const Court: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => {
  const w = 300 * s, h = 210 * s;
  const o = cl(p * 2 - 1);
  return (
    <g fill="none" stroke={col} strokeLinejoin="round">
      <path d={`M${x - w / 2 - 20 * s} ${y - h} L${x} ${y - h - 80 * s} L${x + w / 2 + 20 * s} ${y - h} Z`} strokeWidth={4} fill={FILL} {...draw(p)} />
      {Array.from({length: 5}, (_, i) => <rect key={i} x={x - w / 2 + 12 * s + i * (w - 24 * s) / 4.6} y={y - h + 14 * s} width={26 * s} height={h - 40 * s} strokeWidth={3} opacity={o} />)}
      <path d={`M${x - w / 2 - 30 * s} ${y - 12 * s} H${x + w / 2 + 30 * s} M${x - w / 2 - 40 * s} ${y} H${x + w / 2 + 40 * s}`} strokeWidth={4} opacity={o} />
      <path d={`M${x - w / 2 - 20 * s} ${y - h + 4 * s} H${x + w / 2 + 20 * s}`} strokeWidth={4} opacity={o} />
    </g>
  );
};
const Ring: React.FC<{x: number; y: number; rx: number; ry: number; p: number}> = ({x, y, rx, ry, p}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={C.goldHi} strokeWidth={4} transform={`rotate(-8 ${x} ${y})`} {...draw(p)} style={{filter: GLOW}} />
);

// ---------- scenes ----------
// S1 · hook: you search on a phone, the search company pays the phone company
const S1: React.FC<{tPays: number; tApple: number}> = ({tPays, tApple}) => {
  const f = useCurrentFrame();
  const ring = prog(f, tPays - 3, 16);
  const hi = prog(f, tApple - 4, 10);
  return (
    <AbsoluteFill>
      <Kicker text="U.S. v. GOOGLE · COURT RECORD" at={-20} />
      <Big x={66} y={392} text="$20B" o={1} size={140} s={pulse(f, tPays)} />
      <Label x={530} y={404} w={410} align="left" size={24} color={C.white} text={'PAID BY GOOGLE\nTO APPLE · IN 2022'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g style={{filter: WGLOW}} transform={`rotate(${-3 + 1.5 * Math.sin(f / 30)} 260 860)`}>
          <Phone x={110} y={590} w={300} h={540} query="how do..." typed={3 + ((f / 3) % 9)} />
        </g>
        <Block x={560} y={600} name="GOOGLE" />
        <Block x={560} y={930} name="APPLE" col={hi > 0.3 ? C.goldHi : C.gold} glow={hi > 0.3} />
        {/* the query goes out, money comes back */}
        <path d="M400 670 Q480 600 560 650" stroke={C.white} strokeWidth={2} strokeDasharray="6 8" fill="none" opacity={0.5} />
        <Flow a={[400, 670]} c={[480, 600]} b={[560, 650]} kind="dot" n={4} speed={0.03} r={16} />
        <path d="M840 715 Q920 830 840 980" stroke={C.gold} strokeWidth={2} strokeDasharray="6 8" fill="none" opacity={0.6} />
        <Flow a={[845, 715]} c={[925, 840]} b={[845, 985]} n={5} speed={0.028} r={15} />
        <Ring x={700} y={985} rx={175} ry={78} p={ring} />
      </svg>
      <Label x={560} y={725} w={280} size={18} ls={3} color={DIM} text={'YOUR SEARCH'} o={1} />
      <Label x={560} y={1070} w={280} size={18} ls={3} color={C.gold} text={'A CUT OF THE AD MONEY'} o={1} />
      <Source text="MEM. OP., U.S. v. GOOGLE (D.D.C., 5 AUG 2024) ¶299" at={-20} y={1165} />
    </AbsoluteFill>
  );
};

// S2 · about $20 billion in 2022: twenty $1B bars stack up beside the court
const S2: React.FC<{t2022: number; tCourt: number; t20: number; tBn: number}> = ({t2022, tCourt, t20, tBn}) => {
  const f = useCurrentFrame();
  const pC = prog(f, tCourt - 14, 22);
  const big = prog(f, t20 - 4, 10);
  const yr = prog(f, t2022 - 6, 12);
  const note = prog(f, tBn + 6, 14);
  // bars land one by one across the whole line (no empty beat), the last on "$20"
  const span = Math.max(20, t20 - 2);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · ONE YEAR'S PAYMENT" at={-10} />
      <Big x={70} y={400} text="≈$20B" o={big} size={140} s={pulse(f, t20)} />
      <Label x={590} y={410} w={350} align="left" size={24} color={C.white} text={'2022 · ESTIMATED\nWORLDWIDE'} o={yr} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Court x={760} y={1060} s={0.9} p={pC} />
        <line x1={70} y1={1062} x2={940} y2={1062} stroke={C.line} strokeWidth={4} />
        {Array.from({length: 20}, (_, i) => {
          const land = prog(f, (i / 20) * span - 6, 9);
          const col = i % 2, row = Math.floor(i / 2);
          const bx = 120 + col * 200, by = 1036 - row * 46;
          return (
            <g key={i} opacity={land} transform={`translate(0 ${(1 - land) * -80})`}>
              <path d={`M${bx} ${by + 20} L${bx + 22} ${by - 18} H${bx + 158} L${bx + 180} ${by + 20} Z`} fill="rgba(212,175,106,0.28)" stroke={C.goldHi} strokeWidth={2.5} />
              <text x={bx + 90} y={by + 13} textAnchor="middle" fontFamily={MONO} fontSize={18} fill={C.goldHi}>$1B</text>
            </g>
          );
        })}
      </svg>
      <Label x={560} y={1075} w={400} size={20} ls={3} color={C.white} text={'FEDERAL COURT\nFINDING ¶299'} o={pC} />
      <Label x={70} y={1075} w={440} size={20} ls={2} color={C.gold} text={'NEARLY 2× THE\n2020 PAYMENT'} o={note} />
      <Source text="MEM. OP. ¶299 · BLOOMBERG VIA MACRUMORS, 1 MAY 2024" at={0} y={1165} />
    </AbsoluteFill>
  );
};

// S3 · one setting: a settings row with the default already ticked
const S3: React.FC<{tSetting: number; tSafari: number; tDefault: number}> = ({tSetting, tSafari, tDefault}) => {
  const f = useCurrentFrame();
  const pP = prog(f, -8, 24);
  const row = prog(f, Math.min(tSetting - 6, 6), 12);
  const open = prog(f, tSafari - 4, 16);
  const tick = prog(f, tDefault - 4, 12);
  const opts = ['GOOGLE', 'OTHER ENGINE', 'OTHER ENGINE', 'OTHER ENGINE'];
  const X = 110, W = 780;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · ONE SETTING" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={X - 30} y={420} width={W + 60} height={650} rx={28} fill={FILL} stroke={C.white} strokeWidth={4} {...draw(pP)} />
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={cl(pP * 2 - 1) * 0.5}>
            <rect x={X} y={460 + i * 78} width={W} height={60} rx={10} stroke={C.white} strokeWidth={1.5} fill="none" />
            <rect x={X + W - 110} y={475 + i * 78} width={80} height={32} rx={16} stroke={C.white} strokeWidth={2} fill="none" />
            <circle cx={X + W - 46 - (i % 2) * 48} cy={491 + i * 78} r={12} fill={C.white} opacity={0.6} />
            <line x1={X + 30} y1={490 + i * 78} x2={X + 230 + i * 50} y2={490 + i * 78} stroke={C.white} strokeWidth={4} opacity={0.6} />
          </g>
        ))}
        {/* the row that matters */}
        <g opacity={row}>
          <rect x={X} y={700} width={W} height={70} rx={10} stroke={C.gold} strokeWidth={3} fill="rgba(212,175,106,0.1)" style={{filter: tick > 0.5 ? GLOW : undefined}} />
          <text x={X + 30} y={746} fontFamily={MONO} fontSize={28} letterSpacing={4} fill={C.white}>SEARCH ENGINE</text>
          <text x={X + W - 30} y={746} textAnchor="end" fontFamily={MONO} fontSize={28} letterSpacing={4} fill={C.goldHi}>GOOGLE ›</text>
        </g>
        {/* the options list drops open */}
        <g opacity={open} transform={`translate(0 ${(1 - open) * -30})`}>
          {opts.map((o, i) => (
            <g key={i}>
              <rect x={X + 260} y={790 + i * 64} width={W - 260} height={56} rx={8} stroke={i === 0 ? C.goldHi : C.line} strokeWidth={i === 0 ? 3 : 2} fill={FILL} />
              <text x={X + 290} y={828 + i * 64} fontFamily={MONO} fontSize={24} letterSpacing={3} fill={i === 0 ? C.goldHi : DIM}>{o}</text>
            </g>
          ))}
          <path d={`M${X + W - 80} ${818} l16 16 l30 -34`} stroke={C.goldHi} strokeWidth={6} fill="none" strokeLinecap="round" {...draw(tick)} />
        </g>
        {/* a cursor that hovers but never taps */}
        <g transform={`translate(${300 + 40 * Math.sin(f / 16)} ${930 + 20 * Math.cos(f / 21)})`} opacity={open * 0.8}>
          <path d="M0 0 L0 46 L12 34 L22 56 L30 52 L20 31 L36 31 Z" fill={FILL} stroke={C.white} strokeWidth={3} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 560, top: 1090, padding: '8px 18px', border: `3px solid ${C.goldHi}`, color: C.goldHi, fontFamily: MONO, fontSize: 26, letterSpacing: 6, opacity: tick, transform: `rotate(-4deg) scale(${1 + 0.2 * (1 - tick)})`}}>SET BY DEFAULT</div>
      <Source text="MEM. OP. ¶294: GOOGLE IS SAFARI'S DEFAULT ON ALL APPLE DEVICES" at={0} y={1175} />
    </AbsoluteFill>
  );
};

// S4 · few change it: 20 searches, 19 go to Google
const S4: React.FC<{tFew: number; tAlmost: number; t95: number; tIph: number}> = ({tFew, tAlmost, t95, tIph}) => {
  const f = useCurrentFrame();
  const big = prog(f, t95 - 4, 10);
  const grid = prog(f, -8, 20);
  const span = Math.max(20, t95 - 2);
  const other = prog(f, tIph - 6, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · IPHONE SEARCHES" at={-10} />
      <Big x={70} y={400} text="~95%" o={big} size={150} s={pulse(f, t95)} />
      <Label x={520} y={414} w={420} align="left" size={24} color={C.white} text={'OF GENERAL SEARCHES\nON IPHONES → GOOGLE'} o={big} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 20}, (_, i) => {
          const c = i % 5, r = Math.floor(i / 5);
          const gx = 160 + c * 170, gy = 640 + r * 120;
          const isOther = i === 13;
          const on = isOther ? 0 : prog(f, tAlmost - 18 + (i / 20) * (span - tAlmost + 18), 6);
          const bob = 4 * Math.sin(f / 10 + i);
          return (
            <g key={i} opacity={grid}>
              <Glass x={gx} y={gy + bob} s={0.95} col={on > 0.5 ? C.goldHi : C.white} fillO={on * 0.25} o={isOther ? 0.55 + 0.45 * other : 1} />
              {isOther && <circle cx={gx - 8} cy={gy - 8 + bob} r={46} fill="none" stroke={C.white} strokeWidth={2} strokeDasharray="5 7" opacity={other} />}
            </g>
          );
        })}
      </svg>
      <Label x={70} y={1080} w={560} align="left" size={20} ls={2} color={C.goldHi} text={'■ GOOGLE'} o={big} />
      <Label x={520} y={1080} w={420} align="left" size={20} ls={2} color={C.white} text={'□ ANOTHER ENGINE · 5.1%'} o={other} />
      <Label x={70} y={560} w={870} align="left" size={20} ls={2} color={DIM} text={'FEW PEOPLE CHANGE THE DEFAULT'} o={prog(f, tFew - 4, 12)} />
      <Source text="MEM. OP. ¶296 · EXPERT TESTIMONY (MURPHY)" at={0} y={1165} />
    </AbsoluteFill>
  );
};

// S5 · ads: a results page whose ad slots throw off money; a pipe splits a share to Apple
const S5: React.FC<{tAds: number; tShares: number; tApple: number}> = ({tAds, tShares, tApple}) => {
  const f = useCurrentFrame();
  const pP = prog(f, -8, 22);
  const ads = prog(f, tAds - 6, 12);
  const pipe = prog(f, tShares - 8, 20);
  const ap = prog(f, tApple - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · THE AD MONEY" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* results page */}
        <rect x={90} y={420} width={470} height={640} rx={22} fill={FILL} stroke={C.white} strokeWidth={4} {...draw(pP)} />
        <rect x={120} y={450} width={410} height={50} rx={25} stroke={C.white} strokeWidth={2.5} fill="none" opacity={pP} />
        {[0, 1, 2, 3, 4].map((i) => {
          const isAd = i < 2;
          const y = 530 + i * 102;
          return (
            <g key={i} opacity={pP}>
              <rect x={120} y={y} width={410} height={84} rx={10} fill={isAd ? `rgba(212,175,106,${0.06 + 0.2 * ads})` : 'none'} stroke={isAd && ads > 0.3 ? C.goldHi : C.white} strokeWidth={isAd ? 3 : 1.5} opacity={isAd ? 1 : 0.4} style={{filter: isAd && ads > 0.5 ? GLOW : undefined}} />
              <line x1={145} y1={y + 32} x2={isAd ? 380 : 420} y2={y + 32} stroke={C.white} strokeWidth={4} opacity={0.6} />
              <line x1={145} y1={y + 58} x2={330} y2={y + 58} stroke={C.white} strokeWidth={2} opacity={0.35} />
              {isAd && <text x={505} y={y + 40} textAnchor="end" fontFamily={MONO} fontSize={22} fill={C.goldHi} opacity={ads}>AD</text>}
            </g>
          );
        })}
        {/* money pipe: from the ads to Google, with a branch to Apple */}
        <g opacity={pipe} fill="none">
          <path d="M560 600 H700 V520 H760" stroke={C.gold} strokeWidth={14} strokeLinejoin="round" opacity={0.25} />
          <path d="M700 600 V900 H760" stroke={C.gold} strokeWidth={14} strokeLinejoin="round" opacity={0.25} />
          <path d="M560 600 H700 V520 H760" stroke={C.gold} strokeWidth={3} strokeLinejoin="round" {...draw(pipe)} />
          <path d="M700 600 V900 H760" stroke={C.goldHi} strokeWidth={3} strokeLinejoin="round" {...draw(cl(pipe * 1.3 - 0.3))} />
        </g>
        <Flow a={[560, 600]} c={[700, 560]} b={[760, 520]} n={4} speed={0.03} r={12} o={ads} />
        <Flow a={[700, 620]} c={[700, 900]} b={[760, 900]} n={3} speed={0.022} r={12} o={pipe} seed={0.4} />
        <Block x={760} y={470} w={180} h={100} name="GOOGLE" p={pP} />
        <Block x={760} y={850} w={180} h={100} name="APPLE" p={pP} col={ap > 0.3 ? C.goldHi : C.gold} glow={ap > 0.5} />
      </svg>
      <Label x={620} y={960} w={320} size={18} ls={2} color={C.goldHi} text={'A % OF GOOGLE\'S AD\nREVENUE FROM SAFARI'} o={ap} />
      <Label x={620} y={1030} w={320} size={16} ls={2} color={DIM} text={'(RATE REDACTED IN\nTHE COURT RECORD)'} o={ap} />
      <Source text="MEM. OP. ¶298 · REVENUE SHARE UNDER THE ISA" at={0} y={1165} />
    </AbsoluteFill>
  );
};

// S6 · in 2020 the payment was 17.5% of Apple's operating profit: a pie with a gold slice
const S6: React.FC<{t2020: number; t17: number; tProfit: number}> = ({t2020, t17, tProfit}) => {
  const f = useCurrentFrame();
  const pie = prog(f, -10, 26);
  const slice = prog(f, t17 - 6, 16);
  const big = prog(f, t17 - 4, 10);
  const lab = prog(f, tProfit - 4, 12);
  const yr = prog(f, t2020 - 4, 10);
  const cx = 505, cy = 830, R = 230;
  const a1 = -Math.PI / 2, a2 = a1 + 2 * Math.PI * 0.175;
  const mid = (a1 + a2) / 2, off = 36 * slice;
  const ox = Math.cos(mid) * off, oy = Math.sin(mid) * off;
  const sp = (a: number, r = R) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · BACK IN 2020" at={-10} />
      <Big x={70} y={400} text="17.5%" o={big} size={140} s={pulse(f, t17)} />
      <Label x={540} y={410} w={400} align="left" size={24} color={C.white} text={'OF APPLE\'S OPERATING\nPROFIT · 2020'} o={yr} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`rotate(${f * 0.3} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="rgba(244,241,234,0.06)" stroke={C.white} strokeWidth={4} {...draw(pie)} />
          {Array.from({length: 12}, (_, i) => <line key={i} x1={cx} y1={cy} x2={cx + R * Math.cos(i * Math.PI / 6)} y2={cy + R * Math.sin(i * Math.PI / 6)} stroke={C.white} strokeWidth={1} opacity={0.12 * pie} />)}
          <g transform={`translate(${ox} ${oy})`} opacity={slice} style={{filter: GLOW}}>
            <path d={`M${cx} ${cy} L${sp(a1)} A${R} ${R} 0 0 1 ${sp(a2)} Z`} fill="rgba(212,175,106,0.45)" stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      <Label x={70} y={1080} w={870} align="left" size={20} ls={2} color={C.goldHi} text={'GOOGLE\'S PAYMENT TO APPLE'} o={lab} />
      <Label x={70} y={1110} w={870} align="left" size={18} ls={2} color={DIM} text={'BY 2022 IT HAD NEARLY DOUBLED'} o={lab} />
      <Source text="MEM. OP. ¶299 (TESTIMONY OF APPLE'S EDDY CUE)" at={0} y={1165} />
    </AbsoluteFill>
  );
};

// S7 · the court: a monopoly ruling, then a padlock called EXCLUSIVE comes off while the coins keep flowing
const S7: React.FC<{tIlleg: number; tDeals: number; tPay: number; tExcl: number}> = ({tIlleg, tDeals, tPay, tExcl}) => {
  const f = useCurrentFrame();
  const pC = prog(f, -10, 24);
  const st1 = prog(f, tIlleg - 2, 8);
  const chain = prog(f, 4, 20);
  const st2 = prog(f, tPay - 4, 12);
  const unlock = prog(f, tExcl - 2, 14);
  const drop = prog(f, tExcl + 10, 20);
  const appeal = prog(f, tExcl + 22, 12);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · THE RULINGS" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Court x={505} y={770} s={0.8} p={pC} />
        <g transform="translate(0 30)">
        <Block x={90} y={800} w={250} h={100} name="GOOGLE" p={chain} />
        <Block x={670} y={800} w={250} h={100} name="APPLE" p={chain} col={C.gold} />
        {/* chain links */}
        <g opacity={chain}>
          {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={370 + i * 45} cy={850} rx={26} ry={13} fill="none" stroke={prog(f, tDeals - 4, 10) > 0.5 ? C.gold : C.line} strokeWidth={5} />)}
        </g>
        <Flow a={[340, 830]} c={[505, 760]} b={[670, 830]} n={4} speed={0.026} r={13} o={st2} />
        {/* padlock */}
        <g transform={`translate(0 ${drop * 220}) rotate(${drop * 25} 505 880)`} opacity={chain * (1 - prog(f, tExcl + 26, 8))}>
          <path d={`M480 ${860 - unlock * 26} v-34 a25 25 0 0 1 50 0 v${34 - unlock * 0}`} fill="none" stroke={C.white} strokeWidth={6} />
          <rect x={462} y={858} width={86} height={72} rx={10} fill={FILL} stroke={C.white} strokeWidth={4} />
          <text x={505} y={903} textAnchor="middle" fontFamily={MONO} fontSize={13} letterSpacing={1} fill={C.white}>EXCLUSIVE</text>
        </g>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 110, top: 410, width: 790, padding: '12px 0', textAlign: 'center', border: `4px solid ${C.white}`, color: C.white, fontFamily: MONO, fontSize: 24, letterSpacing: 4, background: 'rgba(12,23,38,0.92)', opacity: st1, transform: `rotate(-3deg) scale(${1 + 0.2 * (1 - st1)})`}}>
        AUG 2024 · GOOGLE UNLAWFULLY KEPT<br />ITS SEARCH MONOPOLY
      </div>
      <div style={{position: 'absolute', left: 110, top: 990, width: 790, padding: '12px 0', textAlign: 'center', border: `4px solid ${C.goldHi}`, color: C.goldHi, fontFamily: MONO, fontSize: 24, letterSpacing: 4, background: 'rgba(12,23,38,0.92)', opacity: st2, transform: `rotate(2deg) scale(${1 + 0.2 * (1 - st2)})`, boxShadow: '0 0 30px rgba(243,223,169,0.2)'}}>
        SEPT 2025 · PAYMENTS MAY CONTINUE<br />NO EXCLUSIVE DEALS
      </div>
      <Label x={70} y={1100} w={870} size={18} ls={2} color={DIM} text={'BOTH SIDES APPEALED IN 2026 (D.C. CIRCUIT)'} o={appeal} />
      <Source text="MEM. OP. 5 AUG 2024 · REMEDIES MEM. OP. 2 SEPT 2025 (ECF 1436)" at={0} y={1175} />
    </AbsoluteFill>
  );
};

// S8 · payoff: the engine Apple never built is a dashed outline; the money flows in anyway
const S8: React.FC<{tBill: number; tWithout: number; tBuild: number; end: number}> = ({tBill, tWithout, tBuild, end}) => {
  const f = useCurrentFrame();
  const pPh = prog(f, -8, 20);
  const coins = prog(f, tBill - 8, 14);
  const ghost = prog(f, tWithout - 6, 22);
  const lab = prog(f, tBuild - 4, 12);
  const out = prog(f, end - 34, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: coins > 0.5 ? GLOW : WGLOW}}>
            <Phone x={120} y={470} w={300} h={560} p={pPh} col={coins > 0.5 ? C.goldHi : C.white} query="search" typed={6} />
          </g>
          {Array.from({length: 6}, (_, k) => {
            const q = (f * 0.025 + k / 6) % 1;
            return <Coin key={k} x={270 + 40 * Math.sin(k * 1.7)} y={interpolate(q, [0, 1], [390, 520])} r={15} o={coins * interpolate(q, [0, 0.15, 0.8, 1], [0, 1, 1, 0])} />;
          })}
          {/* the engine that was never built: dashed gears that never fill in */}
          <g opacity={ghost} fill="none" stroke={C.white} strokeWidth={3} strokeDasharray="10 10">
            {[[700, 690, 120, 1], [810, 880, 80, -1.5]].map(([x, y, r, d], i) => (
              <g key={i} transform={`rotate(${f * 0.6 * (d as number)} ${x} ${y})`}>
                <circle cx={x} cy={y} r={r} />
                <circle cx={x} cy={y} r={(r as number) * 0.35} />
                {Array.from({length: 10}, (_, t) => {
                  const a = (t / 10) * Math.PI * 2;
                  return <line key={t} x1={(x as number) + (r as number) * Math.cos(a)} y1={(y as number) + (r as number) * Math.sin(a)} x2={(x as number) + ((r as number) + 22) * Math.cos(a)} y2={(y as number) + ((r as number) + 22) * Math.sin(a)} strokeDasharray="none" />;
                })}
              </g>
            ))}
          </g>
        </svg>
        <Label x={540} y={1000} w={400} size={22} ls={3} color={C.white} text={'APPLE\'S OWN SEARCH\nENGINE: NOT BUILT'} o={lab} />
        <Label x={90} y={1060} w={380} size={22} ls={3} color={C.goldHi} text={'BILLIONS\nFROM SEARCH'} o={coins} />
        <Source text="MEM. OP. ¶302: APPLE HAS NOT BUILT ITS OWN ENGINE" at={tBuild - 4} y={1175} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Glass x={515} y={840} s={2.4} col={C.goldHi} fillO={0.12} />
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

export const AppleGoogleDefault: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tPays={WT('L1', 'pays')} tApple={WT('L1', 'apple')} />,
    <S2 t2022={r(1, WT('L2', '2022'))} tCourt={r(1, WT('L2', 'court'))} t20={r(1, WT('L2', '$20'))} tBn={r(1, WT('L2', 'billion'))} />,
    <S3 tSetting={r(2, WT('L3', 'setting'))} tSafari={r(2, WT('L3', 'safari'))} tDefault={r(2, WT('L3', 'default'))} />,
    <S4 tFew={r(3, WT('L4', 'few'))} tAlmost={r(3, WT('L4', 'almost'))} t95={r(3, WT('L4', '95'))} tIph={r(3, WT('L4', 'iphones'))} />,
    <S5 tAds={r(4, WT('L5', 'ads'))} tShares={r(4, WT('L5', 'shares'))} tApple={r(4, WT('L5', 'apple'))} />,
    <S6 t2020={r(5, WT('L6', '2020'))} t17={r(5, WT('L6', '17'))} tProfit={r(5, WT('L6', 'operating'))} />,
    <S7 tIlleg={r(6, WT('L7', 'illegally'))} tDeals={r(6, WT('L7', 'deals'))} tPay={r(6, WT('L8', 'payments'))} tExcl={r(6, WT('L8', 'exclusive'))} />,
    <S8 tBill={r(7, WT('L9', 'billions'))} tWithout={r(7, WT('L9', 'without'))} tBuild={r(7, WT('L9', 'building'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [820, 800, 760, 800, 780, 830, 760, 780];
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
      <Audio src={staticFile('cb/apple-google-default/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'pays')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', '$20')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', 'default')} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', '95')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L6', '17')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L7', 'illegally')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L8', 'payments')} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L9', 'billions')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
