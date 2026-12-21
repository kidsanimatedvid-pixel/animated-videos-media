// Corporate Blueprint #024 — EssilorLuxottica: the lens, the frame and the shop, one owner
// Sources: EssilorLuxottica Q4/FY2025 results release (11 Feb 2026): revenue €28,491M; Professional Solutions (wholesale) €13,600M;
//  Direct to Consumer €14,891M (52.3%; own physical stores + online); "serving 300,000 eye care professionals"; brands Varilux, Stellest,
//  Transitions, Ray-Ban, Oakley, Supreme, Ray-Ban Meta; retailers Sunglass Hut, LensCrafters, Vision Express, Apollo; licensed: Prada, Miu Miu.
//  Q2/H1 2026 release (28 Jul 2026): store count 19,686 (15,670 corporate + 4,016 franchising & licensing, 30 Jun 2026); Chanel among luxury frame brands.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './essilorluxottica-one-owner.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const ELX_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$€.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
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

// ---------- drawings ----------
// a pair of square-ish frames, front view; origin = bridge centre; ~600 wide, ~170 tall
const RIM = 'M-262 -74 L-36 -82 C-20 -82 -14 -72 -16 -58 L-28 28 C-34 70 -62 88 -104 88 L-182 88 C-228 88 -248 66 -254 30 Z';
const Specs: React.FC<{x: number; y: number; s?: number; col?: string; fill?: string; p?: number; sx?: number; o?: number; glow?: boolean; tint?: number; glint?: number}> = ({x, y, s = 1, col = C.white, fill = FILL, p = 1, sx = 1, o = 1, glow = false, tint = 0, glint = -1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`} opacity={o} stroke={col} strokeWidth={7 / s} strokeLinecap="round" strokeLinejoin="round" filter={glow ? GLOW : undefined}>
    <clipPath id={`rimL${x}${y}`}><path d={RIM} /></clipPath><clipPath id={`rimR${x}${y}`}><path d={RIM} transform="scale(-1 1)" /></clipPath>
    {[1, -1].map((m) => (
      <g key={m} transform={`scale(${m} 1)`}>
        <path d={RIM} fill={fill} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
        {tint > 0 && <path d={RIM} fill={C.gold} fillOpacity={0.22 * tint} stroke="none" />}
        <path d="M-262 -70 L-300 -78" fill="none" {...draw(p)} />
      </g>
    ))}
    {glint >= 0 && [1, -1].map((m) => <g key={`g${m}`} clipPath={`url(#rim${m > 0 ? 'L' : 'R'}${x}${y})`}><path d={`M${-300 + glint * 340} -100 L${-240 + glint * 340} -100 L${-320 + glint * 340} 100 L${-380 + glint * 340} 100 Z`} transform={`scale(${m} 1)`} fill={C.goldHi} fillOpacity={0.35} stroke="none" /></g>)}
    <path d="M-16 -54 Q0 -72 16 -54" fill="none" {...draw(p)} />
  </g>
);
// a lens, side cross-section (meniscus); origin = centre; ~130 wide, 360 tall at s=1
const Lens: React.FC<{x: number; y: number; s?: number; col?: string; p?: number; o?: number; glow?: boolean}> = ({x, y, s = 1, col = C.white, p = 1, o = 1, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={7 / s} strokeLinejoin="round" filter={glow ? GLOW : undefined}>
    <path d="M-34 -180 Q74 0 -34 180 L4 180 Q120 0 4 -180 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-10 -150 Q70 0 -10 150" fill="none" strokeWidth={2.5 / s} strokeDasharray="8 10" opacity={0.6 * p} />
  </g>
);
// a shop front; origin = bottom centre of the door line; ~300 wide, ~330 tall
const Shop: React.FC<{x: number; y: number; s?: number; col?: string; p?: number; sign?: string; lit?: number; o?: number; f?: number}> = ({x, y, s = 1, col = C.white, p = 1, sign = '', lit = 0, o = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={6 / s} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-150 0 L-150 -250 L150 -250 L150 0 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-160 -250 L-160 -322 L160 -322 L160 -250" fill={lit > 0 ? GFILL : FILL} {...draw(p)} />
    <path d="M-150 -250 L-130 -210 L-110 -250 L-90 -210 L-70 -250 L-50 -210 L-30 -250 L-10 -210 L10 -250 L30 -210 L50 -250 L70 -210 L90 -250 L110 -210 L130 -250 L150 -210" fill="none" strokeWidth={4 / s} {...draw(p)} />
    <path d="M-120 -170 L-10 -170 L-10 -60 L-120 -60 Z" fill="#0A1322" {...draw(p)} />
    <path d="M30 0 L30 -170 L120 -170 L120 0" fill={lit > 0 ? C.gold : '#0A1322'} fillOpacity={lit > 0 ? 0.25 + 0.15 * Math.sin(f / 6) : 1} {...draw(p)} />
    {/* frames on display in the window */}
    {[-90, -40].map((dx, i) => <g key={i} transform={`translate(${dx} ${-112 + Math.sin(f / 14 + i) * 3}) scale(0.085)`} opacity={p}><path d={RIM} fill="none" strokeWidth={60} /><path d={RIM} transform="scale(-1 1)" fill="none" strokeWidth={60} /></g>)}
    {sign && <text x={0} y={-275} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={sign.length > 11 ? 26 : 30} letterSpacing={2} fill={lit > 0 ? C.goldHi : C.white} stroke="none" opacity={cl(p * 2 - 1)}>{sign}</text>}
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; spin?: number}> = ({x, y, r = 26, o = 1, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(Math.cos(spin)))} 1)`} opacity={o}>
    <circle r={r} fill={GFILL} stroke={C.goldHi} strokeWidth={4} />
    <text y={r * 0.38} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 1.05} fill={C.goldHi}>€</text>
  </g>
);
const Tag: React.FC<{x: number; y: number; text: string; w?: number; gold?: boolean; dashed?: boolean; o?: number; r?: number; s?: number}> = ({x, y, text, w = 190, gold = false, dashed = false, o = 1, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <path d={`M${-w / 2} -26 L${w / 2 - 18} -26 L${w / 2} 0 L${w / 2 - 18} 26 L${-w / 2} 26 Z`} fill={gold ? GFILL : FILL} stroke={gold ? C.gold : C.white} strokeWidth={4} strokeDasharray={dashed ? '10 8' : undefined} />
    <circle cx={w / 2 - 22} cy={0} r={5} fill="none" stroke={gold ? C.gold : C.white} strokeWidth={3} />
    <Tx x={-8} y={9} t={text} size={text.length > 11 ? 20 : 24} col={gold ? C.goldHi : C.white} ls={2} />
  </g>
);

// ---------- S1 three names you know, then one owner ----------
const S1: React.FC<{tRay: number; tVar: number; tSun: number; tThree: number; tOne: number}> = ({tRay, tVar, tSun, tThree, tOne}) => {
  const f = useCurrentFrame();
  const own = prog(f, tOne - 4, 20);
  const xs = [205, 505, 805]; const named = [tRay, tVar, tSun];
  const hl = (i: number) => Math.max(0, 1 - Math.abs(f - named[i] - 8) / 22);
  const bob = (i: number) => Math.sin(f / 16 + i * 2.1) * 6;
  const tick = (i: number) => prog(f, tThree + i * 5, 8);
  return (
    <AbsoluteFill>
      <Kicker text="THREE NAMES YOU KNOW" at={-20} />
      <div style={{opacity: 1 - prog(f, tOne - 16, 10)}}><Big x={70} y={392} text="3 NAMES" size={150} color={C.white} s={pulse(f, tThree + 3, 0.02)} w={860} /></div>
      <div style={{opacity: own}}><Big x={70} y={392} text="1 OWNER" size={150} s={pulse(f, tOne + 10, 0.02)} w={860} /></div>
      <Svg>
        {/* threads to one owner */}
        {xs.map((x, i) => <path key={i} d={`M${x} 912 C${x} 990 ${mix(x, 505, 0.6)} 1010 505 1046`} fill="none" stroke={C.gold} strokeWidth={4} {...draw(prog(f, tOne - 6 + i * 3, 18))} filter={GLOW} />)}
        <g transform={`translate(505 1060) scale(${own * pulse(f, tOne + 16, 0.12)})`}><circle r={30} fill={GFILL} stroke={C.goldHi} strokeWidth={5} filter={GLOW} /><path d="M-14 8 L0 -12 L14 8 Z M-16 12 L16 12" stroke={C.goldHi} strokeWidth={3} fill="none" /></g>
        {/* the three things */}
        <g transform={`translate(0 ${bob(0)})`}><Specs x={xs[0]} y={712} s={0.52} col={mix(0, 1, hl(0)) > 0.3 ? C.goldHi : C.white} tint={hl(0)} glint={((f + 20) % 75) / 75} /></g>
        <g transform={`translate(0 ${bob(1)})`}><Lens x={xs[1] - 10} y={720} s={0.62} col={hl(1) > 0.3 ? C.goldHi : C.white} />
          {[-60, 0, 60].map((dy, k) => <path key={k} d={`M${xs[1] - 120} ${720 + dy} L${xs[1] + 10} ${720 + dy} L${xs[1] + 110} 720`} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={-f * 2} opacity={0.75} />)}</g>
        <g transform={`translate(0 ${bob(2)})`}><Shop x={xs[2]} y={830} s={0.66} col={hl(2) > 0.3 ? C.goldHi : C.white} lit={hl(2)} f={f} /></g>
        {xs.map((x, i) => <g key={`n${i}`} opacity={tick(i)}><circle cx={x + 92} cy={612} r={20} fill={C.obsidian} stroke={C.gold} strokeWidth={3} /><Tx x={x + 92} y={620} t={`${i + 1}`} size={22} col={C.goldHi} /></g>)}
        {xs.map((x, i) => <g key={`r${i}`} opacity={hl(i)}><circle cx={x} cy={725} r={120 + (1 - hl(i)) * 40} fill="none" stroke={C.gold} strokeWidth={3} /></g>)}
      </Svg>
      {['RAY-BAN', 'VARILUX', 'SUNGLASS HUT'].map((t, i) => <Label key={t} x={xs[i] - 150} y={872} w={300} text={t} size={28} color={hl(i) > 0.3 ? C.goldHi : C.white} />)}
      <Source text="BRANDS AND STORES: ESSILORLUXOTTICA RESULTS RELEASES, 2026" at={-20} />
    </AbsoluteFill>
  );
};

// ---------- S2 the owner's name; step 1: the lens ----------
const S2: React.FC<{tCalled: number; tStep: number; tLens: number; t300: number; tPro: number}> = ({tCalled, tStep, tLens, t300, tPro}) => {
  const f = useCurrentFrame();
  const name = prog(f, tCalled - 6, 22); const lp = prog(f, 0, 34); const n = prog(f, t300 - 2, 12);
  const LX = 270; const LY = 760; const FX = 470;
  const dots = Array.from({length: 64}, (_, i) => {
    const u = cl((f - t300 - rnd(`t${i}`) * (tPro - t300 + 26)) / 16); if (u <= 0) return null;
    const tx = 120 + rnd(`x${i}`) * 800; const ty = 950 + rnd(`y${i}`) * 140;
    const e = 1 - (1 - u) ** 2;
    return <circle key={i} cx={mix(FX, tx, e)} cy={mix(LY, ty, e)} r={7} fill={u >= 1 ? C.gold : C.goldHi} opacity={0.9} />;
  });
  return (
    <AbsoluteFill>
      <Kicker text="STEP 1 · THE LENS" at={tStep - 4} />
      <div style={{position: 'absolute', left: COL.left, top: 382, width: 870, fontFamily: SERIF, fontSize: 104, color: C.goldHi, lineHeight: 1, clipPath: `inset(0 ${100 - name * 100}% 0 0)`, textShadow: '0 0 30px rgba(243,223,169,0.3)'}}>EssilorLuxottica</div>
      <Svg>
        <path d={`M${COL.left} 506 L${COL.left + 860 * name} 506`} stroke={C.gold} strokeWidth={2} opacity={0.6} />
        <g transform={`translate(${LX} ${LY}) scale(${1 - 0.12 * (0.5 + 0.5 * Math.sin(f / 14))} 1) translate(${-LX} ${-LY})`}><Lens x={LX} y={LY} s={0.78} p={lp} col={f > tLens ? C.goldHi : C.white} glow={f > tLens} /></g>
        {f > tCalled && f < t300 + 10 && Array.from({length: 8}, (_, i) => { const u = ((f * 1.3 + i * 11) % 44) / 44; return <circle key={`sp${i}`} cx={FX + Math.cos(i * 0.8) * u * 120} cy={LY + Math.sin(i * 0.8 - 1.6) * u * 120} r={4} fill={C.goldHi} opacity={(1 - u) * 0.9} />; })}
        {[-100, -50, 0, 50, 100].map((dy, k) => <path key={k} d={`M70 ${LY + dy} L${LX + 20} ${LY + dy} L${FX} ${LY}`} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={-f * 2.4} opacity={lp * 0.8} />)}
        <circle cx={FX} cy={LY} r={10 + 4 * Math.sin(f / 5)} fill={C.goldHi} filter={GLOW} opacity={lp} />
        {dots}
      </Svg>
      <div style={{opacity: n}}><Big x={500} y={598} text="300,000" size={104} s={pulse(f, t300 + 4, 0.02)} w={440} /><Label x={500} y={716} w={440} text={'EYE-CARE PROFESSIONALS\nSUPPLIED'} align="left" size={24} /></div>
      <Source text="ESSILORLUXOTTICA FY2025 RESULTS, 11 FEB 2026" at={t300} />
    </AbsoluteFill>
  );
};

// ---------- S3 step 2: the frame (own brands + licensed ones) ----------
const S3: React.FC<{tRay: number; tOak: number; tOwn: number; tPrada: number; tChanel: number; tLic: number}> = ({tRay, tOak, tOwn, tPrada, tChanel, tLic}) => {
  const f = useCurrentFrame();
  const fp = prog(f, 0, 32); const sx = 1 - 0.07 * (0.5 + 0.5 * Math.sin(f / 22));
  const tags = [
    {x: 175, t: tRay, text: 'RAY-BAN', gold: true}, {x: 395, t: tOak, text: 'OAKLEY', gold: true},
    {x: 615, t: tPrada, text: 'PRADA', gold: false}, {x: 835, t: tChanel, text: 'CHANEL', gold: false},
  ];
  return (
    <AbsoluteFill>
      <Kicker text="STEP 2 · THE FRAME" at={-20} />
      <Svg>
        <Specs x={505} y={600} s={1.3} sx={sx} p={fp} col={C.goldHi} fill={GFILL} glow glint={((f + 10) % 90) / 90} />
        {tags.map((g, i) => { const u = prog(f, g.t - 4, 16); const sw = Math.sin((f - g.t) / 7) * 9 * (1 - prog(f, g.t, 40));
          const ax = mix(505, g.x, 0.5) + (i < 2 ? -40 : 40);
          return <g key={i} opacity={u}><path d={`M${ax} 712 L${g.x} ${880 - 30}`} stroke={g.gold ? C.gold : C.white} strokeWidth={3} strokeDasharray={g.gold ? undefined : '8 8'} fill="none" /><g transform={`translate(${g.x} 880) rotate(${90 + sw})`}><Tag x={0} y={0} text={g.text} w={170} gold={g.gold} dashed={!g.gold} r={-90} /></g></g>; })}
        <path d="M80 1000 L480 1000" stroke={C.gold} strokeWidth={3} {...draw(prog(f, tOwn - 4, 14))} />
        <path d="M530 1000 L930 1000" stroke={C.white} strokeWidth={3} strokeDasharray="10 8" opacity={prog(f, tLic - 6, 14)} />
      </Svg>
      <Label x={80} y={1016} w={400} text="ITS OWN BRANDS" size={28} o={prog(f, tOwn - 4, 14)} />
      <Label x={530} y={1016} w={400} text="MADE UNDER LICENSE" size={28} color={C.white} o={prog(f, tLic - 6, 14)} />
      <Source text="ESSILORLUXOTTICA RESULTS RELEASES, 11 FEB & 28 JUL 2026" at={tOwn} />
    </AbsoluteFill>
  );
};

// ---------- S4 step 3: the shop; then the whole chain ----------
const S4: React.FC<{tLens: number; tSun: number; tAlmost: number; t20: number}> = ({tLens, tSun, tAlmost, t20}) => {
  const f = useCurrentFrame();
  const sp = prog(f, 0, 30); const out = prog(f, tAlmost - 14, 10); const n = prog(f, t20 - 2, 12);
  const grid = [];
  const GC = 16; const GR = 8;
  for (let i = 0; i < GC * GR; i++) {
    const c = i % GC; const r = Math.floor(i / GC);
    const t0 = tAlmost - 6 + (i < 6 ? i * 2 : (rnd(`s${i}`) * 0.75 + (r / GR) * 0.25) * (t20 - tAlmost + 30));
    const u = prog(f, t0, 10); if (u <= 0) continue;
    const x = 104 + c * 53; const y = 600 + r * 58;
    grid.push(<g key={i} transform={`translate(${x} ${y + (1 - u) * 20}) scale(${0.15 * u})`} opacity={u}><path d="M-150 0 L-150 -250 L150 -250 L150 0 Z M-160 -250 L-160 -322 L160 -322 L160 -250 M30 0 L30 -170 L120 -170 L120 0" fill={r === 0 && c < 2 ? GFILL : FILL} stroke={rnd(`c${i}`) < 0.8 ? C.gold : C.white} strokeWidth={28} /></g>);
  }
  return (
    <AbsoluteFill>
      <Kicker text="STEP 3 · THE SHOP" at={-20} />
      <div style={{opacity: n}}><Big x={70} y={398} text="19,686" size={128} s={pulse(f, t20 + 4, 0.02)} w={480} /><Label x={560} y={404} w={380} text={'STORES, 30 JUN 2026\nINCL. 4,016 FRANCHISED\nOR LICENSED'} align="left" size={24} /></div>
      <Svg>
        <g opacity={1 - out} transform={`translate(0 ${out * -40}) `}>
          <path d="M70 1012 L940 1012" stroke={C.line} strokeWidth={4} {...draw(sp)} />
          <Shop x={290} y={1010} s={1.05} p={sp} sign="LENSCRAFTERS" lit={prog(f, tLens - 3, 10)} col={f > tLens - 3 ? C.goldHi : C.white} f={f} />
          <Shop x={720} y={1010} s={1.05} p={sp} sign="SUNGLASS HUT" lit={prog(f, tSun - 3, 10)} col={f > tSun - 3 ? C.goldHi : C.white} f={f + 20} />
          {Array.from({length: 6}, (_, i) => { const u = ((f * 1.4 + i * 40) % 240) / 240; return <circle key={i} cx={70 + u * 870} cy={1040} r={6} fill={C.white} opacity={Math.sin(u * Math.PI) * 0.8} />; })}
        </g>
        {grid}
      </Svg>
      <Source text="STORE COUNT: ESSILORLUXOTTICA H1 2026 RESULTS, 28 JUL 2026" at={t20} />
    </AbsoluteFill>
  );
};

// ---------- S5 one pair, paid three times ----------
const S5: React.FC<{tOne: number; tPay: number; tComp: number; tThree: number}> = ({tOne, tPay, tComp, tThree}) => {
  const f = useCurrentFrame();
  const XS = [215, 505, 795]; const drops = [tOne, tPay, tComp];
  const BX = 505; const BY = 1000;
  const landed = drops.filter((t) => f >= t + 20).length;
  const x3 = prog(f, tThree - 2, 12);
  return (
    <AbsoluteFill>
      <Kicker text="OUR READING" at={-20} />
      <Svg>
        <Lens x={XS[0]} y={540} s={0.42} col={f > drops[0] ? C.goldHi : C.white} />
        <Specs x={XS[1]} y={540} s={0.42} col={f > drops[1] ? C.goldHi : C.white} />
        <Shop x={XS[2]} y={620} s={0.42} col={f > drops[2] ? C.goldHi : C.white} f={f} />
        {['LENS', 'FRAME', 'SHOP'].map((t, i) => <Tx key={t} x={XS[i]} y={680} t={t} size={24} col={f > drops[i] ? C.gold : C.dim} ls={3} />)}
        {XS.map((x, i) => <path key={`p${i}`} d={`M${x} 700 Q${x} 860 ${BX} ${BY - 70}`} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="6 10" />)}
        {XS.map((x, i) => { const u = cl((f - drops[i]) / 20); if (u <= 0 || u >= 1) return null; const e = u * u;
          const px = (1 - e) ** 2 * x + 2 * (1 - e) * e * x + e * e * BX; const py = (1 - e) ** 2 * 700 + 2 * (1 - e) * e * 860 + e * e * (BY - 70);
          return <Coin key={`c${i}`} x={px} y={py} spin={f / 4} />; })}
        {/* the one company: a box with a slot */}
        <g transform={`translate(${BX} ${BY}) scale(${pulse(f, drops[Math.max(0, landed - 1)] + 20, 0.05)})`}>
          <rect x={-170} y={-60} width={340} height={130} rx={14} fill={GFILL} stroke={C.gold} strokeWidth={6} filter={GLOW} />
          <path d="M-60 -60 L60 -60" stroke={C.obsidian} strokeWidth={14} />
          <Tx x={0} y={0} t="ONE COMPANY" size={26} col={C.goldHi} ls={4} />
          {Array.from({length: 3}, (_, i) => <g key={i} opacity={i < landed ? 1 : 0.18}><Coin x={-50 + i * 50} y={38} r={16} /></g>)}
        </g>
      </Svg>
      <div style={{opacity: x3}}><Big x={700} y={900} text="×3" size={130} s={pulse(f, tThree + 6, 0.04)} w={240} /></div>
      <Source text="INTERPRETATION: ONE PAIR CAN EARN THE GROUP MONEY AT EACH STEP" at={tOne} />
    </AbsoluteFill>
  );
};

// ---------- S6 2025: €28.5B, more than half sold directly ----------
const S6: React.FC<{tIn: number; tNum: number; tMore: number; tShops: number}> = ({tIn, tNum, tMore, tShops}) => {
  const f = useCurrentFrame();
  const fill = prog(f, tIn, tNum - tIn + 4); const n = prog(f, tNum - 2, 12); const sp = prog(f, tMore - 2, 22);
  const BX = 70; const BW = 870; const BY = 720; const BH = 120; const split = BW * 0.523;
  const coins = Array.from({length: 14}, (_, i) => { const u = ((f - i * 5) % 40) / 40; if (f - i * 5 < 0 || f > tNum + 10) return null; const x = BX + 40 + rnd(`k${i}`) * (BW * fill - 40);
    return <Coin key={i} x={Math.max(BX + 30, x)} y={560 + u * (BY - 560 + 20)} r={18} o={Math.sin(u * Math.PI)} spin={f / 5 + i} />; });
  return (
    <AbsoluteFill>
      <Kicker text="2025 REVENUE" at={-20} />
      <div style={{opacity: n}}><Big x={70} y={396} text="€28.5B" size={150} s={pulse(f, tNum + 4, 0.02)} w={700} /></div>
      <Svg>
        {coins}
        <rect x={BX} y={BY} width={BW} height={BH} rx={10} fill="none" stroke={C.line} strokeWidth={4} />
        <rect x={BX} y={BY} width={BW * fill - sp * (BW - split)} height={BH} rx={10} fill={GFILL} stroke={C.gold} strokeWidth={5} filter={GLOW} />
        <rect x={BX + split + 10} y={BY} width={(BW - split - 10) * sp} height={BH} rx={10} fill={FILL} stroke={C.white} strokeWidth={4} opacity={sp} />
        <Tx x={BX + split / 2} y={BY + 78} t="52%" size={60} mono={false} col={C.goldHi} o={sp} />
        <Tx x={BX + split + 10 + (BW - split - 10) / 2} y={BY + 78} t="48%" size={60} mono={false} col={C.white} o={sp} />
      </Svg>
      <Label x={70} y={870} w={440} text={'OWN SHOPS + WEBSITES\n€14.9B'} align="left" size={26} o={prog(f, tShops - 4, 12)} />
      <Label x={520} y={870} w={400} text={'SOLD TO OTHER\nOPTICIANS AND STORES\n€13.6B'} align="right" size={26} color={C.white} o={prog(f, tShops + 4, 12)} />
      <Source text="ESSILORLUXOTTICA FY2025 RESULTS, 11 FEB 2026 (DIRECT TO CONSUMER €14,891M)" at={tNum} />
    </AbsoluteFill>
  );
};

// ---------- S7 even the AI glasses ----------
const S7: React.FC<{tMeta: number; tAi: number; tRay: number}> = ({tMeta, tAi, tRay}) => {
  const f = useCurrentFrame();
  const sp = prog(f, 0, 26); const rb = prog(f, tRay - 3, 12);
  const camX = 505 - 250 * 1.25; const camY = 650 - 58 * 1.25;
  return (
    <AbsoluteFill>
      <Kicker text="AI GLASSES" at={-20} />
      <Svg>
        <Specs x={505} y={650} s={1.25} p={sp} col={rb > 0.5 ? C.goldHi : C.white} fill={rb > 0.5 ? GFILL : FILL} glow={rb > 0.5} />
        {/* camera and its rings */}
        <circle cx={camX + 20} cy={camY + 22} r={11} fill={f > tAi ? C.goldHi : C.dim} filter={f > tAi ? GLOW : undefined} />
        {f > tAi - 4 && [0, 1, 2].map((k) => { const u = ((f - tAi + k * 12) % 36) / 36; return <circle key={k} cx={camX + 20} cy={camY + 22} r={14 + u * 70} fill="none" stroke={C.gold} strokeWidth={3} opacity={1 - u} />; })}
        {/* sound from the temple */}
        {[0, 1, 2].map((k) => <path key={`s${k}`} d={`M${505 + 330 * 1.25 + 10 + k * 18} ${560} q 16 40 0 80`} fill="none" stroke={C.gold} strokeWidth={3} opacity={sp * (0.4 + 0.6 * Math.abs(Math.sin(f / 6 + k)))} transform={`translate(-60 0)`} />)}
        {/* a photo it just took */}
        <g transform={`translate(745 ${880 - prog(f, tAi + 6, 16) * 20})`} opacity={prog(f, tAi + 6, 16)}>
          <rect x={-90} y={-60} width={180} height={120} fill="#0A1322" stroke={C.white} strokeWidth={4} />
          <path d="M-80 40 L-40 0 L-10 24 L30 -20 L80 40" fill="none" stroke={C.gold} strokeWidth={3} /><circle cx={50} cy={-30} r={10} fill={C.gold} />
        </g>
      </Svg>
      <Label x={70} y={860} w={560} text="META" size={56} color={C.white} align="left" o={prog(f, tMeta - 3, 12)} ls={8} />
      <Label x={70} y={930} w={560} text="RAY-BAN META" size={56} align="left" o={rb} ls={8} />
      <Source text="RAY-BAN META: ESSILORLUXOTTICA WITH META (H1 2026 RESULTS, 28 JUL 2026)" at={tMeta} />
    </AbsoluteFill>
  );
};

// ---------- S8 many labels, one owner ----------
const TAGS = ['RAY-BAN', 'OAKLEY', 'SUPREME', 'VARILUX', 'TRANSITIONS', 'STELLEST', 'LENSCRAFTERS', 'SUNGLASS HUT', 'VISION EXPRESS', 'APOLLO', 'RAY-BAN META', 'NUANCE AUDIO'];
const S8: React.FC<{tChoice: number; tBrands: number; tShops: number; tSmaller: number; end: number}> = ({tChoice, tBrands, tShops, tSmaller, end}) => {
  const f = useCurrentFrame();
  const th = prog(f, tSmaller - 4, 24); const wm = prog(f, end - 40, 16);
  const pos = TAGS.map((_, i) => ({x: 200 + (i % 3) * 305, y: 470 + Math.floor(i / 3) * 112}));
  const pick = (i: number) => (i === 0 || i === 1 ? prog(f, tBrands - 2, 10) : i === 6 || i === 7 ? prog(f, tShops - 2, 10) : 0) * (1 - th);
  return (
    <AbsoluteFill>
      <Kicker text="MANY LABELS, ONE OWNER" at={-20} />
      <Svg>
        {pos.map((p, i) => <path key={`t${i}`} d={`M${p.x} ${p.y + 26} C${p.x} ${p.y + 160} 505 ${920} 505 1010`} fill="none" stroke={C.gold} strokeWidth={2.5} opacity={0.8} {...draw(prog(f, tSmaller - 4 + (i % 4) * 3, 20))} />)}
        {pos.map((p, i) => <g key={i} transform={`translate(0 ${Math.sin(f / 18 + i) * 4})`}><Tag x={p.x} y={p.y} text={TAGS[i]} w={250} gold={th > 0.5} s={pulse(f, i < 2 ? tBrands + 4 : i === 6 || i === 7 ? tShops + 4 : -99, 0.06)} o={prog(f, -10 + i * 2, 10)} />{pick(i) > 0 && <rect x={p.x - 133} y={p.y - 34} width={266} height={68} rx={8} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={pick(i)} />}</g>)}
        <Tx x={352} y={478} t="OR" size={22} col={C.goldHi} o={pick(0)} />
        <Tx x={352} y={814} t="OR" size={22} col={C.goldHi} o={pick(6)} />
        <g transform={`translate(505 1030) scale(${th * pulse(f, tSmaller + 20, 0.1)})`}><circle r={30} fill={GFILL} stroke={C.goldHi} strokeWidth={5} filter={GLOW} /><path d="M-14 8 L0 -12 L14 8 Z M-16 12 L16 12" stroke={C.goldHi} strokeWidth={3} fill="none" /></g>
        {f < tChoice && null}
      </Svg>
      <Source text="GROUP BRANDS AND RETAILERS AS LISTED BY ESSILORLUXOTTICA, JUL 2026" at={-20} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1158, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const EssilorLuxotticaOneOwner: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, w: string, n = 0) => WT(`L${i + 1}`, w, n) - cut[i];
  const scenes = [
    <S1 tRay={r(0, 'ray')} tVar={r(0, 'varilux')} tSun={r(0, 'sunglass')} tThree={r(0, 'three')} tOne={r(0, 'one')} />,
    <S2 tCalled={r(1, 'called')} tStep={r(1, 'step')} tLens={r(1, 'lens')} t300={r(1, '300')} tPro={r(1, 'professionals')} />,
    <S3 tRay={r(2, 'ray')} tOak={r(2, 'oakley')} tOwn={r(2, 'own')} tPrada={r(2, 'prada')} tChanel={r(2, 'chanel')} tLic={r(2, 'license')} />,
    <S4 tLens={r(3, 'lenscrafters')} tSun={r(3, 'sunglass')} tAlmost={r(3, 'almost')} t20={r(3, '20')} />,
    <S5 tOne={r(4, 'one')} tPay={r(4, 'pay')} tComp={r(4, 'company')} tThree={r(4, 'three')} />,
    <S6 tIn={r(5, 'in')} tNum={r(5, '€28')} tMore={r(5, 'more')} tShops={r(5, 'shops')} />,
    <S7 tMeta={r(6, 'meta')} tAi={r(6, 'ai')} tRay={r(6, 'ray')} />,
    <S8 tChoice={r(7, 'choice')} tBrands={r(7, 'brands')} tShops={r(7, 'shops')} tSmaller={r(7, 'smaller')} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [760, 740, 640, 800, 860, 780, 680, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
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
      <Audio src={staticFile('cb/essilorluxottica-one-owner/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <SFX key={i} at={cut[i] - 18} file="whoosh.wav" vol={0.05} />)}
      <SFX at={WT('L1', 'owner') + 16} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L2', '300') + 22} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', 'own') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', '20') + 22} file="cb_tick.wav" vol={0.14} />
      {['one', 'pay', 'company'].map((w) => <SFX key={w} at={WT('L5', w) + 20} file="cb_tick.wav" vol={0.12} />)}
      <SFX at={WT('L6', 'billion') + 26} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L8', 'looks') + 16} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
