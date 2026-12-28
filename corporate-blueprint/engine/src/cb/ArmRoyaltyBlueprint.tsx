// Corporate Blueprint #031 — Arm: the company that sells the blueprint, not the chip
// Sources: Arm Holdings plc Form 20-F for the fiscal year ended 31 Mar 2026 (filed 26 May 2026): total revenue $4,920M (FY25 $4,007M),
//  royalty revenue $2,613M (FY25 $2,168M), license and other $2,307M; "market share in the mobile applications processor market of
//  greater than 99%"; "more than 350 billion Arm-based chips were reported as shipped cumulatively" (as of 31 Mar 2026); "royalty fees
//  based on average selling price of the customer's Arm-based chip or a fixed fee per chip"; "Established in 1990"; entry into
//  production silicon such as the Arm AGI CPU "may create real or perceived conflicts with companies that are important to our business".
//  Arm newsroom 24 Mar 2026: "Arm expands compute platform to silicon products in historic company first" (AGI CPU, AI data centers,
//  made by TSMC on 3nm, Meta lead partner). Cross-check: DatacenterDynamics 7 May 2026 ("FY26 royalty revenue increased by 21 percent to $2.61bn").
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './arm-royalty-blueprint.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const ARM_FRAMES = Math.round(vo.total * FPS) + 6;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$€.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const FILL = '#13233A';
const GFILL = '#2A2417';
const BP = '#16304F'; // blueprint paper, a lighter navy
const pulse = (f: number, at: number, k = 0.025) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o?: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o = 1, color = C.gold, size = 26, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o = 1, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'; serif?: boolean}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle', serif = false}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={serif ? SERIF : mono ? MONO : SANS} fontWeight={serif ? 400 : mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- drawings ----------
// a generic chip seen from above: body 120 x 120 at scale 1, pins on all sides, centre (x, y)
const Chip: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; fill?: string; o?: number; rot?: number; tag?: string}> = ({x, y, s = 1, p = 1, col = C.white, fill = FILL, o = 1, rot = 0, tag}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={col} strokeWidth={4 / s} fill="none" strokeLinecap="round">
    {[-40, -20, 0, 20, 40].map((k) => (
      <g key={k} opacity={cl(p * 2 - 1)}>
        <path d={`M${k} -60 L${k} -76 M${k} 60 L${k} 76 M-60 ${k} L-76 ${k} M60 ${k} L76 ${k}`} />
      </g>
    ))}
    <rect x={-60} y={-60} width={120} height={120} rx={10} fill={fill} fillOpacity={cl(p * 1.5 - 0.5)} {...draw(p)} />
    <rect x={-34} y={-34} width={68} height={68} rx={4} opacity={cl(p * 2 - 1)} strokeWidth={3 / s} />
    {tag ? <Tx x={0} y={9} t={tag} size={22} col={col} o={cl(p * 2 - 1)} /> : null}
  </g>
);
// the blueprint: a sheet with a CPU floor plan, top-left (x, y), size w x h; p draws it on
const Blueprint: React.FC<{x: number; y: number; w: number; h: number; p?: number; title?: boolean; o?: number}> = ({x, y, w, h, p = 1, title = true, o = 1}) => {
  const q = (a: number) => cl((p - a) / 0.4);
  const blocks: [number, number, number, number, string][] = [
    [0.06, 0.08, 0.40, 0.38, 'CORE'], [0.52, 0.08, 0.42, 0.38, 'CORE'], [0.06, 0.52, 0.56, 0.22, 'CACHE'], [0.66, 0.52, 0.28, 0.22, 'BUS'],
  ];
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} fill={BP} stroke={C.gold} strokeWidth={5} {...draw(cl(p * 1.6))} />
      {Array.from({length: Math.floor(w / 40)}, (_, k) => <path key={`v${k}`} d={`M${x + 40 * (k + 1)} ${y} L${x + 40 * (k + 1)} ${y + h}`} stroke={C.line} strokeWidth={1.5} opacity={0.6 * q(0.1)} />)}
      {Array.from({length: Math.floor(h / 40)}, (_, k) => <path key={`h${k}`} d={`M${x} ${y + 40 * (k + 1)} L${x + w} ${y + 40 * (k + 1)}`} stroke={C.line} strokeWidth={1.5} opacity={0.6 * q(0.1)} />)}
      {blocks.map(([bx, by, bw, bh, t], i) => (
        <g key={i}>
          <rect x={x + bx * w} y={y + by * h} width={bw * w} height={bh * h} fill="none" stroke={C.goldHi} strokeWidth={3.5} strokeDasharray={i === 3 ? '10 8' : undefined} {...(i === 3 ? {} : draw(q(0.2 + i * 0.12)))} opacity={i === 3 ? q(0.56) : 1} />
          <Tx x={x + (bx + bw / 2) * w} y={y + (by + bh / 2) * h + 8} t={t} size={Math.max(16, Math.min(26, w / 22))} col={C.gold} ls={3} o={q(0.35 + i * 0.12)} />
        </g>
      ))}
      {title ? (
        <g opacity={q(0.6)}>
          <rect x={x + w * 0.52} y={y + h * 0.8} width={w * 0.42} height={h * 0.14} fill="none" stroke={C.gold} strokeWidth={3} />
          <Tx x={x + w * 0.73} y={y + h * 0.88 + 6} t="CPU DESIGN · ARM" size={Math.max(13, Math.min(20, w / 30))} col={C.goldHi} ls={2} />
        </g>
      ) : null}
    </g>
  );
};
const GCoin: React.FC<{x: number; y: number; s?: number; o?: number; spin?: number}> = ({x, y, s = 1, o = 1, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.35 + 0.65 * Math.abs(Math.cos(spin)))} ${s})`} opacity={o}>
    <circle r={22} fill={GFILL} stroke={C.goldHi} strokeWidth={4} />
    <Tx x={0} y={9} t="$" size={26} col={C.goldHi} mono={false} />
  </g>
);
// a phone outline holding one chip; on = Arm-designed (gold)
const Phone: React.FC<{x: number; y: number; s?: number; on?: number; dashed?: boolean}> = ({x, y, s = 1, on = 0, dashed = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-38} width={44} height={76} rx={8} fill={FILL} stroke={dashed ? C.dim : C.white} strokeWidth={3} strokeDasharray={dashed ? '5 5' : undefined} />
    <rect x={-9} y={-9} width={18} height={18} rx={2} fill={on > 0.5 ? C.gold : 'none'} stroke={on > 0.5 ? C.goldHi : C.line} strokeWidth={2} />
  </g>
);
// a generic chipmaker: factory with a saw-tooth roof, bottom-centre (x, y)
const Fab: React.FC<{x: number; y: number; s?: number; p?: number; name: string}> = ({x, y, s = 1, p = 1, name}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={4 / s} strokeLinejoin="round" fill="none">
    <path d="M-110 0 L-110 -90 L-70 -130 L-70 -90 L-30 -130 L-30 -90 L10 -130 L10 -90 L50 -130 L50 -90 L110 -90 L110 0 Z" fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} {...draw(p)} />
    <path d="M70 -90 L70 -170 L92 -170 L92 -90" {...draw(p)} />
    {[-80, -40, 0, 40, 80].map((k) => <rect key={k} x={k - 10} y={-60} width={20} height={26} stroke={C.gold} strokeWidth={3 / s} opacity={cl(p * 2 - 1)} />)}
    <Tx x={0} y={40} t={name} size={20} col={C.white} ls={2} o={cl(p * 2 - 1)} />
  </g>
);
// a server rack (data centre), top-left (x, y)
const Rack: React.FC<{x: number; y: number; p?: number; f: number}> = ({x, y, p = 1, f}) => (
  <g>
    <rect x={x} y={y} width={170} height={300} rx={8} fill={FILL} stroke={C.white} strokeWidth={4} {...draw(p)} />
    {Array.from({length: 8}, (_, k) => (
      <g key={k} opacity={cl(p * 2 - 1)}>
        <rect x={x + 16} y={y + 16 + k * 35} width={138} height={24} rx={3} fill="none" stroke={C.line} strokeWidth={3} />
        <circle cx={x + 136} cy={y + 28 + k * 35} r={4} fill={Math.sin(f / 6 + k * 1.7) > 0 ? C.goldHi : C.line} />
      </g>
    ))}
  </g>
);

// ---------- scenes ----------
// S1 — frame 0: $2.6B, the blueprint on the left, other companies' chips rolling past and each dropping a coin to Arm
const S1: React.FC<{tArm: number; tRoy: number; tMake: number}> = ({tArm, tRoy, tMake}) => {
  const f = useCurrentFrame();
  const belt = 1010;
  const period = 42;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · PAID PER CHIP" at={-20} />
      <Svg>
        <Blueprint x={75} y={680} w={380} h={280} p={1} />
        {/* the belt of chips made by others */}
        <path d={`M470 ${belt + 70} L930 ${belt + 70}`} stroke={C.line} strokeWidth={5} />
        {Array.from({length: 7}, (_, k) => {
          const t = ((f + k * period) % (period * 7)) / (period * 7);
          const x = 900 - t * 420;
          return <Chip key={k} x={x} y={belt} s={0.5} o={cl(Math.min(t * 8, (1 - t) * 8))} />;
        })}
        {/* each chip passing x≈520 drops a coin that flies to the tray under the blueprint */}
        {Array.from({length: 7}, (_, k) => {
          const t = (((f + k * period) % period) / period);
          return <GCoin key={k} x={560 - t * 320} y={960 - Math.sin(t * Math.PI) * 80 + t * 60} s={0.8} o={Math.sin(t * Math.PI)} spin={f / 6 + k} />;
        })}
        <rect x={90} y={1040} width={350} height={46} rx={8} fill={GFILL} stroke={C.gold} strokeWidth={4} />
        <Tx x={265} y={1071} t="ROYALTIES → ARM" size={22} col={C.goldHi} ls={2} />
        <Tx x={685} y={1120} t="CHIPS MADE BY OTHER COMPANIES" size={19} col={C.white} ls={1} o={prog(f, tMake - 14, 10)} />
      </Svg>
      <Big x={70} y={420} text="$2.6B" size={150} w={700} s={pulse(f, 14)} />
      <Label x={70} y={585} w={720} align="left" size={24} color={C.white} text={'ROYALTY REVENUE · ARM\nFISCAL YEAR TO 31 MAR 2026'} o={1} />
      <Label x={480} y={690} w={460} align="left" size={22} color={C.gold} text={'← ARM SELLS THE DESIGN'} o={1} />
      <Source text="Arm Holdings 20-F, fiscal year ended 31 Mar 2026 (filed 26 May 2026): $2,613M" at={-12} y={1160} />
    </AbsoluteFill>
  );
};

// S2 — 100 phones, 99+ light up gold
const S2: React.FC<{tDesigns: number; t99: number; tProc: number}> = ({tDesigns, t99, tProc}) => {
  const f = useCurrentFrame();
  const lit = Math.floor(99 * prog(f, tDesigns - 6, Math.max(20, t99 - tDesigns + 12)));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · INSIDE THE PHONE" at={0} />
      <Svg>
        {Array.from({length: 100}, (_, i) => {
          const r = Math.floor(i / 10), c = i % 10;
          const order = (r * 7 + c * 3) % 100;
          const on = order < lit ? 1 : 0;
          return <Phone key={i} x={140 + c * 80} y={692 + r * 48 + Math.sin(f / 15 + i) * 1.5} s={0.55} on={i === 99 ? 0 : on} dashed={i === 99} />;
        })}
      </Svg>
      <Big x={70} y={420} text=">99%" size={150} w={600} o={prog(f, t99 - 4, 8)} s={pulse(f, t99 + 6)} />
      <Label x={70} y={585} w={870} align="left" size={24} color={C.white} text={'ARM SHARE OF MOBILE\nAPPLICATION PROCESSORS'} o={prog(f, tProc - 10, 10)} />
      <Source text="Arm 20-F FY2026: 'market share in the mobile applications processor market of greater than 99%'" at={8} y={1168} />
    </AbsoluteFill>
  );
};

// S3 — the question: a chip outline that never fills, a coin waiting beside it
const S3: React.FC<{tPaid: number; tNever: number}> = ({tPaid, tNever}) => {
  const f = useCurrentFrame();
  const d = prog(f, -4, 30);
  const coinIn = prog(f, tPaid - 8, 14);
  const erase = prog(f, tNever - 2, 14);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        <g opacity={1 - erase * 0.75}>
          <Chip x={420} y={820} s={2.1} p={d} col={C.white} fill="none" />
        </g>
        <g strokeDasharray="10 12" opacity={erase}><rect x={294} y={694} width={252} height={252} rx={20} fill="none" stroke={C.dim} strokeWidth={4} /></g>
        <GCoin x={760} y={820 - Math.sin(f / 9) * 10} s={2.2 * coinIn} o={coinIn} spin={f / 10} />
        <Tx x={760} y={990} t="PAYMENT" size={22} col={C.gold} ls={3} o={coinIn} />
        <Tx x={420} y={1040} t="NO CHIP BUILT" size={22} col={C.white} ls={3} o={erase} />
      </Svg>
      <Big x={70} y={430} w={870} align="left" size={88} color={C.white} text="Paid for a chip" o={prog(f, 0, 10)} />
      <Big x={70} y={530} w={870} align="left" size={88} text="you never build?" o={prog(f, tNever - 8, 10)} />
    </AbsoluteFill>
  );
};

// S4 — the blueprint unrolls and draws itself
const S4: React.FC<{tSell: number; tBlue: number}> = ({tSell, tBlue}) => {
  const f = useCurrentFrame();
  const unroll = prog(f, -6, 18);
  const p = prog(f, tSell - 4, 34);
  const stamp = prog(f, tBlue + 4, 6);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE PRODUCT" at={0} />
      <Svg>
        <g transform={`translate(505 0) scale(${0.05 + 0.95 * unroll} 1) translate(-505 0)`}>
          <Blueprint x={140} y={560} w={730} h={500} p={0.2 + 0.8 * p} />
        </g>
        <g transform={`translate(760 600) rotate(-10) scale(${1 + (1 - stamp) * 0.6})`} opacity={stamp}>
          <rect x={-120} y={-36} width={240} height={72} rx={8} fill="none" stroke={C.goldHi} strokeWidth={5} />
          <Tx x={0} y={11} t="LICENSED" size={30} col={C.goldHi} ls={5} />
        </g>
      </Svg>
      <Big x={70} y={420} w={870} align="left" size={96} text="The blueprint." o={prog(f, tBlue - 6, 10)} />
      <Label x={140} y={1080} w={730} align="left" size={22} color={C.dim} text="ILLUSTRATION · NOT AN ACTUAL ARM LAYOUT" o={prog(f, 10, 10)} />
    </AbsoluteFill>
  );
};

// S5 — three chipmakers receive copies; license fees fly back
const S5: React.FC<{tPay: number; tFee: number; tLicense: number}> = ({tPay, tFee, tLicense}) => {
  const f = useCurrentFrame();
  const xs = [220, 505, 790];
  const names = ['CHIPMAKER A', 'CHIPMAKER B', 'CHIPMAKER C'];
  return (
    <AbsoluteFill>
      <Kicker text="STEP 1 · THE LICENSE FEE" at={0} />
      <Svg>
        <Blueprint x={345} y={480} w={320} h={220} p={1} title={false} />
        {xs.map((x, i) => {
          const fly = prog(f, 4 + i * 8, 22);
          return (
            <g key={i}>
              <Fab x={x} y={1080} s={1.05} p={prog(f, i * 5, 18)} name={names[i]} />
              {/* a copy of the blueprint travels down to each maker */}
              <g opacity={fly * (1 - prog(f, 34 + i * 8, 8))}>
                <rect x={505 + (x - 505) * fly - 45} y={680 + fly * 220 - 30} width={100} height={70} fill={BP} stroke={C.gold} strokeWidth={3} />
              </g>
              {/* license fees fly back up */}
              {[0, 1].map((k) => {
                const t = cl(((f - tPay + 6 - i * 6 - k * 14) % 40) / 40);
                const on = f > tPay - 6 + i * 6 + k * 14 ? 1 : 0;
                return <GCoin key={k} x={x + (505 - x) * t} y={900 - t * 220} s={1.0} o={on * Math.sin(t * Math.PI)} spin={f / 7 + k} />;
              })}
            </g>
          );
        })}
      </Svg>
      <Label x={70} y={420} w={870} align="left" size={30} color={C.goldHi} text="LICENSE FEE · TO USE THE DESIGN" o={prog(f, tFee - 6, 10)} />
      <Label x={70} y={1160} w={870} align="center" size={22} color={C.dim} text="GENERIC CHIPMAKERS · ILLUSTRATION" o={prog(f, tLicense - 6, 10)} />
    </AbsoluteFill>
  );
};

// S6 — every chip shipped drops a royalty; two ways to price it
const S6: React.FC<{tRoy: number; tShip: number; tCut: number; tFixed: number}> = ({tRoy, tShip, tCut, tFixed}) => {
  const f = useCurrentFrame();
  const period = 30;
  const a = prog(f, tCut - 6, 10);
  const b = prog(f, tFixed - 6, 10);
  return (
    <AbsoluteFill>
      <Kicker text="STEP 2 · THE ROYALTY" at={0} />
      <Svg>
        <Fab x={170} y={800} s={0.8} p={1} name="CHIPMAKER" />
        <path d="M260 790 L930 790" stroke={C.line} strokeWidth={5} />
        {/* gate where Arm is paid */}
        <path d="M600 600 L600 790 M600 600 L700 600 L700 790" stroke={C.gold} strokeWidth={4} fill="none" />
        <Tx x={650} y={588} t="ARM" size={22} col={C.goldHi} ls={4} />
        {Array.from({length: 8}, (_, k) => {
          const t = ((f + k * period) % (period * 8)) / (period * 8);
          const x = 280 + t * 660;
          return <Chip key={k} x={x} y={745} s={0.32} o={cl(Math.min(t * 10, (1 - t) * 10))} col={x > 650 ? C.gold : C.white} />;
        })}
        {Array.from({length: 4}, (_, k) => {
          const t = ((f + k * period * 2) % (period * 2)) / (period * 2);
          return <GCoin key={k} x={650} y={640 - t * 120} s={0.7} o={Math.sin(t * Math.PI) * prog(f, tRoy - 6, 10)} spin={f / 6 + k} />;
        })}
        <Tx x={600} y={840} t="EVERY CHIP SHIPPED" size={20} col={C.white} ls={2} o={prog(f, tShip - 8, 10)} />
        {/* option cards */}
        <g opacity={a} transform={`translate(0 ${(1 - a) * 20})`}>
          <rect x={80} y={900} width={400} height={170} rx={14} fill={GFILL} stroke={C.gold} strokeWidth={4} />
          <Tx x={280} y={970} t="% OF THE" size={34} col={C.goldHi} mono={false} />
          <Tx x={280} y={1015} t="CHIP'S PRICE" size={34} col={C.goldHi} mono={false} />
          <Tx x={280} y={1052} t="OPTION 1" size={18} col={C.gold} ls={3} />
        </g>
        <Tx x={505} y={995} t="OR" size={26} col={C.white} ls={3} o={b} />
        <g opacity={b} transform={`translate(0 ${(1 - b) * 20})`}>
          <rect x={530} y={900} width={400} height={170} rx={14} fill={GFILL} stroke={C.gold} strokeWidth={4} />
          <Tx x={730} y={970} t="A FIXED FEE" size={34} col={C.goldHi} mono={false} />
          <Tx x={730} y={1015} t="PER CHIP" size={34} col={C.goldHi} mono={false} />
          <Tx x={730} y={1052} t="OPTION 2" size={18} col={C.gold} ls={3} />
        </g>
      </Svg>
      <Label x={70} y={420} w={870} align="left" size={30} color={C.goldHi} text="ROYALTY · PAID PER CHIP, FOR YEARS" o={prog(f, tRoy - 6, 10)} />
      <Source text="Arm 20-F FY2026: royalties 'based on average selling price of the customer's Arm-based chip or a fixed fee per chip'" at={tCut} y={1100} />
    </AbsoluteFill>
  );
};

// S7 — a wall of chips filling: 350 billion
const S7: React.FC<{t350: number; tShipped: number}> = ({t350, tShipped}) => {
  const f = useCurrentFrame();
  const fill = prog(f, -6, Math.max(30, tShipped - 0));
  const n = 13 * 9;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · ALL THE CHIPS SO FAR" at={0} />
      <Svg>
        {Array.from({length: n}, (_, i) => {
          const r = 8 - Math.floor(i / 13), c = i % 13;
          const on = i / n < fill ? 1 : 0;
          return <rect key={i} x={95 + c * 64} y={650 + r * 50} width={50} height={38} rx={5} fill={on ? GFILL : 'none'} stroke={on ? C.gold : C.line} strokeWidth={3} opacity={on ? 1 : 0.5} />;
        })}
        <Tx x={505} y={1135} t="EACH BLOCK ≈ 3 BILLION CHIPS · ILLUSTRATIVE" size={18} col={C.dim} ls={1} o={prog(f, 20, 10)} />
      </Svg>
      <Big x={70} y={420} text="350B+" size={150} w={700} o={prog(f, t350 - 4, 8)} s={pulse(f, t350 + 6)} />
      <Label x={70} y={585} w={870} align="left" size={24} color={C.white} text={'ARM-BASED CHIPS SHIPPED\nCUMULATIVE, TO 31 MAR 2026'} o={prog(f, tShipped - 12, 10)} />
      <Source text="Arm 20-F FY2026: 'more than 350 billion Arm-based chips were reported as shipped cumulatively'" at={8} y={1160} />
    </AbsoluteFill>
  );
};

// S8 — March 2026: the blueprint folds up into a gold chip of Arm's own
const S8: React.FC<{tMarch: number; tLaunch: number; tOwn: number; tAI: number}> = ({tMarch, tLaunch, tOwn, tAI}) => {
  const f = useCurrentFrame();
  const fold = prog(f, tLaunch - 6, 22);
  const rise = prog(f, tOwn - 10, 18);
  const rack = prog(f, tAI - 8, 16);
  const cal = prog(f, tMarch - 8, 10);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · A COMPANY FIRST" at={0} />
      <Svg>
        {/* calendar page */}
        <g opacity={cal} transform={`translate(800 520) rotate(${(1 - cal) * -20})`}>
          <rect x={-90} y={-70} width={180} height={150} rx={10} fill={FILL} stroke={C.white} strokeWidth={4} />
          <rect x={-90} y={-70} width={180} height={44} rx={10} fill={C.goldLo} stroke={C.white} strokeWidth={4} />
          <Tx x={0} y={-38} t="MARCH" size={24} col={C.white} ls={4} />
          <Tx x={0} y={50} t="2026" size={52} col={C.goldHi} mono={false} />
        </g>
        <g transform={`translate(380 850) scale(${1 - fold * 0.6}) translate(-380 -850)`} opacity={1 - fold}>
          <Blueprint x={170} y={700} w={420} h={300} p={1} />
        </g>
        <g opacity={rise} transform={`translate(0 ${(1 - rise) * 60})`}>
          <Chip x={380} y={850} s={1.9} p={rise} col={C.goldHi} fill={GFILL} tag="ARM" />
        </g>
        <g opacity={rack}>
          <Rack x={700} y={700} p={rack} f={f} />
          <path d={`M540 850 L${540 + 150 * rack} 850`} stroke={C.gold} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-f} />
          <Tx x={785} y={1040} t="AI DATA CENTERS" size={20} col={C.white} ls={2} />
        </g>
        <Tx x={380} y={1080} t="ARM AGI CPU · MADE BY TSMC" size={22} col={C.gold} ls={2} o={rise} />
      </Svg>
      <Label x={70} y={420} w={620} align="left" size={30} color={C.goldHi} text={'ARM\'S FIRST CHIP\nOF ITS OWN'} o={prog(f, tOwn - 8, 10)} />
      <Source text="Arm newsroom, 24 Mar 2026: 'Arm expands compute platform to silicon products in historic company first'" at={tLaunch} y={1160} />
    </AbsoluteFill>
  );
};

// S9 — the conflict: licensees (paying royalties) on one side, Arm's own chip now beside them
const S9: React.FC<{tFiling: number; tConf: number; tCust: number; tRoy: number}> = ({tFiling, tConf, tCust, tRoy}) => {
  const f = useCurrentFrame();
  const card = prog(f, tFiling - 8, 12);
  const sides = prog(f, tCust - 10, 14);
  const coins = prog(f, tRoy - 8, 10);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · PARTNER AND RIVAL" at={0} />
      <Svg>
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={sides}>
            <Chip x={190} y={720 + k * 150} s={0.6} col={C.white} tag="" />
            <Tx x={190} y={720 + k * 150 + 70} t="LICENSEE" size={16} col={C.white} ls={2} />
            {Array.from({length: 2}, (_, j) => { const t = ((f + j * 20 + k * 9) % 40) / 40; return <GCoin key={j} x={250 + t * 250} y={720 + k * 150 - (720 + k * 150 - 870) * t} s={0.6} o={Math.sin(t * Math.PI) * coins} spin={f / 6} />; })}
          </g>
        ))}
        <Chip x={680} y={870} s={1.5} col={C.goldHi} fill={GFILL} tag="ARM" />
        <Tx x={680} y={1010} t="ARM'S OWN CHIP" size={20} col={C.gold} ls={2} />
        {/* tension arrows, both ways */}
        <path d={`M300 ${900 + Math.sin(f / 8) * 4} L540 ${900 + Math.sin(f / 8) * 4}`} stroke={C.gold} strokeWidth={4} strokeDasharray="8 10" opacity={sides} />
        <path d="M520 888 L542 900 L520 912" stroke={C.gold} strokeWidth={4} fill="none" opacity={sides} />
      </Svg>
      <div style={{position: 'absolute', left: 70, top: 400, width: 870, opacity: card, transform: `translateY(${(1 - card) * 16}px)`, borderLeft: `6px solid ${C.gold}`, paddingLeft: 26}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 56, lineHeight: 1.1, color: C.white}}>“…may create real or perceived <span style={{color: C.goldHi, opacity: prog(f, tConf - 4, 8) * 0.7 + 0.3}}>conflicts</span> with companies that are important to our business.”</div>
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: C.dim, marginTop: 14}}>ARM 20-F, FY2026 · RISK FACTORS</div>
      </div>
    </AbsoluteFill>
  );
};

// S10 — payoff: 35 years of blueprints on a timeline, then one chip at the end
const S10: React.FC<{t35: number; tNever: number; tNow: number; tMakes: number; end: number}> = ({t35, tNever, tNow, tMakes, end}) => {
  const f = useCurrentFrame();
  const line = prog(f, t35 - 10, Math.max(20, tNever - t35 + 10));
  const chip = prog(f, tMakes - 8, 12);
  const wm = prog(f, end - 30, 10);
  const x0 = 110, x1 = 830;
  return (
    <AbsoluteFill>
      <Kicker text="OUR READING" at={0} />
      <Svg>
        <path d={`M${x0} 900 L${x0 + (x1 - x0) * line} 900`} stroke={C.gold} strokeWidth={5} />
        {Array.from({length: 8}, (_, k) => {
          const x = x0 + 30 + k * 86;
          const on = cl((line * (x1 - x0) - (x - x0) + 40) / 40);
          return <g key={k} opacity={on}><Blueprint x={x - 38} y={790} w={76} h={60} p={1} title={false} /></g>;
        })}
        <Tx x={x0} y={960} t="1990" size={26} col={C.white} ls={3} />
        <Tx x={x1} y={960} t="2026" size={26} col={C.white} ls={3} o={line} />
        <Tx x={470} y={1010} t="35 YEARS OF BLUEPRINTS, PAID ON EVERY CHIP" size={19} col={C.gold} ls={1} o={prog(f, tNever - 6, 10)} />
        <g opacity={chip} transform={`translate(0 ${(1 - chip) * -40})`}>
          <Chip x={x1} y={760} s={0.75} col={C.goldHi} fill={GFILL} tag="ARM" />
        </g>
      </Svg>
      <Big x={70} y={430} w={870} align="left" size={84} color={C.white} text="35 years, no chip." o={prog(f, t35 - 6, 10) * (1 - prog(f, tNow - 6, 8))} />
      <Big x={70} y={430} w={870} align="left" size={84} text="Now it makes one." o={prog(f, tNow - 2, 8)} s={pulse(f, tMakes + 8)} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const ArmRoyaltyBlueprint: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tArm={a('L1', 'arm', 0)} tRoy={a('L1', 'royalties', 0)} tMake={a('L1', 'chips', 0)} />,
    <S2 tDesigns={a('L2', 'designs', 1)} t99={a('L2', '99', 1)} tProc={a('L2', 'smartphone', 1)} />,
    <S3 tPaid={a('L3', 'paid', 2)} tNever={a('L3', 'never', 2)} />,
    <S4 tSell={a('L4', 'sell', 3)} tBlue={a('L4', 'blueprint', 3)} />,
    <S5 tPay={a('L5', 'pay', 4)} tFee={a('L5', 'fee', 4)} tLicense={a('L5', 'license', 4)} />,
    <S6 tRoy={a('L6', 'royalty', 5)} tShip={a('L6', 'ship', 5)} tCut={a('L6', 'cut', 5)} tFixed={a('L6', 'fixed', 5)} />,
    <S7 t350={a('L7', '350', 6)} tShipped={a('L7', 'shipped', 6)} />,
    <S8 tMarch={a('L8', 'march', 7)} tLaunch={a('L8', 'launched', 7)} tOwn={a('L8', 'own', 7)} tAI={a('L8', 'ai', 7)} />,
    <S9 tFiling={a('L9', 'filing', 8)} tConf={a('L9', 'conflicts', 8)} tCust={a('L9', 'customers', 8)} tRoy={a('L9', 'royalties', 8)} />,
    <S10 t35={a('L10', '35', 9)} tNever={a('L10', 'never', 9)} tNow={a('L10', 'now', 9)} tMakes={a('L10', 'makes', 9)} end={durationInFrames - cut[9]} />,
  ];
  const glowY = [820, 820, 820, 800, 800, 780, 850, 850, 870, 880];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8], [0, 1], {extrapolateRight: 'clamp'}) * interpolate(fr, [durationInFrames - 20, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === last ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/arm-royalty-blueprint/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', '99') + 30} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', 'blueprint') + 20} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L7', '350') + 34} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L10', 'makes') + 24} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
