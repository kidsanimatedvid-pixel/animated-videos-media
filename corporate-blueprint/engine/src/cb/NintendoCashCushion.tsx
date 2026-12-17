// Corporate Blueprint #020 — How Nintendo survived three years of losses: the cash cushion it was criticised for
// (Nintendo Annual Report FY3/2014: operating losses ¥37,320M, ¥36,410M, ¥46,425M for the years to March 2012, 2013, 2014; 31 Mar 2014 balance sheet:
//  cash and deposits ¥474,297M + securities ¥320,918M = ¥795,215M (US$7.72B at the report's ¥103/$); long-term loans ¥7M, no short-term loans;
//  R&D ¥53,447M → ¥71,718M (+34%); Wii U hardware 2.72M units in the year. Forecast 9.00M: results release 24 Apr 2013, p. sales units table.
//  Satoru Iwata: AGM Q&A 27 Jun 2013 (layoffs) and briefing Q&A 29 Jul 2011 ("this business has very high risks"). Pay cut: Engadget / Nintendo World Report, 29 Jan 2014.
//  Lifetime units at 30 Sep 2026 (Nintendo IR): Switch 157.20M, DS 154.02M, Wii U 13.56M.
//  Our arithmetic: 37.3 + 36.4 + 46.4 = ¥120.2B ≈ $1.2B at ¥103; 795.2 / 46.4 = 17.1; 71.7 / 53.4 = +34%.)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './nintendo-cash-cushion.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const NCC_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%'-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);
const Coin: React.FC<{x: number; y: number; r?: number; spin?: number; o?: number}> = ({x, y, r = 20, spin = 0, o = 1}) => {
  const sx = Math.max(0.12, Math.abs(Math.cos(spin)));
  return <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={o} stroke={C.gold} strokeWidth={3} fill={GFILL}><circle r={r} /><circle r={r * 0.62} strokeWidth={2} fill="none" /><path d={`M0 ${-r * 0.32} L0 ${r * 0.32}`} strokeWidth={4} strokeLinecap="round" /></g>;
};
// A made-up tiny platform game: hills scrolling, a ball hopping over blocks (no real game's art)
const MiniGame: React.FC<{x: number; y: number; w: number; h: number; id: string; gold?: boolean; on?: number}> = ({x, y, w, h, id, gold = false, on = 1}) => {
  const f = useCurrentFrame();
  const c = gold ? C.gold : C.white; const u = w / 100; const g = h * 0.8; const t = (f % 28) / 28; const hop = 4 * t * (1 - t);
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><rect width={w} height={h} rx={4} /></clipPath>
      <rect width={w} height={h} rx={4} fill={C.obsidian} stroke={c} strokeWidth={2.5} />
      <g clipPath={`url(#${id})`} opacity={on}>
        {[0, 1, 2].map((i) => { const xx = ((i * 70 - f * 0.5) % 210 + 210) % 210 - 60; return <path key={i} d={`M${xx * u} ${g} q${18 * u} ${-h * 0.42} ${36 * u} 0`} fill={FILL} stroke={C.line} strokeWidth={2} />; })}
        <path d={`M0 ${g} L${w} ${g}`} stroke={c} strokeWidth={3} />
        {[0, 1].map((i) => { const xx = ((i * 64 + 40 - f * (64 / 28)) % 128 + 128) % 128 - 14; return <rect key={i} x={xx * u} y={g - h * 0.17} width={10 * u} height={h * 0.17} fill={gold ? C.gold : FILL} stroke={c} strokeWidth={2} />; })}
        <circle cx={30 * u} cy={g - h * 0.09 - hop * h * 0.45} r={h * 0.085} fill={C.goldHi} />
      </g>
    </g>
  );
};
// Generic hand-held game tablet, centred on x,y
const Pad: React.FC<{x: number; y: number; w?: number; gold?: boolean; o?: number; p?: number; rot?: number; fillFrac?: number; dashed?: boolean; children?: React.ReactNode}> = ({x, y, w = 200, gold = false, o = 1, p = 1, rot = 0, fillFrac, dashed = false, children}) => {
  const h = w * 0.52, c = gold ? C.gold : C.white, sw = Math.max(3, w / 70);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o} stroke={c} strokeWidth={sw} fill={gold ? GFILL : FILL}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.2} {...(dashed ? {strokeDasharray: '10 8', strokeDashoffset: 0} : draw(p))} fillOpacity={dashed ? 0.35 : p} />
      {fillFrac !== undefined && <><clipPath id={`pf${Math.round(x)}-${Math.round(y)}`}><rect x={-w / 2} y={-h / 2} width={w * fillFrac} height={h} /></clipPath><g clipPath={`url(#pf${Math.round(x)}-${Math.round(y)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.2} fill={C.gold} stroke={C.goldHi} /></g></>}
      <rect x={-w * 0.29} y={-h * 0.34} width={w * 0.58} height={h * 0.68} rx={4} fill={C.obsidian} strokeWidth={sw * 0.7} opacity={p} />
      <circle cx={-w * 0.395} cy={-h * 0.08} r={w * 0.05} fill="none" strokeWidth={sw * 0.7} opacity={p} />
      <circle cx={w * 0.395} cy={h * 0.08} r={w * 0.05} fill="none" strokeWidth={sw * 0.7} opacity={p} />
      {children}
    </g>
  );
};

// ---------- scenes ----------
const S1: React.FC<{tThree: number; tYears: number; tRow: number; tWorst: number; tSpent: number}> = ({tThree, tYears, tRow, tWorst, tSpent}) => {
  const f = useCurrentFrame();
  const top = 668, k = 7.4;
  const bars = [{x: 140, v: 37.3, t: '−¥37B', y: 'YEAR TO\nMAR 2012', at: tThree}, {x: 335, v: 36.4, t: '−¥36B', y: 'YEAR TO\nMAR 2013', at: tYears}, {x: 530, v: 46.4, t: '−¥46B', y: 'YEAR TO\nMAR 2014', at: tRow}];
  const up = prog(f, tSpent - 6, 20);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 20 · NINTENDO'S BAD YEARS" at={-20} />
      <Big x={70} y={398} w={870} size={126} align="center" text="≈$1.2B LOST" o={1} color={C.white} s={pulse(f, 10, 0.04) * pulse(f, WT('L1', 'lost') + 4, 0.06)} />
      <Svg>
        <rect x={92} y={548} width={826} height={578} rx={44} fill="rgba(7,9,13,0.55)" stroke={C.line} strokeWidth={5} />
        <rect x={112} y={568} width={786} height={538} rx={30} fill="none" stroke={C.line} strokeWidth={2} />
        {Array.from({length: 18}, (_, i) => <line key={i} x1={116} x2={894} y1={584 + ((i * 30 + f * 0.8) % 518)} y2={584 + ((i * 30 + f * 0.8) % 518)} stroke="rgba(120,160,215,0.07)" strokeWidth={8} />)}
        <line x1={128} y1={top} x2={882} y2={top} stroke={C.gold} strokeWidth={4} />
        {bars.map((b, i) => {
          const hot = Math.max(0, 1 - Math.abs(f - b.at - 5) / 12); const worst = i === 2 ? prog(f, tWorst, 12) : 0; const h = b.v * k;
          return (
            <g key={i} opacity={i < 2 ? 1 - 0.5 * prog(f, tWorst, 12) : 1}>
              {[0, 1, 2, 3, 4].map((j) => { const t = ((f * 1.7 + j * 14 + i * 9) % 70) / 70; return <Coin key={j} x={b.x + 80 + Math.sin(j * 5 + i) * 50} y={top + h - 24 + t * t * (1092 - top - h)} r={21} spin={f / 5 + j} o={Math.min(1, (1 - t) * 2.2)} />; })}
              <rect x={b.x} y={top} width={160} height={h} fill={FILL} stroke={hot > 0.2 || worst > 0.5 ? C.goldHi : C.white} strokeWidth={4 + hot * 3 + worst * 2} filter={hot > 0.2 || worst > 0.5 ? GLOW : undefined} />
              <path d={`M${b.x} ${top + h - 16} q40 ${Math.sin(f / 7 + i) * 9} 80 0 t80 0`} stroke={C.line} strokeWidth={3} fill="none" />
              <Tx x={b.x + 80} y={top + 150} t={b.t} size={43 + hot * 4} mono={false} ls={-1} />
            </g>
          );
        })}
        {up > 0 && <g filter={GLOW}><path d={`M740 1086 L740 ${mix(1086, 770, up)} L716 ${mix(1086, 770, up)} L792 ${mix(1066, 690, up)} L868 ${mix(1086, 770, up)} L844 ${mix(1086, 770, up)} L844 1086 Z`} fill={C.gold} stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" /><Tx x={792} y={930} t="SPENT" size={25} col={C.obsidian} o={cl(up * 2 - 1)} ls={0} /><Tx x={792} y={962} t="MORE" size={25} col={C.obsidian} o={cl(up * 2 - 1)} ls={0} /></g>}
        {up === 0 && <g opacity={0.5 + 0.5 * Math.sin(f / 4)}><Tx x={792} y={860} t="?" size={110} mono={false} col={C.gold} /></g>}
      </Svg>
      {bars.map((b, i) => <Label key={i} x={b.x - 10} y={586} w={180} text={b.y} o={1} size={21} ls={1} color={C.white} />)}
      <Source text="Operating losses, Annual Report Mar 2014 · $1 = ¥103" at={-20} y={1168} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tNine: number; tEnd: number; tUnder: number}> = ({tNine, tEnd, tUnder}) => {
  const f = useCurrentFrame();
  const pos = Array.from({length: 9}, (_, i) => ({x: 215 + (i % 3) * 290, y: 660 + Math.floor(i / 3) * 170}));
  const fr = [1, 1, 0.72];
  return (
    <AbsoluteFill>
      <Kicker text="THE WII U, YEAR TO MARCH 2014" at={0} />
      <Svg>
        {pos.map((q, i) => {
          const a = (i * (tNine + 6)) / 9; const p = cl((f - a) / 10); const gone = i > 2 ? prog(f, tEnd + (i - 3) * 2, 22) : 0;
          const fl = i < 3 ? fr[i] * prog(f, tUnder - 4 + i * 5, 10) : 0;
          return <g key={i} transform={`translate(0 ${(1 - p) * 30 + gone * 26 + Math.sin(f / 14 + i) * 2})`}><Pad x={q.x} y={q.y} w={226} o={p * (1 - gone * 0.72)} dashed={fl === 0} gold={fl > 0} fillFrac={fl > 0 ? fl : undefined} rot={gone * (i % 2 ? 5 : -5)}>{fl > 0.1 && <Tx x={0} y={12} t={i < 2 ? '1M' : '0.72M'} size={32} mono={false} ls={0} col={C.goldHi} />}</Pad></g>;
        })}
      </Svg>
      <Label x={70} y={392} w={400} align="left" text="FORECAST" o={cl(f / 8)} color={C.white} size={26} />
      <Big x={70} y={428} size={112} text="9 million" o={cl((f - 6) / 10) * (1 - 0.45 * prog(f, tUnder, 10))} color={C.white} w={860} />
      <Label x={640} y={392} w={300} align="right" text="SOLD" o={cl((f - tUnder) / 6)} size={26} />
      <Big x={540} y={428} w={390} align="right" size={112} text="2.72M" o={cl((f - tUnder) / 6)} s={pulse(f, tUnder + 8, 0.12)} />
      <Source text="1 device = 1M · Nintendo, 24 Apr 2013 and 7 May 2014" at={6} y={1150} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tCut: number; tHalf: number; tDoubt: number; tFear: number; tLay: number; tGreat: number}> = ({tCut, tHalf, tDoubt, tFear, tLay, tGreat}) => {
  const f = useCurrentFrame();
  const b = prog(f, tDoubt - 4, 14); const tear = Math.max(0, f - tHalf + 2);
  const zig = 'L250 762 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l16 -14';
  const zigR = 'M250 762 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l26 -14 l26 14 l16 -14';
  const dark = prog(f, tFear + 4, 16);
  return (
    <AbsoluteFill>
      <Kicker text={f < tDoubt - 4 ? 'THE PRESIDENT, SATORU IWATA' : 'WHY NOT CUT THE STAFF?'} at={f < tDoubt - 4 ? 0 : tDoubt - 4} />
      {b < 1 && <AbsoluteFill style={{opacity: 1 - b, transform: `translateX(${-b * 60}px)`}}>
        <Svg>
          <g stroke={C.white} strokeWidth={4} fill={FILL} strokeLinejoin="round">
            <g transform={`translate(0 ${-Math.min(26, tear * 2)})`}>
              <path d={`M760 762 L760 440 L250 440 ${zig} Z`} />
              <Tx x={505} y={506} t="PAY SLIP" size={40} ls={10} />
              <path d="M290 540 L720 540" strokeWidth={2} /><Tx x={290} y={592} a="start" t="PRESIDENT" size={30} col={C.gold} /><Tx x={720} y={592} a="end" t="NINTENDO" size={30} />
              {[630, 668, 706].map((y, i) => <path key={y} d={`M290 ${y} L${290 + (430 - i * 60) * prog(f, 2 + i * 6, 18)} ${y}`} strokeWidth={6} stroke={C.line} />)}
            </g>
            <g transform={`translate(${tear * 2.2} ${tear * tear * 0.55}) rotate(${tear * 0.9} 505 900)`} opacity={cl(1.4 - tear / 13)}>
              <path d={`${zigR} L760 1060 L250 1060 Z`} />
              {[826, 872, 918, 964].map((y, i) => <path key={y} d={`M290 ${y} L${290 + (430 - (i % 2) * 110) * prog(f, 6 + i * 5, 18)} ${y}`} strokeWidth={6} stroke={C.line} />)}
              <Coin x={680} y={1010} r={26} spin={f / 9} />
            </g>
          </g>
          <path d="M210 762 L800 762" stroke={C.gold} strokeWidth={4} strokeDasharray="16 12" strokeDashoffset={-f * 2} opacity={cl((f - tCut + 6) / 8) * cl(1 - tear / 6)} />
        </Svg>
        <Big x={70} y={850} w={870} align="center" size={210} text="−50%" o={cl((tear - 9) / 7)} s={pulse(f, tHalf + 12, 0.1)} />
        <Label x={70} y={1060} w={870} text="FOR FIVE MONTHS · OTHER DIRECTORS 20–30%" o={cl((tear - 10) / 8)} size={25} color={C.white} ls={1} />
      </AbsoluteFill>}
      {b > 0 && <AbsoluteFill style={{opacity: b, transform: `translateX(${(1 - b) * 60}px)`}}>
        <Svg>
          <line x1={70} y1={1006} x2={940} y2={1006} stroke={C.line} strokeWidth={4} />
          {[215, 505, 795].map((x, i) => {
            const on = 1 - 0.95 * cl(dark * 1.6 - i * 0.3);
            return (
              <g key={x}>
                <g filter={on > 0.6 ? GLOW : undefined}><MiniGame x={x - 108} y={690} w={216} h={140} id={`dev${i}`} gold={on > 0.6} on={on} /></g>
                {on < 0.5 && <Tx x={x} y={784} t="?" size={72} mono={false} o={prog(f, tGreat - 4 + i * 3, 8)} col={C.white} />}
                <path d={`M${x} 830 L${x} 856 M${x - 40} 858 L${x + 40} 858`} stroke={C.white} strokeWidth={5} />
                <g stroke={C.white} strokeWidth={4} fill={FILL} transform={`translate(0 ${Math.sin(f / 8 + i * 2) * 2 + dark * 8})`}>
                  <path d={`M${x - 64} 1004 C${x - 64} 930 ${x - 36} 918 ${x} 918 C${x + 36} 918 ${x + 64} 930 ${x + 64} 1004 Z`} /><circle cx={x} cy={886} r={30} />
                </g>
              </g>
            );
          })}
          <g transform={`translate(0 ${mix(-190, 0, prog(f, tLay - 12, 14)) + Math.sin(f / 10) * 4})`} opacity={cl((f - tLay + 12) / 8)}>
            <path d="M300 410 L300 440 M710 410 L710 440" stroke={C.white} strokeWidth={4} /><rect x={240} y={440} width={530} height={150} rx={8} fill={C.obsidian} stroke={C.white} strokeWidth={5} /><Tx x={505} y={540} t="LAYOFFS" size={78} mono={false} ls={4} />
            <path d="M250 590 L120 690 L890 690 L760 590 Z" fill="rgba(0,0,0,0.35)" />
          </g>
        </Svg>
        <Label x={70} y={1036} w={870} text={'“FEAR THAT THEY MAY BE LAID OFF”\nIWATA TO SHAREHOLDERS, JUNE 2013'} o={cl((f - tFear) / 8)} size={26} color={C.goldHi} ls={1} />
      </AbsoluteFill>}
      {f < tDoubt - 4 ? <Source text="Engadget (AFP) and Nintendo World Report, 29 Jan 2014" at={2} y={1150} /> : <Source text="AGM, Jun 2013 · In 2014 its European arm cut ~130 jobs" at={tDoubt - 2} y={1150} />}
    </AbsoluteFill>
  );
};

const S4: React.FC<{tCush: number; tBn: number; tLoans: number}> = ({tCush, tBn, tLoans}) => {
  const f = useCurrentFrame();
  const land = tCush + 4; const slide = cl(f / (land - 10)); const fall = cl((f - land + 10) / 10);
  const t2 = Math.max(0, f - land); const bounce = t2 < 24 ? 4 * (t2 / 24) * (1 - t2 / 24) * 120 : t2 < 40 ? 4 * ((t2 - 24) / 16) * (1 - (t2 - 24) / 16) * 36 : 0;
  const px = f < land - 10 ? mix(150, 470, slide) : mix(470, 520, fall); const py = f < land - 10 ? mix(440, 560, slide * slide) : mix(560, 760, fall * fall) - bounce;
  const sq = t2 > 0 ? Math.exp(-t2 / 10) * Math.cos(t2 / 3.2) * 34 : 0;
  const y0 = 812 + sq, yb = 1072;
  return (
    <AbsoluteFill>
      <Kicker text="THE CUSHION" at={0} />
      <Svg>
        <path d="M70 478 L190 492 L300 520 L430 606 L470 612" fill="none" stroke={C.white} strokeWidth={6} strokeLinejoin="round" {...draw(prog(f, -6, 20))} opacity={1 - 0.6 * cl(t2 / 20)} />
        <path d="M470 612 L470 800" stroke={C.line} strokeWidth={4} strokeDasharray="8 10" opacity={0.8} />
        <g filter={GLOW}>
          <path d={`M130 ${y0 + 10} C300 ${y0 - 22 + sq} 710 ${y0 - 22 + sq} 880 ${y0 + 10} C918 ${y0 + 40} 918 ${yb - 50} 880 ${yb} C700 ${yb + 22} 310 ${yb + 22} 130 ${yb} C92 ${yb - 50} 92 ${y0 + 40} 130 ${y0 + 10} Z`} fill={GFILL} stroke={C.gold} strokeWidth={6} />
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${190 + i * 126} ${y0 + 6} C${178 + i * 126} ${y0 + 80} ${202 + i * 126} ${yb - 70} ${190 + i * 126} ${yb + 6}`} stroke={C.goldLo} strokeWidth={2.5} fill="none" opacity={0.55} />)}
        {Array.from({length: 12}, (_, i) => { const t = t2 / 26; const a = (i / 12) * Math.PI; return t > 0 && t < 1 ? <Coin key={i} x={510 + Math.cos(a) * 420 * t} y={820 - Math.sin(a) * 260 * t + t * t * 150} r={15} spin={f / 4 + i} o={1 - t} /> : null; })}
        <Pad x={px} y={py} w={250} rot={f < land - 10 ? mix(0, 18, slide) : mix(18, 0, fall) + Math.sin(t2 / 6) * 5 * Math.exp(-t2 / 20)}><g transform="translate(0 0)"><path d="M-30 12 q30 -34 60 0 M-26 -16 l10 10 M-16 -16 l-10 10 M16 -16 l10 10 M26 -16 l-10 10" fill="none" strokeWidth={4} opacity={1 - prog(f, land + 14, 8)} /><path d="M-30 4 q30 30 60 0 M-21 -16 l0 6 M21 -16 l0 6" fill="none" strokeWidth={5} stroke={C.goldHi} strokeLinecap="round" opacity={prog(f, land + 14, 8)} /></g></Pad>
        {/* loan tag */}
        <g transform={`translate(772 560) rotate(${Math.sin(f / 9) * 4})`} opacity={cl((f - tLoans + 4) / 8)}>
          <path d="M0 -64 L0 -40" stroke={C.white} strokeWidth={4} /><path d="M-148 -40 L148 -40 L148 96 L-148 96 Z" fill={C.obsidian} stroke={C.white} strokeWidth={4} />
          <Tx x={0} y={2} t="LOANS" size={26} ls={5} col={C.gold} /><Tx x={0} y={66} t="¥7M" size={62} mono={false} ls={-1} />
        </g>
      </Svg>
      <Big x={70} y={884} w={870} align="center" size={170} text="$7.7B" o={cl((f - tBn + 6) / 8)} s={pulse(f, tBn + 6, 0.08)} />
      <Label x={70} y={1104} w={870} text="CASH + SHORT-TERM SECURITIES" o={cl((f - tBn) / 8)} size={26} color={C.white} />
      <Source text="Balance sheet, 31 Mar 2014 · $1 = ¥103 · ¥7M ≈ $68,000" at={6} y={1160} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tEnough: number; tSev: number}> = ({tEnough, tSev}) => {
  const f = useCurrentFrame();
  const st = tEnough + 8, per = (tSev + 6 - st) / 17;
  const n = Math.max(0, Math.min(17, Math.floor((f - st) / per - 0.3) + 1));
  const pos = Array.from({length: 17}, (_, i) => { const row = Math.floor(i / 6); const c = i % 6; const inRow = row === 2 ? 5 : 6; return {x: 505 + (c - (inRow - 1) / 2) * 142, y: 660 + row * 160}; });
  return (
    <AbsoluteFill>
      <Kicker text="HOW LONG COULD IT LAST?" at={0} />
      <Big x={70} y={392} w={870} align="center" size={190} text={`×${n}`} o={cl((f - st + 2) / 5)} s={pulse(f, tSev + 10, 0.12)} />
      <Svg>
        {pos.map((q, i) => {
          const at = st + i * per; const p = cl((f - at) / 7); const a = cl((f + 6 - i * 0.6) / 8); const sx = Math.max(0.05, Math.abs(Math.cos(p * Math.PI)));
          const g = p > 0.5; const wave = f > tSev + 12 ? Math.max(0, Math.sin((f - tSev - 12) / 5 - i * 0.5)) * 6 : 0;
          return <g key={i} transform={`translate(${q.x} ${q.y - wave}) scale(${sx} 1)`} opacity={a}><circle r={62} fill={g ? GFILL : FILL} stroke={g ? C.gold : C.white} strokeWidth={5} filter={p > 0.5 && p < 1 ? GLOW : undefined} />{g ? <><circle r={48} fill="none" stroke={C.goldLo} strokeWidth={2.5} /><path d="M-20 2 L-6 17 L22 -15" fill="none" stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></> : <Tx x={0} y={12} t="−46" size={36} mono={false} ls={-1} />}</g>;
        })}
      </Svg>
      <Label x={70} y={1082} w={870} text="¥795B ÷ ¥46.4B LOSS = 17.1" o={cl((f - 8) / 8)} size={27} color={C.white} ls={2} />
      <Source text="1 coin = one loss the size of that year's · our arithmetic" at={4} y={1150} />
    </AbsoluteFill>
  );
};

