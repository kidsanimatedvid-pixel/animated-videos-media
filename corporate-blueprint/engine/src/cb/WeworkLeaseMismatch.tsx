// Corporate Blueprint #034 — WeWork: 15-year leases, 15-month members
// Sources: The We Company Form S-1, filed 14 Aug 2019 (SEC EDGAR 0001193125-19-220499): "future undiscounted minimum lease cost
//  payment obligations under signed operating and finance leases was $47.2 billion as of June 30, 2019"; "committed revenue backlog of
//  $4.0 billion as of June 30, 2019"; "The average length of the initial term of our U.S. leases is approximately 15 years";
//  "the average commitment term of our membership agreements has nearly doubled ... to more than 15 months as of June 1, 2019".
//  Form RW (withdrawal of the S-1), filed 30 Sep 2019 (0001193125-19-258913).
//  WeWork Inc. 10-K FY2021 (17 Mar 2022): systemwide physical occupancy rate 72% (Dec 2019), 46% (Dec 2020).
//  WeWork Inc. 8-K 6 Nov 2023 + Ex. 99.1 press release: Chapter 11 petitions filed 6 Nov 2023; CEO David Tolley: "aggressively
//  addressing our legacy leases".
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './wework-lease-mismatch.vo.json';
import {C, COL, Backdrop, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const lastLine = vo.lines[vo.lines.length - 1];
const lastWordEnd = lastLine.words[lastLine.words.length - 1].e;
// loop ending: cut 0.3 s after the last word so "...came to" runs straight into "$47 billion."
export const WEWORK_FRAMES = Math.round((Math.max(lastWordEnd, lastLine.end - 0.15) + 0.3) * FPS);
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$€.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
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
// office tower: bottom-centre (x, y), width w, n floors of height fh; lit = floors lit from the bottom (0..n, fractional ok)
const Tower: React.FC<{x: number; y: number; w?: number; n?: number; fh?: number; p?: number; lit?: number; col?: string}> = ({x, y, w = 200, n = 9, fh = 40, p = 1, lit = 0, col = C.white}) => {
  const h = n * fh;
  return (
    <g stroke={col} strokeWidth={5} strokeLinejoin="round" fill="none">
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={FILL} {...draw(p)} />
      <path d={`M${x - w / 2 - 14} ${y - h} L${x + w / 2 + 14} ${y - h}`} opacity={p} />
      <path d={`M${x - 20} ${y - h} L${x - 20} ${y - h - 46} M${x - 20} ${y - h - 46} L${x + 10} ${y - h - 46}`} strokeWidth={4} opacity={p} />
      {Array.from({length: n}, (_, k) => {
        const fy = y - (k + 1) * fh;
        const on = cl(lit - k);
        return <g key={k} opacity={cl(p * 1.3 - k / n * 0.3)}>
          <path d={`M${x - w / 2} ${fy + fh} L${x + w / 2} ${fy + fh}`} stroke={C.line} strokeWidth={2} />
          {Array.from({length: 5}, (_, j) => <rect key={j} x={x - w / 2 + 14 + j * ((w - 28) / 5)} y={fy + 10} width={(w - 28) / 5 - 10} height={fh - 20} rx={2} strokeWidth={2.5} stroke={on > 0.5 ? C.goldHi : C.line} fill={on > 0.5 ? '#5A4A26' : 'none'} fillOpacity={on} />)}
        </g>;
      })}
    </g>
  );
};
// a desk with a chair, seen from the front; centre (x,y)
const Desk: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; member?: number; dash?: boolean}> = ({x, y, s = 1, p = 1, col = C.white, member = 0, dash = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={4 / s} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={p} strokeDasharray={dash ? `${8 / s} ${7 / s}` : undefined}>
    <path d="M-44 0 L44 0 M-36 0 L-36 34 M36 0 L36 34" />
    <rect x={-16} y={-30} width={32} height={22} rx={3} />
    <path d="M-60 34 L-60 4 M-60 18 L-46 18" strokeWidth={3 / s} />
    {member > 0 && <g opacity={member}>
      <circle cx={-6} cy={-52} r={13} fill={GFILL} stroke={C.goldHi} strokeDasharray="none" />
      <path d="M-30 -12 Q-6 -38 18 -12" stroke={C.goldHi} strokeDasharray="none" />
    </g>}
  </g>
);
const Coin: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={22} fill={GFILL} stroke={C.goldHi} strokeWidth={4} />
    <Tx x={0} y={9} t="$" size={26} col={C.goldHi} mono={false} />
  </g>
);
const Stamp: React.FC<{x: number; y: number; t: string; p: number; rot?: number; w?: number; size?: number}> = ({x, y, t, p, rot = -8, w = 300, size = 30}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 0.6})`} opacity={p}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill={C.navy} fillOpacity={0.6} stroke={C.goldHi} strokeWidth={5} />
    <Tx x={0} y={11} t={t} size={size} col={C.goldHi} ls={5} />
  </g>
);
// paper document, top-left (x,y)
const Doc: React.FC<{x: number; y: number; w: number; h: number; p?: number; title: string; lines?: number; col?: string; rot?: number}> = ({x, y, w, h, p = 1, title, lines = 8, col = C.white, rot = 0}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} stroke={col} strokeWidth={5} strokeLinejoin="round" fill="none">
    <path d={`M${x} ${y} L${x + w - 40} ${y} L${x + w} ${y + 40} L${x + w} ${y + h} L${x} ${y + h} Z`} fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} {...draw(p)} />
    <path d={`M${x + w - 40} ${y} L${x + w - 40} ${y + 40} L${x + w} ${y + 40}`} strokeWidth={3} opacity={p} />
    <Tx x={x + 28} y={y + 56} t={title} size={24} col={col} ls={3} a="start" o={p} />
    {Array.from({length: lines}, (_, k) => <path key={k} d={`M${x + 28} ${y + 96 + k * 34} L${x + (k % 3 === 2 ? w * 0.55 : w - 34)} ${y + 96 + k * 34}`} stroke={C.line} strokeWidth={5} strokeLinecap="round" opacity={cl(p * 2 - 1 - k * 0.03)} />)}
  </g>
);

// the seesaw: rent signed (tower) vs member commitments (desk). tilt in degrees, negative = left side down
const BEAM = {cx: 505, cy: 990, half: 330};
const Seesaw: React.FC<{f: number; tilt: number; lit: number; desk: number; deskY?: number}> = ({f, tilt, lit, desk, deskY = 0}) => {
  const r = (tilt * Math.PI) / 180;
  const at = (d: number) => [BEAM.cx + d * Math.cos(r), BEAM.cy + d * Math.sin(r)];
  const [lx, ly] = at(-290);
  const [rx, ry] = at(300);
  return (
    <g>
      {/* fulcrum */}
      <path d={`M${BEAM.cx} ${BEAM.cy + 6} L${BEAM.cx - 70} ${BEAM.cy + 110} L${BEAM.cx + 70} ${BEAM.cy + 110} Z`} fill={GFILL} stroke={C.gold} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${BEAM.cx - 130} ${BEAM.cy + 110} L${BEAM.cx + 130} ${BEAM.cy + 110}`} stroke={C.line} strokeWidth={4} />
      {/* beam */}
      <g transform={`rotate(${tilt} ${BEAM.cx} ${BEAM.cy})`}>
        <rect x={BEAM.cx - BEAM.half - 40} y={BEAM.cy - 10} width={2 * BEAM.half + 80} height={20} rx={6} fill={FILL} stroke={C.gold} strokeWidth={5} />
        {Array.from({length: 15}, (_, k) => <path key={k} d={`M${BEAM.cx - BEAM.half + k * (2 * BEAM.half / 14)} ${BEAM.cy - 10} L${BEAM.cx - BEAM.half + k * (2 * BEAM.half / 14)} ${BEAM.cy + 10}`} stroke={C.goldLo} strokeWidth={3} />)}
        <circle cx={BEAM.cx} cy={BEAM.cy} r={10} fill={C.goldHi} stroke="none" />
      </g>
      {/* the weight: an office tower */}
      <Tower x={lx} y={ly - 10} w={190} n={9} fh={38} lit={lit} col={C.white} />
      {/* the right pan with the members' desk */}
      <path d={`M${rx - 70} ${ry - 10} L${rx + 70} ${ry - 10}`} stroke={C.gold} strokeWidth={5} />
      <g transform={`translate(0 ${deskY})`}><Desk x={rx} y={ry - 46} s={0.8} col={C.goldHi} p={desk} member={desk} /></g>
      {desk < 1 && <rect x={rx - 50} y={ry - 92} width={100} height={70} rx={6} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="8 8" opacity={1 - desk} />}
    </g>
  );
};
// frame-0 layout (also the loop's end frame)
const HOOK_TILT = -7;
const HookTop: React.FC<{o?: number; s?: number}> = ({o = 1, s = 1}) => (
  <>
    <Big x={70} y={410} text="$47.2B" size={150} w={760} o={o} s={s} />
    <Label x={70} y={570} w={760} align="left" size={24} color={C.white} text={'LEASE PAYMENTS SIGNED · 30 JUN 2019'} o={o} />
  </>
);

// ---------- scenes ----------
const S1: React.FC<{t47: number; tPay: number; tMembers: number; t4: number; tBillion: number}> = ({t47, tPay, tMembers, t4, tBillion}) => {
  const f = useCurrentFrame();
  const grow = cl(f / Math.max(1, tPay + 10));
  const drop = prog(f, t4 - 10, 12);
  const tilt = HOOK_TILT + (-5) * grow + 0.6 * Math.sin(Math.max(0, f - t4) / 4) * Math.max(0, 1 - (f - t4) / 30) * (f > t4 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · RENT SIGNED" at={-20} />
      <Svg>
        <Seesaw f={f} tilt={tilt} lit={grow * 9} desk={drop} deskY={(1 - drop) * -160} />
      </Svg>
      <HookTop s={pulse(f, t47 + 6)} />
      <Big x={520} y={640} w={390} align="right" size={84} text="$4.0B" o={prog(f, t4 - 4, 8)} s={pulse(f, t4 + 6)} />
      <Label x={510} y={738} w={400} align="right" size={20} color={C.gold} text={'MEMBERS COMMITTED'} o={prog(f, tMembers - 8, 10)} />
      <Source text="The We Company S-1, 14 Aug 2019: lease obligations $47.2B; committed revenue backlog $4.0B (both 30 Jun 2019)" at={0} y={1150} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tMath: number; tWork: number}> = ({tMath, tWork}) => {
  const f = useCurrentFrame();
  const a = prog(f, -6, 14);
  const b = prog(f, 2, 14);
  const q = prog(f, tMath - 6, 10);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        <path d="M150 1060 L880 1060" stroke={C.line} strokeWidth={4} />
        {/* bars to scale: 47.2 vs 4.0 */}
        <rect x={190} y={1060 - 440 * a} width={170} height={440 * a} fill={FILL} stroke={C.white} strokeWidth={5} />
        <rect x={420} y={1060 - 440 * (4.0 / 47.2) * b} width={170} height={440 * (4.0 / 47.2) * b} fill={GFILL} stroke={C.goldHi} strokeWidth={5} />
        <Tx x={275} y={600} t="$47.2B" size={34} col={C.white} mono={false} o={a} />
        <Tx x={275} y={1100} t="RENT SIGNED" size={20} col={C.white} ls={2} o={a} />
        <Tx x={505} y={990} t="$4.0B" size={34} col={C.goldHi} mono={false} o={b} />
        <Tx x={505} y={1100} t="MEMBERS" size={20} col={C.gold} ls={2} o={b} />
        <g transform={`translate(760 860) scale(${0.8 + 0.2 * q + 0.04 * Math.sin(f / 5)})`} opacity={q}>
          <Tx x={0} y={90} t="?" size={300} col={C.goldHi} serif />
        </g>
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.gold} ls={5} text={'HOW DID THAT\nMATH WORK?'} o={prog(f, 0, 10) * (0.6 + 0.4 * prog(f, tWork - 8, 8))} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tFloors: number; tLeases: number; t15: number; tYears: number}> = ({tFloors, tLeases, t15, tYears}) => {
  const f = useCurrentFrame();
  const tw = prog(f, -6, 20);
  const lit = interpolate(f, [4, tFloors + 10], [0, 11], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const doc = prog(f, 2, 18);
  const yrs = interpolate(f, [tLeases - 4, tYears + 6], [0, 15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · THE LEASE" at={0} />
      <Svg>
        <Tower x={260} y={1040} w={250} n={11} fh={36} p={tw} lit={lit} col={C.white} />
        <Tx x={260} y={1080} t="WHOLE FLOORS" size={20} col={C.dim} ls={3} o={tw} />
        <Doc x={560} y={640} w={320} h={300} p={doc} title="LEASE" lines={5} col={C.gold} rot={3} />
        {/* 15 year tiles fill on the lease */}
        <g transform="rotate(3 720 790)" opacity={doc}>
          {Array.from({length: 15}, (_, k) => <rect key={k} x={590 + (k % 5) * 52} y={820 + Math.floor(k / 5) * 34} width={42} height={24} rx={4} fill={k < yrs ? '#5A4A26' : 'none'} stroke={k < yrs ? C.goldHi : C.line} strokeWidth={3} />)}
        </g>
        <path d="M590 1000 Q640 960 690 1000 T790 990" stroke={C.goldHi} strokeWidth={4} fill="none" {...draw(prog(f, t15 - 2, 14))} />
        <Tx x={720} y={1040} t="LANDLORD SIGNED" size={18} col={C.dim} ls={2} o={prog(f, t15, 10)} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'FIRST: RENT WHOLE\nOFFICE FLOORS'} o={prog(f, 0, 10) * (1 - prog(f, t15 - 16, 8))} />
      <Big x={70} y={410} text="≈15 years" size={120} w={760} o={prog(f, t15 - 4, 8)} s={pulse(f, t15 + 6)} />
      <Label x={70} y={540} w={870} align="left" size={22} color={C.gold} text={'AVERAGE INITIAL TERM · U.S. LEASES'} o={prog(f, t15, 10)} />
      <Source text="WeWork S-1, Aug 2019: average initial term of its U.S. leases approximately 15 years" at={t15 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const FLOOR = {x: 90, y: 640, w: 830, h: 330};
const S4: React.FC<{tDesks: number; tMembers: number; t15: number; tMonths: number}> = ({tDesks, tMembers, t15, tMonths}) => {
  const f = useCurrentFrame();
  const fl = prog(f, -6, 16);
  const ruler = prog(f, t15 - 14, 16);
  const short = prog(f, tMonths - 4, 10);
  const L = 830; // 15 years = 180 months
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE MEMBERSHIP" at={0} />
      <Svg>
        {/* one floor, from the front: rows of rented desks */}
        <rect x={FLOOR.x} y={FLOOR.y} width={FLOOR.w} height={FLOOR.h} rx={8} fill={FILL} fillOpacity={0.5} stroke={C.white} strokeWidth={5} {...draw(fl)} />
        {Array.from({length: 12}, (_, k) => {
          const x = 175 + (k % 6) * 132; const y = 760 + Math.floor(k / 6) * 140;
          const on = prog(f, tDesks - 14 + k * 1.5, 10);
          const m = prog(f, tMembers - 6 + ((k * 7) % 12) * 2, 8);
          return <Desk key={k} x={x} y={y} s={0.85} p={Math.max(0.12, on)} col={C.white} member={m} />;
        })}
        {/* to scale: 15 years vs 15 months */}
        <g opacity={ruler}>
          <rect x={90} y={1010} width={L * ruler} height={26} rx={4} fill={FILL} stroke={C.white} strokeWidth={4} />
          {Array.from({length: 16}, (_, k) => <path key={k} d={`M${90 + k * (L / 15)} 1036 L${90 + k * (L / 15)} 1048`} stroke={C.line} strokeWidth={3} opacity={k / 15 <= ruler ? 1 : 0} />)}
          <Tx x={90} y={1000} t="LEASE ≈15 YRS" size={18} col={C.white} ls={2} a="start" />
        </g>
        <g opacity={short}>
          <rect x={90} y={1062} width={(L * 15 / 180) * short} height={26} rx={4} fill="#5A4A26" stroke={C.goldHi} strokeWidth={4} style={{filter: GLOW}} />
          <Tx x={190} y={1084} t="MEMBER 15+ MO" size={18} col={C.goldHi} ls={2} a="start" />
        </g>
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'THEN: RENT THE\nDESKS BACK OUT'} o={prog(f, 0, 10) * (1 - prog(f, t15 - 16, 8))} />
      <Big x={70} y={410} text="15+ months" size={120} w={860} o={prog(f, t15 - 4, 8)} s={pulse(f, t15 + 6)} />
      <Label x={70} y={540} w={870} align="left" size={22} color={C.gold} text={'AVERAGE MEMBER COMMITMENT · 1 JUN 2019'} o={prog(f, tMonths - 6, 10)} />
      <Source text="WeWork S-1, Aug 2019: average membership commitment 'more than 15 months' (1 Jun 2019)" at={t15 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tFilled: number; tCovered: number; tLeft: number; tStayed: number}> = ({tFilled, tCovered, tLeft, tStayed}) => {
  const f = useCurrentFrame();
  const fill = prog(f, tFilled - 8, 10);
  const leave = (k: number) => prog(f, tLeft - 6 + k * 3, 8);
  const flowOn = fill * (1 - prog(f, tLeft, 10));
  const box = prog(f, -6, 14);
  const inv = (k: number) => { const t = ((f - tCovered + k * 22) % 66) / 66; return f < tCovered ? 0 : t; };
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · WHO PAYS" at={0} />
      <Svg>
        {/* desks, left */}
        {Array.from({length: 6}, (_, k) => {
          const x = 150 + (k % 2) * 160; const y = 720 + Math.floor(k / 2) * 140;
          return <Desk key={k} x={x} y={y} s={0.85} col={leave(k) > 0.5 ? C.line : C.white} dash={leave(k) > 0.5} member={fill * (1 - leave(k))} />;
        })}
        {/* coins flow from desks to the landlord */}
        {Array.from({length: 5}, (_, k) => { const t = ((f / 34) + k / 5) % 1; return <Coin key={k} x={330 + t * 330} y={820 - Math.sin(t * Math.PI) * 120} s={0.8} o={flowOn * Math.sin(t * Math.PI)} />; })}
        {/* landlord: building with a rent meter that never stops */}
        <g opacity={box}>
          <Tower x={780} y={1000} w={190} n={7} fh={40} lit={7} col={C.gold} />
          <rect x={690} y={600} width={180} height={64} rx={8} fill={C.navy} stroke={C.goldHi} strokeWidth={4} />
          <Tx x={780} y={642} t="RENT DUE" size={22} col={C.goldHi} ls={3} />
        </g>
        {/* invoices keep sliding out, filled desks or not */}
        {[0, 1, 2].map((k) => { const t = inv(k); return <g key={k} opacity={box * Math.sin(Math.PI * t) * (f >= tCovered ? 1 : 0)} transform={`translate(${880 - t * 60} ${700 + t * 300}) rotate(${-10 + t * 30})`}>
          <rect x={-34} y={-44} width={68} height={88} rx={4} fill={FILL} stroke={C.white} strokeWidth={3} />
          <path d="M-20 -20 L20 -20 M-20 0 L20 0 M-20 20 L6 20" stroke={C.line} strokeWidth={4} />
        </g>; })}
        <Tx x={230} y={1090} t={f < tLeft ? 'MEMBERS PAY IN' : 'MEMBERS GONE'} size={22} col={f < tLeft ? C.gold : C.dim} ls={3} o={fill} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'DESKS FULL: MEMBERS\nCOVER THE RENT'} o={prog(f, tFilled - 6, 10) * (1 - prog(f, tLeft - 6, 8))} />
      <Label x={70} y={410} w={870} align="left" size={30} color={C.goldHi} ls={5} text={'DESKS EMPTY:\nTHE RENT STAYS'} o={prog(f, tLeft + 4, 10)} />
      <Source text="WeWork S-1 risk factors: leases are 'significantly longer' than membership agreements" at={tCovered} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tNumbers: number; tFiling: number; tWithin: number; tWeeks: number; tPulled: number}> = ({tNumbers, tFiling, tWithin, tWeeks, tPulled}) => {
  const f = useCurrentFrame();
  const doc = prog(f, -6, 18);
  const hl1 = prog(f, tNumbers - 6, 10);
  const hl2 = prog(f, tNumbers + 6, 10);
  const cal = prog(f, tFiling - 10, 12);
  const wk = interpolate(f, [tWithin - 4, tWeeks + 16], [0, 7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stamp = prog(f, tPulled - 2, 8);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · THE IPO FILING" at={0} />
      <Svg>
        <Doc x={100} y={630} w={400} h={440} p={doc} title="FORM S-1" lines={9} col={C.white} rot={-3} />
        <g transform="rotate(-3 300 850)">
          <rect x={120} y={758} width={360 * hl1} height={34} fill="#5A4A26" opacity={0.85} />
          <Tx x={130} y={783} t="LEASES  $47.2B" size={22} col={C.goldHi} ls={2} a="start" o={hl1} />
          <rect x={120} y={826} width={360 * hl2} height={34} fill="#5A4A26" opacity={0.85} />
          <Tx x={130} y={851} t="BACKLOG  $4.0B" size={22} col={C.goldHi} ls={2} a="start" o={hl2} />
        </g>
        {/* calendar: 14 Aug → 30 Sep, week dots */}
        <g opacity={cal}>
          <rect x={590} y={640} width={290} height={250} rx={12} fill={FILL} stroke={C.gold} strokeWidth={5} />
          <rect x={590} y={640} width={290} height={60} rx={12} fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <Tx x={735} y={682} t="2019" size={24} col={C.goldHi} ls={4} />
          <Tx x={735} y={800} t={wk < 6.9 ? '14 AUG' : '30 SEP'} size={52} col={C.white} mono={false} />
          <Tx x={735} y={850} t={wk < 6.9 ? 'FILED' : 'WITHDRAWN'} size={20} col={C.dim} ls={3} />
          {Array.from({length: 7}, (_, k) => <circle key={k} cx={620 + k * 38} cy={930} r={12} fill={k < wk ? C.goldHi : 'none'} stroke={C.goldHi} strokeWidth={3} />)}
          <Tx x={735} y={980} t={`WEEK ${Math.max(1, Math.ceil(wk))}`} size={20} col={C.gold} ls={3} o={prog(f, tWithin - 4, 8)} />
        </g>
        <Stamp x={300} y={980} t="WITHDRAWN" p={stamp} w={330} rot={-12} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'2019: THE NUMBERS\nGO PUBLIC'} o={prog(f, 0, 10)} />
      <Source text="SEC EDGAR: The We Company S-1 filed 14 Aug 2019; withdrawal (Form RW) filed 30 Sep 2019" at={tFiling - 6} y={1150} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tOffices: number; tOcc: number; tFell: number; t72: number; t46: number}> = ({tOffices, tOcc, tFell, t72, t46}) => {
  const f = useCurrentFrame();
  const grid = prog(f, -6, 12);
  const order = React.useMemo(() => Array.from({length: 100}, (_, k) => k).sort((a, b) => rnd(`o${a}`) - rnd(`o${b}`)), []);
  // 72 lit from the start; 26 go dark between "fell" and "46"
  const dark = Math.round(interpolate(f, [tFell - 4, t46 + 4], [0, 26], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const litSet = new Set(order.slice(0, 72 - dark));
  const a72 = prog(f, 0, 10) * (1 - prog(f, t46 - 18, 6));
  const a46 = prog(f, t46 - 4, 8);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · 2020" at={0} />
      <Svg>
        {Array.from({length: 100}, (_, k) => {
          const x = 120 + (k % 10) * 62; const y = 650 + Math.floor(k / 10) * 40;
          const on = litSet.has(k);
          return <rect key={k} x={x} y={y} width={48} height={28} rx={4} fill={on ? '#5A4A26' : 'none'} stroke={on ? C.goldHi : C.line} strokeWidth={3} opacity={grid * (0.4 + 0.6 * cl(grid * 3 - (k % 10) / 10))} />;
        })}
        <Tx x={430} y={1095} t="100 DESKS · LIT = OCCUPIED" size={18} col={C.dim} ls={2} o={grid} />
      </Svg>
      <Big x={760} y={720} w={180} align="right" size={96} text="72%" o={a72} color={C.white} />
      <Big x={760} y={720} w={180} align="right" size={96} text="46%" o={a46} s={pulse(f, t46 + 8)} />
      <Label x={740} y={830} w={200} align="right" size={18} color={C.dim} text={f < t46 - 12 ? 'DEC 2019' : 'DEC 2020'} o={Math.max(a72, a46)} />
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'OFFICES EMPTY,\nLEASES UNCHANGED'} o={prog(f, tOffices - 6, 10)} />
      <Label x={70} y={530} w={870} align="left" size={22} color={C.gold} text={'PHYSICAL OCCUPANCY · ALL LOCATIONS'} o={prog(f, tOcc - 6, 10)} />
      <Source text="WeWork 10-K for 2021: systemwide physical occupancy 72% (Dec 2019), 46% (Dec 2020)" at={tOcc - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tBankrupt: number; tShed: number; tCalled: number; tLegacy: number}> = ({tBankrupt, tShed, tCalled, tLegacy}) => {
  const f = useCurrentFrame();
  const tw = prog(f, -6, 14);
  const papers = [0, 1, 2];
  const cut = (k: number) => prog(f, tShed - 4 + k * 8, 8);
  const stamp = prog(f, tBankrupt - 4, 8);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · CHAPTER 11" at={0} />
      <Svg>
        <Tower x={220} y={1060} w={200} n={9} fh={40} p={tw} lit={2} col={C.white} />
        {papers.map((k) => {
          const y = 680 + k * 140; const c = cut(k); const drift = c * (50 + k * 15);
          return <g key={k}>
            {/* tie from the tower to each lease */}
            <path d={`M320 ${720 + k * 110} C450 ${720 + k * 110} 520 ${y + 50} ${c > 0.3 ? 560 : 640} ${y + 50}`} stroke={C.gold} strokeWidth={4} fill="none" strokeDasharray="14 8" strokeDashoffset={-f * 1.2} opacity={tw * (1 - c)} />
            <g transform={`translate(${-drift * 0.3} ${drift}) rotate(${-c * (8 + k * 4)} 765 ${y + 55})`} opacity={tw * (1 - c * 0.8)}>
              <rect x={650} y={y} width={230} height={110} rx={6} fill={FILL} stroke={C.white} strokeWidth={4} />
              <Tx x={765} y={y + 46} t="LEASE" size={24} col={C.white} ls={4} />
              <path d={`M680 ${y + 72} L850 ${y + 72}`} stroke={C.line} strokeWidth={4} />
            </g>
            {/* scissor snip mark */}
            <g opacity={Math.sin(Math.PI * c)} transform={`translate(600 ${y + 50})`}>
              <path d="M-16 -16 L16 16 M16 -16 L-16 16" stroke={C.goldHi} strokeWidth={5} strokeLinecap="round" />
            </g>
          </g>;
        })}
        <Stamp x={240} y={760} t="6 NOV 2023" p={stamp} w={280} rot={-10} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={30} color={C.white} ls={5} text={'2023: BANKRUPTCY'} o={prog(f, 0, 10)} />
      <Label x={70} y={460} w={870} align="left" size={30} color={C.white} ls={5} text={'PARTLY TO SHED LEASES'} o={prog(f, tShed - 8, 10)} />
      <Label x={70} y={530} w={870} align="left" size={22} color={C.gold} text={'CEO, 6 NOV 2023: "OUR LEGACY LEASES"'} o={prog(f, tCalled - 6, 10)} />
      <Source text="WeWork Inc. 8-K and press release, 6 Nov 2023: Chapter 11 filed; also to cut its funded debt" at={tBankrupt - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tMonth: number; tYear: number; tAnd: number; end: number}> = ({tMonth, tYear, tAnd, end}) => {
  const f = useCurrentFrame();
  const L = 830;
  const m = prog(f, tMonth - 6, 10);
  const y = prog(f, tYear - 6, 16);
  const back = prog(f, tAnd - 4, 14); // settle into the frame-0 layout for the loop
  const wm = prog(f, end - 30, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - back}}><Kicker text="FIG. 8 · THE MISMATCH" at={0} /></div>
      <div style={{position: 'absolute', inset: 0, opacity: back}}><Kicker text="FIG. 1 · RENT SIGNED" at={-20} /></div>
      <Svg>
        <g opacity={1 - back}>
          <rect x={90} y={680} width={(L * 15 / 180) * m} height={110} rx={8} fill="#5A4A26" stroke={C.goldHi} strokeWidth={5} style={{filter: GLOW}} />
          <Tx x={90} y={655} t="15-MONTH MEMBERS" size={30} col={C.goldHi} ls={3} a="start" o={m} />
          <rect x={90} y={890} width={L * y} height={110} rx={8} fill={FILL} stroke={C.white} strokeWidth={5} />
          {Array.from({length: 16}, (_, k) => <path key={k} d={`M${90 + k * (L / 15)} 1000 L${90 + k * (L / 15)} 1022`} stroke={C.line} strokeWidth={3} opacity={k / 15 <= y ? 1 : 0} />)}
          <Tx x={90} y={865} t="15-YEAR LEASES" size={30} col={C.white} ls={3} a="start" o={y} />
          <Tx x={920} y={1070} t="12× LONGER (OUR MATH)" size={24} col={C.gold} ls={3} a="end" o={prog(f, tYear + 14, 10)} />
        </g>
        <g opacity={back}>
          <Seesaw f={f} tilt={HOOK_TILT} lit={0} desk={0} />
        </g>
      </Svg>
      <HookTop o={back} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const WeworkLeaseMismatch: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 t47={a('L1', '$47', 0)} tPay={a('L1', 'pay', 0)} tMembers={a('L2', 'members', 0)} t4={a('L2', '$4', 0)} tBillion={a('L2', 'billion', 0)} />,
    <S2 tMath={a('L3', 'math', 1)} tWork={a('L3', 'work', 1)} />,
    <S3 tFloors={a('L4', 'floors', 2)} tLeases={a('L4', 'leases', 2)} t15={a('L4', '15', 2)} tYears={a('L4', 'years', 2)} />,
    <S4 tDesks={a('L5', 'desks', 3)} tMembers={a('L5', 'members', 3)} t15={a('L5', '15', 3)} tMonths={a('L5', 'months', 3)} />,
    <S5 tFilled={a('L6', 'filled', 4)} tCovered={a('L6', 'covered', 4)} tLeft={a('L6', 'left', 4)} tStayed={a('L6', 'stayed', 4)} />,
    <S6 tNumbers={a('L7', 'numbers', 5)} tFiling={a('L7', 'filing', 5)} tWithin={a('L7', 'within', 5)} tWeeks={a('L7', 'weeks', 5)} tPulled={a('L7', 'pulled', 5)} />,
    <S7 tOffices={a('L8', 'offices', 6)} tOcc={a('L8', 'occupancy', 6)} tFell={a('L8', 'fell', 6)} t72={a('L8', '72', 6)} t46={a('L8', '46', 6)} />,
    <S8 tBankrupt={a('L9', 'bankruptcy', 7)} tShed={a('L9', 'shed', 7)} tCalled={a('L9', 'called', 7)} tLegacy={a('L9', 'legacy', 7)} />,
    <S9 tMonth={a('L10', 'fifteen-month', 8)} tYear={a('L10', 'fifteen-year', 8)} tAnd={a('L10', 'and', 8)} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [760, 820, 800, 820, 820, 820, 820, 820, 760];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  // music stays up at the very end so the loop back to frame 0 is not a silence
  const music = (fr: number) => interpolate(fr, [0, 8], [0, 1], {extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === last ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (i === last ? 0 : (f - cut[i]) * 0.06)}px) scale(${1 + (i === last ? 0 : (f - cut[i]) * 0.00012)})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/wework-lease-mismatch/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', '$4') + 2} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L7', 'pulled')} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L8', '46') + 6} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L9', 'bankruptcy') - 2} file="stamp.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