const Walker: React.FC<{x: number; y: number; tilt: number; step: number; sc?: number}> = ({x, y, tilt, step, sc = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${sc})`} stroke={C.white} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M0 -84 L${-13 * step} -42 L${-20 * step} 0 M0 -84 L${13 * step} -42 L${20 * step} 0`} /><path d="M0 -84 L0 -150" strokeWidth={13} /><circle cx={0} cy={-182} r={21} fill={FILL} strokeWidth={6} />
    <path d="M0 -142 L-34 -116 M0 -142 L34 -116" strokeWidth={7} /><path d="M-190 -104 Q0 -134 190 -104" stroke={C.gold} strokeWidth={6} />
  </g>
);
const S6: React.FC<{tWhy: number; tMuch: number; tSaid: number; tHigh: number; tRisks: number; end: number}> = ({tWhy, tMuch, tSaid, tHigh, tRisks}) => {
  const f = useCurrentFrame();
  const ropeY = 800, netY = 1010; const slip = tHigh; const hit = slip + 13;
  const wx = mix(275, 600, cl(f / slip)); const t3 = f - hit;
  const inAir = f >= slip; const b = t3 > 0 ? (t3 < 22 ? 4 * (t3 / 22) * (1 - t3 / 22) * 90 : 0) : 0;
  const wy = !inAir ? ropeY - Math.abs(Math.sin(f / 5)) * 4 : t3 < 0 ? mix(ropeY, netY + 24, Math.pow((f - slip) / 13, 2)) : netY + 4 - b;
  const sag = t3 > 0 ? Math.exp(-t3 / 9) * Math.cos(t3 / 3) * 44 : 0;
  const tilt = !inAir ? Math.sin(f / 7) * (5 + 8 * cl((f - tSaid) / 30)) : t3 < 0 ? mix(10, 26, (f - slip) / 13) : mix(26, -4, cl(t3 / 14));
  const q = cl((f - tSaid + 2) / 8); const bub = (at: number) => prog(f, at, 10) * (1 - q);
  const rope = (x: number) => ropeY + (!inAir ? 16 * (1 - Math.abs(x - wx) / 420) : Math.sin(f / 2) * 8 * Math.exp(-(f - slip) / 10));
  return (
    <AbsoluteFill>
      <Kicker text="WHY SO MUCH CASH?" at={0} />
      <Svg>
        {[[118, -1], [892, 1]].map(([x, d]) => <g key={x} stroke={C.line} strokeWidth={7} strokeLinecap="round"><path d={`M${x} ${ropeY} L${x} 1100 M${x - 30} 1100 L${x + 30} 1100`} /><path d={`M${x} ${ropeY} L${x + d * 22} ${ropeY - 22}`} /></g>)}
        <path d={`M118 ${ropeY} L${inAir ? 505 : wx} ${rope(wx)} L892 ${ropeY}`} fill="none" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
        <g stroke={C.gold} strokeWidth={4} fill="none" filter={t3 > 0 && t3 < 20 ? GLOW : undefined}>
          {[0, 24, 48].map((d) => <path key={d} d={`M118 ${netY - 40 + d * 0.5} Q505 ${netY + 70 + d + sag * 2} 892 ${netY - 40 + d * 0.5}`} strokeWidth={d ? 2.5 : 6} />)}
          {Array.from({length: 17}, (_, i) => { const u = i / 16; const x = 118 + 774 * u; const y = (d: number) => { const e = netY - 40 + d * 0.5, m = netY + 70 + d + sag * 2; return (1 - u) * (1 - u) * e + 2 * u * (1 - u) * m + u * u * e; }; return <path key={i} d={`M${x} ${y(0)} L${x + 14} ${y(48)} M${x} ${y(0)} L${x - 14} ${y(48)}`} strokeWidth={2} opacity={0.8} />; })}
        </g>
        {[0, 1, 2, 3].map((i) => <Coin key={i} x={250 + i * 170} y={netY + 6 + Math.sin((i + 0.6)) * 8 + sag * 0.6 + (i % 2) * 8} r={20} spin={f / 12 + i} />)}
        <Walker x={wx} y={wy} tilt={tilt} step={inAir ? 0.9 : Math.sin(f / 5)} />
        {f > tSaid && <g stroke={C.line} strokeWidth={4} fill="none" strokeLinecap="round" opacity={cl((f - tSaid) / 10)}>{[0, 1, 2, 3].map((i) => { const x = ((f * 12 + i * 210) % 700) + 70; return <path key={i} d={`M${x} ${640 + i * 40} q40 -18 80 0 t80 0`} />; })}</g>}
        {[{x: 250, y: 470, w: 330, t: 'TOO MUCH CASH?', at: 2}, {x: 660, y: 452, w: 400, t: 'WHY HOLD SO MUCH?', at: tWhy}, {x: 765, y: 566, w: 330, t: 'WHY NOT USE IT?', at: tMuch - 14}].map((u, i) => { const p = bub(u.at); return <g key={i} opacity={p} transform={`translate(${u.x} ${u.y + Math.sin(f / 10 + i * 2) * 4}) scale(${0.8 + 0.2 * p})`}><path d={`M${-u.w / 2} -40 L${u.w / 2} -40 L${u.w / 2} 34 L10 34 L-14 60 L-18 34 L${-u.w / 2} 34 Z`} fill={C.obsidian} stroke={C.white} strokeWidth={3.5} strokeLinejoin="round" /><Tx x={0} y={8} t={u.t} size={30} ls={1} /></g>; })}
      </Svg>
      <div style={{position: 'absolute', left: 70, top: 384, width: 870, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 76, lineHeight: 1.02, color: C.goldHi, opacity: q}}>“this business has<br />very high risks”</div>
      <Label x={70} y={546} w={870} text="SATORU IWATA, JULY 2011" o={q} size={25} color={C.white} />
      <Label x={70} y={1104} w={870} text="THE NET = THE CASH" o={cl((f - 6) / 8)} size={25} />
      <Source text="Investor Q&A, 29 Jul 2011 · questions are paraphrased" at={4} y={1160} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tRes: number; tRose: number; tThird: number}> = ({tRes, tRose, tThird}) => {
  const f = useCurrentFrame();
  const p = cl((f + 4) / (tThird + 14)); const cx = 500, cy = 610, w = 560, h = 250;
  const per = 2 * (w + h); const d = (p * per) % per;
  const pt = d < w ? [cx - w / 2 + d, cy - h / 2] : d < w + h ? [cx + w / 2, cy - h / 2 + d - w] : d < 2 * w + h ? [cx + w / 2 - (d - w - h), cy + h / 2] : [cx - w / 2, cy + h / 2 - (d - 2 * w - h)];
  const g1 = prog(f, 0, 14), g2 = prog(f, tRes, Math.max(16, tThird - tRes));
  return (
    <AbsoluteFill>
      <Kicker text="RESEARCH & DEVELOPMENT" at={0} />
      <Svg>
        <path d="M90 420 L920 420 L920 800 L90 800 Z" fill="rgba(12,23,38,0.7)" stroke={C.line} strokeWidth={5} />
        {Array.from({length: 19}, (_, i) => <path key={i} d={`M${112 + i * 43.5} 420 L${112 + i * 43.5} ${i % 5 === 0 ? 440 : 431}`} stroke={C.line} strokeWidth={3} />)}
        <g fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round">
          <path d={`M${cx - w / 2} ${cy - h / 2} l${w} 0 l0 ${h} l${-w} 0 Z`} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} filter={GLOW} />
          <rect x={cx - 170} y={cy - 92} width={340} height={184} rx={6} strokeWidth={4} {...draw(prog(f, 8, 34))} />
          {[-225, 225].map((x, i) => <circle key={x} cx={cx + x} cy={cy + (i ? 40 : -40)} r={30} strokeWidth={4} {...draw(prog(f, 16 + i * 10, 24))} />)}
          {[0, 1, 2].map((i) => <circle key={i} cx={cx + 203 + i * 22} cy={cy - 40} r={7} strokeWidth={3} opacity={cl((f - 34 - i * 5) / 5)} />)}
          <g stroke={C.white} strokeWidth={2.5} opacity={0.7 * prog(f, 14, 14)}><path d={`M${cx - w / 2} 452 L${cx + w / 2} 452 M${cx - w / 2} 444 l0 16 M${cx + w / 2} 444 l0 16`} {...draw(prog(f, 14, 26))} /><path d={`M${cx - 320} ${cy - h / 2} l0 ${h}`} {...draw(prog(f, 24, 26))} /></g>
        </g>
        <Tx x={cx} y={cy + 12} t="NEXT CONSOLE" size={28} col={C.white} o={prog(f, 26, 12) * 0.85} ls={4} />
        <g transform={`translate(${pt[0]} ${pt[1]}) rotate(${-32 + Math.sin(f / 3) * 4}) scale(0.72)`}><path d="M0 0 L12 -34 L28 -130 L4 -134 L-10 -38 Z" fill={FILL} stroke={C.white} strokeWidth={4} strokeLinejoin="round" /><path d="M12 -34 L-10 -38" stroke={C.white} strokeWidth={3} /></g>
        {/* bars */}
        <rect x={90} y={862} width={53.4 * 7.6 * g1} height={70} fill={FILL} stroke={C.white} strokeWidth={4} />
        <rect x={90} y={990} width={mix(53.4, 71.7, g2) * 7.6 * g1} height={70} fill={C.gold} stroke={C.goldHi} strokeWidth={4} filter={f > tRose ? GLOW : undefined} />
        <path d={`M${90 + 53.4 * 7.6} 846 L${90 + 53.4 * 7.6} 1074`} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-f} opacity={cl((f - 8) / 8)} />
      </Svg>
      <Label x={90} y={826} w={500} align="left" text="YEAR TO MAR 2013" o={cl(f / 8)} size={23} color={C.white} ls={1} />
      <Label x={90} y={954} w={500} align="left" text="YEAR TO MAR 2014, THE WORST ONE" o={cl((f - 6) / 8)} size={23} ls={1} />
      <Big x={112} y={872} size={50} text="¥53.4B" o={cl((f - 6) / 8)} color={C.white} />
      <Big x={112} y={1000} size={50} text="¥71.7B" o={cl((f - tRes) / 8)} color={C.obsidian} />
      <Big x={650} y={868} w={285} size={102} align="right" text="+34%" o={cl((f - tThird + 12) / 8)} s={pulse(f, tThird + 4, 0.1)} />
      <Source text="R&D expenses, Nintendo Annual Report, Mar 2014 (% is ours)" at={4} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tSwitch: number; tNin: number; tBest: number; tEver: number}> = ({tSwitch, tNin, tBest, tEver}) => {
  const f = useCurrentFrame();
  const out = prog(f, tSwitch - 14, 24); const k = 3.15;
  const rows = [{n: 'SWITCH', v: 157.2, t: '157.2M', g: true, at: tNin - 4}, {n: 'DS', v: 154.02, t: '154.0M', g: false, at: tNin + 8}, {n: 'WII U', v: 13.56, t: '13.6M', g: false, at: 8}];
  return (
    <AbsoluteFill>
      <Kicker text="MARCH 2017" at={0} />
      <Svg>
        <g stroke={C.white} strokeWidth={5} fill={FILL}>
          <rect x={110} y={420} width={440} height={270} rx={10} /><path d="M330 690 L330 716 M250 718 L410 718" />
        </g>
        <MiniGame x={128} y={438} w={404} h={234} id="tv" on={1 - 0.75 * out} />
        {/* dock + tablet lifting out, game carries on in hand */}
        <path d={`M540 560 C600 560 600 ${mix(700, 600, out)} ${mix(650, 660, out)} ${mix(640, 590, out)}`} stroke={C.gold} strokeWidth={4} fill="none" strokeDasharray="10 10" strokeDashoffset={-f * 3} opacity={0.9} />
        <g transform={`rotate(${Math.sin(f / 11) * 2 * out} 745 570)`} filter={out > 0.3 ? GLOW : undefined}>
          <Pad x={748} y={mix(650, 556, out)} w={370} gold={out > 0.3}><g transform={`translate(${-370 * 0.29} ${-370 * 0.52 * 0.34})`}><MiniGame x={0} y={0} w={370 * 0.58} h={370 * 0.52 * 0.68} id="hand" gold on={out} /></g></Pad>
        </g>
        <path d="M600 752 L600 690 L632 690 L632 724 L864 724 L864 690 L896 690 L896 752 Z" fill={FILL} stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
        {rows.map((r, i) => { const p = prog(f, r.at, 16); return <g key={r.n} opacity={cl((f - r.at + 4) / 6)}><Tx x={88} y={870 + i * 100} a="start" t={r.n} size={30} col={r.g ? C.gold : C.white} /><rect x={220} y={826 + i * 100} width={Math.max(4, r.v * k * p)} height={66} fill={r.g ? C.gold : FILL} stroke={r.g ? C.goldHi : C.white} strokeWidth={4} filter={r.g && f > tBest ? GLOW : undefined} /></g>; })}
        {f > tEver - 4 && <g transform={`translate(684 859) scale(${prog(f, tEver - 4, 10)}) rotate(${f * 1.2})`}><path d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z" fill={C.obsidian} /></g>}
      </Svg>
      {rows.map((r, i) => <Big key={r.n} x={220 + r.v * k + 18} y={838 + i * 100} size={44} text={r.t} o={cl((f - r.at - 8) / 8)} color={r.g ? C.goldHi : C.white} />)}
      <Source text="Lifetime units sold, Nintendo IR, 30 Sep 2026" at={4} y={1150} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tGuar: number; tHit: number; tPaid: number; tTry: number; end: number}> = ({tGuar, tHit, tPaid, tTry, end}) => {
  const f = useCurrentFrame();
  const inn = cl((f - tPaid + 12) / 20); const won = f > tPaid + 10; const wp = prog(f, tPaid + 10, 10);
  const cnt = Math.max(1, 9 - Math.floor(f / 9)); const cx = mix(150, 505, inn), cy = mix(930, 962, inn) - Math.sin(inn * Math.PI) * 130;
  const wm = prog(f, end - 34, 12);
  return (
    <AbsoluteFill>
      <Kicker text="WHAT THE CASH BOUGHT" at={0} />
      <Svg>
        <path d="M190 400 L820 400 L820 820 L870 880 L870 1140 L140 1140 L140 880 L190 820 Z" fill="rgba(12,23,38,0.85)" stroke={C.gold} strokeWidth={6} strokeLinejoin="round" />
        <path d="M190 820 L820 820 M140 880 L870 880" stroke={C.goldLo} strokeWidth={4} />
        <rect x={234} y={436} width={542} height={348} rx={26} fill={C.obsidian} stroke={won ? C.goldHi : C.white} strokeWidth={5} filter={won ? GLOW : undefined} />
        {!won && <g><Tx x={505} y={540} t="CONTINUE?" size={76} mono={false} ls={2} /><Tx x={505} y={690} t={`${cnt}`} size={140} mono={false} col={C.gold} /><Tx x={505} y={752} t={f > tGuar ? 'NO GUARANTEED WIN' : 'INSERT COIN'} size={28} o={f > tGuar ? 1 : 0.55 + 0.45 * Math.sin(f / 3)} ls={4} /></g>}
        {won && <g opacity={wp}><MiniGame x={248} y={450} w={514} h={320} id="again" gold /><Tx x={505} y={514} t="NEW GAME" size={58} mono={false} ls={2} col={C.goldHi} /></g>}
        {/* controls */}
        <g stroke={C.white} strokeWidth={5} fill={FILL}><path d={`M240 862 L${240 + Math.sin(f / 4) * (won ? 16 : 5)} 836`} strokeWidth={10} strokeLinecap="round" /><circle cx={240 + Math.sin(f / 4) * (won ? 20 : 6)} cy={830} r={16} /><ellipse cx={680} cy={851} rx={22} ry={10} /><ellipse cx={744} cy={851} rx={22} ry={10} /></g>
        <rect x={415} y={908} width={180} height={150} rx={12} fill={FILL} stroke={C.white} strokeWidth={5} />
        <rect x={497} y={930} width={16} height={66} rx={6} fill={C.obsidian} stroke={C.gold} strokeWidth={4} filter={won && f < tPaid + 28 ? GLOW : undefined} />
        <Tx x={505} y={1036} t="1 COIN" size={24} col={C.gold} ls={3} />
        {f > tHit - 60 && inn < 1 && <Coin x={cx} y={cy + (inn === 0 ? Math.sin(f / 6) * 8 : 0)} r={mix(52, 34, inn)} spin={inn === 0 ? f / 8 : mix(f / 8, Math.PI / 2, inn)} />}
        {won && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = cl((f - tPaid - 10) / 20); const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${505 + Math.cos(a) * (40 + 80 * t)} ${963 + Math.sin(a) * (40 + 60 * t)} l${Math.cos(a) * 22} ${Math.sin(a) * 22}`} stroke={C.goldHi} strokeWidth={5} strokeLinecap="round" opacity={1 - t} />; })}
      </Svg>
      <Label x={140} y={1078} w={730} text={f > tTry - 6 ? 'ANOTHER TRY' : '2014: THREE LOSSES IN A ROW'} o={1} size={28} color={f > tTry - 6 ? C.goldHi : C.white} ls={4} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1172, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const NintendoCashCushion: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tThree={WT('L1', 'three')} tYears={WT('L1', 'years')} tRow={WT('L1', 'row')} tWorst={WT('L1', 'worst')} tSpent={WT('L1', 'spent')} />,
    <S2 tNine={r(1, WT('L2', 'nine'))} tEnd={r(1, WT('L2', 'in'))} tUnder={r(1, WT('L2', 'under'))} />,
    <S3 tCut={r(2, WT('L3', 'cut'))} tHalf={r(2, WT('L3', 'half'))} tDoubt={r(2, WT('L3', 'doubted'))} tFear={r(2, WT('L3', 'fear'))} tLay={r(2, WT('L3', 'layoffs'))} tGreat={r(2, WT('L3', 'great'))} />,
    <S4 tCush={r(3, WT('L4', 'cushion'))} tBn={r(3, WT('L4', '$8'))} tLoans={r(3, WT('L4', 'almost'))} />,
    <S5 tEnough={r(4, WT('L5', 'enough'))} tSev={r(4, WT('L5', 'seventeen'))} />,
    <S6 tWhy={r(5, WT('L6', 'why'))} tMuch={r(5, WT('L6', 'much'))} tSaid={r(5, WT('L6', 'this'))} tHigh={r(5, WT('L6', 'high'))} tRisks={r(5, WT('L6', 'risks'))} end={cut[6] - cut[5]} />,
    <S7 tRes={r(6, WT('L7', 'research'))} tRose={r(6, WT('L7', 'rose'))} tThird={r(6, WT('L7', 'third'))} />,
    <S8 tSwitch={r(7, WT('L8', 'switch'))} tNin={r(7, WT('L8', "nintendo's"))} tBest={r(7, WT('L8', 'best'))} tEver={r(7, WT('L8', 'ever'))} />,
    <S9 tGuar={r(8, WT('L9', 'guarantee'))} tHit={r(8, WT('L9', 'hit'))} tPaid={r(8, WT('L9', 'paid'))} tTry={r(8, WT('L9', 'try'))} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [800, 800, 760, 900, 800, 900, 640, 640, 620];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 8 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.08}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/nintendo-cash-cushion/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {[1, 3, 5, 8].map((i) => <SFX key={i} at={cut[i] - 20} file="whoosh.wav" vol={0.055} />)}
      <SFX at={WT('L1', 'more') + 14} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L2', 'three') + 14} file="stamp.wav" vol={0.07} />
      <SFX at={WT('L4', 'cushion') + 18} file="cb_tick.wav" vol={0.13} />
      <SFX at={WT('L5', 'times') + 14} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', 'risks') + 14} file="stamp.wav" vol={0.06} />
      <SFX at={WT('L7', 'third') + 14} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L8', 'ever') + 14} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L9', 'try') + 14} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
