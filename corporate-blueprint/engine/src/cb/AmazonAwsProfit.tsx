// Corporate Blueprint #017 — How Amazon really makes money: AWS earns most of the profit
// (Amazon.com, Inc., "Amazon.com Announces Third Quarter Results", 29 Oct 2026 (aboutamazon.com + Business Wire copy):
//  three months to 30 Sept 2026 — net sales $201,944m; North America $112,852m; International $43,108m; AWS $45,984m.
//  Operating income $28,076m; North America $8,723m; International $1,580m; AWS $17,773m.
//  Our calculations: AWS share of operating income 63.3%; store segments (NA + Intl) $155.96B sales, $10.30B OI = 6.6¢ per $;
//  AWS 22.8% of sales; AWS 38.7¢ per $. Cross-check: Cord Cutters News and Constellation Research, 29 Oct 2026.)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './amazon-aws-profit.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const AAP_FRAMES = Math.round(vo.total * FPS) + 18;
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

// ---------- drawings (original and generic: no logos, no smile arrow, no product photos) ----------
// a plain cardboard parcel in 3/4 view: x,y = front-face top-left
const Parcel: React.FC<{x: number; y: number; w?: number; h?: number; d?: number; p?: number; col?: string; tape?: string}> = ({x, y, w = 220, h = 160, d = 60, p = 1, col = C.white, tape = C.gold}) => {
  const o = cl(p * 2 - 1);
  const dx = d * 0.9, dy = -d * 0.55;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x} ${y} L${x + dx} ${y + dy} L${x + w + dx} ${y + dy} L${x + w} ${y} Z`} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={3.5} {...draw(p)} />
      <path d={`M${x + w} ${y} L${x + w + dx} ${y + dy} L${x + w + dx} ${y + h + dy} L${x + w} ${y + h} Z`} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={3.5} {...draw(p)} />
      <rect x={x} y={y} width={w} height={h} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} {...draw(p)} />
      {/* tape across the lid and down the front */}
      <path d={`M${x + w * 0.5} ${y} L${x + w * 0.5 + dx} ${y + dy}`} stroke={tape} strokeWidth={Math.max(6, w * 0.06)} opacity={o * 0.85} />
      <path d={`M${x + w * 0.5} ${y} L${x + w * 0.5} ${y + h * 0.32}`} stroke={tape} strokeWidth={Math.max(6, w * 0.06)} opacity={o * 0.85} />
      {/* shipping label */}
      <rect x={x + w * 0.12} y={y + h * 0.52} width={w * 0.3} height={h * 0.3} fill="none" stroke={col} strokeWidth={1.5} opacity={o * 0.6} />
      {[0, 1, 2].map((i) => <line key={i} x1={x + w * 0.15} y1={y + h * (0.6 + i * 0.07)} x2={x + w * 0.38} y2={y + h * (0.6 + i * 0.07)} stroke={col} strokeWidth={1.5} opacity={o * 0.5} />)}
    </g>
  );
};
// a server rack: x,y top-left; n units; LEDs blink with their own rhythm
const Rack: React.FC<{x: number; y: number; w?: number; h?: number; n?: number; p?: number; col?: string; led?: number; seed?: string; dashed?: boolean}> = ({x, y, w = 240, h = 420, n = 8, p = 1, col = C.gold, led = 1, seed = 'r', dashed = false}) => {
  const f = useCurrentFrame();
  const o = cl(p * 2 - 1);
  const uh = (h - 40) / n;
  return (
    <g strokeLinejoin="round">
      <rect x={x} y={y} width={w} height={h} rx={8} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} strokeDasharray={dashed ? '12 10' : undefined} {...(dashed ? {} : draw(p))} opacity={dashed ? p : 1} />
      {Array.from({length: n}, (_, i) => {
        const uy = y + 20 + i * uh;
        return (
          <g key={i} opacity={o}>
            <rect x={x + 16} y={uy + 4} width={w - 32} height={uh - 8} rx={4} fill="none" stroke={col} strokeWidth={1.8} opacity={0.7} strokeDasharray={dashed ? '6 6' : undefined} />
            {[0, 1, 2, 3, 4].map((v) => <line key={v} x1={x + w * 0.42 + v * w * 0.07} y1={uy + uh * 0.3} x2={x + w * 0.42 + v * w * 0.07} y2={uy + uh * 0.7} stroke={col} strokeWidth={1.5} opacity={0.45} />)}
            {[0, 1, 2].map((k) => {
              const ph = rnd(`${seed}${i}${k}`);
              const on = Math.sin(f / (3 + ph * 5) + ph * 20) > 0.1 - 0.4 * ph;
              return <circle key={k} cx={x + 30 + k * 16} cy={uy + uh / 2} r={4.5} fill={k === 0 ? C.goldHi : col} opacity={led * (on ? 1 : 0.18)} />;
            })}
          </g>
        );
      })}
    </g>
  );
};
// generic one-dollar note (no real design): x,y top-left
const Note: React.FC<{x: number; y: number; w?: number; h?: number; p?: number; col?: string; clip?: [number, number]}> = ({x, y, w = 600, h = 260, p = 1, col = C.white, clip}) => {
  const o = cl(p * 2 - 1);
  const id = `nc${x}${y}${clip ? clip.join('') : ''}`;
  return (
    <g>
      {clip && <defs><clipPath id={id}><rect x={x + w * clip[0]} y={y - 10} width={w * (clip[1] - clip[0])} height={h + 20} /></clipPath></defs>}
      <g clipPath={clip ? `url(#${id})` : undefined} strokeLinejoin="round">
        <rect x={x} y={y} width={w} height={h} rx={10} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} {...draw(p)} />
        <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx={6} fill="none" stroke={col} strokeWidth={1.5} opacity={0.5 * o} />
        <ellipse cx={x + w / 2} cy={y + h / 2} rx={h * 0.32} ry={h * 0.36} fill="none" stroke={col} strokeWidth={2} opacity={0.6 * o} />
        <text x={x + w / 2} y={y + h / 2 + h * 0.13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={h * 0.36} fill={col} opacity={o}>$1</text>
        <text x={x + 38} y={y + 62} fontFamily={SANS} fontWeight={800} fontSize={40} fill={col} opacity={o * 0.8}>1</text>
        <text x={x + w - 60} y={y + h - 34} fontFamily={SANS} fontWeight={800} fontSize={40} fill={col} opacity={o * 0.8}>1</text>
      </g>
    </g>
  );
};
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 14, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={C.goldHi} stroke={C.goldLo} strokeWidth={2} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 1.15} fill={C.goldLo}>$</text>
  </g>
);
// things moving along a straight line a -> b
const Stream: React.FC<{a: [number, number]; b: [number, number]; n?: number; speed?: number; o?: number; kind?: 'coin' | 'dot'; seed?: number}> = ({a, b, n = 4, speed = 0.03, o = 1, kind = 'dot', seed = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({length: n}, (_, k) => {
        const q = (f * speed + k / n + seed) % 1;
        const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
        const oo = o * interpolate(q, [0, 0.12, 0.85, 1], [0, 1, 1, 0]);
        return kind === 'coin' ? <Coin key={k} x={x} y={y} r={12} o={oo} /> : <rect key={k} x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={C.white} opacity={oo * 0.85} />;
      })}
    </g>
  );
};
const Ring: React.FC<{x: number; y: number; rx: number; ry: number; p: number}> = ({x, y, rx, ry, p}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={C.goldHi} strokeWidth={4} transform={`rotate(-6 ${x} ${y})`} {...draw(p)} style={{filter: GLOW}} />
);
// a stacked column: bottom part white (store), top part gold (AWS); grow 0..1
const Column: React.FC<{x: number; y: number; w: number; h: number; gold: number; grow: number; glowGold?: number}> = ({x, y, w, h, gold, grow, glowGold = 0}) => {
  const f = useCurrentFrame();
  const H = h * grow;
  const gH = H * gold, wH = H - gH;
  const bottom = y + h;
  return (
    <g>
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="8 8" />
      <rect x={x} y={bottom - wH} width={w} height={wH} fill="rgba(244,241,234,0.08)" stroke={C.white} strokeWidth={3} />
      {/* hatching inside the store part */}
      <g opacity={0.25}>{Array.from({length: Math.floor(wH / 34)}, (_, i) => <line key={i} x1={x} y1={bottom - 10 - i * 34} x2={x + w} y2={bottom - 30 - i * 34} stroke={C.white} strokeWidth={1.5} />)}</g>
      <rect x={x} y={bottom - H} width={w} height={gH} fill={C.gold} fillOpacity={0.35 + 0.15 * glowGold + 0.05 * Math.sin(f / 9)} stroke={C.goldHi} strokeWidth={3} style={{filter: glowGold > 0.3 ? GLOW : undefined}} />
    </g>
  );
};

// ---------- scenes ----------
// S1 · hook (number first): 63% of operating income from the part shoppers never see
const S1: React.FC<{tProfit: number; tNever: number}> = ({tProfit, tNever}) => {
  const f = useCurrentFrame();
  const ring = prog(f, tNever - 4, 16);
  const bar = 0.3 + 0.7 * prog(f, -10, 40);
  const glow = prog(f, tProfit - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="AMAZON · JUL–SEP 2026" at={-20} />
      <Big x={66} y={392} text="63%" o={1} size={150} s={pulse(f, tProfit)} />
      <Label x={420} y={402} w={520} align="left" size={24} color={C.white} text={'OF AMAZON\'S OPERATING INCOME\nCAME FROM A PART MOST\nSHOPPERS NEVER SEE'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g style={{filter: WGLOW}} transform={`translate(0 ${4 * Math.sin(f / 18)})`}>
          <Parcel x={110} y={720} w={260} h={190} d={70} />
        </g>
        <g style={{filter: glow > 0.3 ? GLOW : undefined}}>
          <Rack x={620} y={600} w={230} h={360} n={7} seed="s1" dashed={glow < 0.3} led={0.4 + 0.6 * glow} />
        </g>
        {/* operating income bar: 37% store, 63% the hidden part */}
        <rect x={70} y={1030} width={870} height={44} fill="none" stroke={C.line} strokeWidth={2} />
        <rect x={70} y={1030} width={870 * 0.367 * bar} height={44} fill="rgba(244,241,234,0.12)" stroke={C.white} strokeWidth={2.5} />
        <rect x={70 + 870 * 0.367} y={1030} width={870 * 0.633 * bar} height={44} fill={C.gold} fillOpacity={0.4 + 0.1 * Math.sin(f / 8)} stroke={C.goldHi} strokeWidth={2.5} />
        <Ring x={735} y={780} rx={170} ry={230} p={ring} />
      </svg>
      <Label x={90} y={950} w={300} size={20} ls={3} color={DIM} text={'THE STORE'} o={1} />
      <Label x={70} y={985} w={320} align="left" size={18} ls={2} color={C.white} text={'37%'} o={bar > 0.9 ? 1 : 0} />
      <Label x={620} y={985} w={320} align="right" size={18} ls={2} color={C.goldHi} text={'63%'} o={bar > 0.9 ? 1 : 0} />
      <Label x={620} y={545} w={230} size={20} ls={3} color={C.gold} text={'???'} o={1 - glow * 0.5} />
      <Source text="AMAZON Q3 2026 RESULTS, 29 OCT 2026 · OPERATING INCOME $28.1B · SHARE = OUR CALCULATION" at={-10} y={1110} />
    </AbsoluteFill>
  );
};

// S2 · the store: parcels on a conveyor, $156B of sales in three months
const S2: React.FC<{tNot: number; tSales: number; t156: number; tMonths: number}> = ({tNot, tSales, t156, tMonths}) => {
  const f = useCurrentFrame();
  const belt = prog(f, -10, 20);
  const notO = fade(f, tNot - 4, tSales - 6, 8, 10);
  const num = prog(f, t156 - 3, 10);
  const mon = prog(f, tMonths - 4, 12);
  const sp = 2.4;
  return (
    <AbsoluteFill>
      <Kicker text="THE STORE · Q3 2026" at={-6} />
      <Label x={70} y={430} w={870} align="left" size={30} ls={6} color={C.white} text={'NOT THE STORE…'} o={notO} />
      <Big x={70} y={420} text="$156B" o={num} color={C.white} size={130} w={560} s={pulse(f, t156)} />
      <Label x={70} y={570} w={860} align="left" size={22} ls={3} color={C.white} text={'NET SALES · NORTH AMERICA + INTERNATIONAL SEGMENTS'} o={num} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* conveyor */}
        <g opacity={belt}>
          <rect x={60} y={900} width={880} height={36} rx={18} fill={FILL} stroke={C.white} strokeWidth={3} />
          {Array.from({length: 12}, (_, i) => {
            const cx = 82 + i * 76;
            const a = (f * 9) % 360;
            return <g key={i} transform={`rotate(${a} ${cx} 918)`}><circle cx={cx} cy={918} r={13} fill="none" stroke={C.white} strokeWidth={2} opacity={0.6} /><line x1={cx - 13} y1={918} x2={cx + 13} y2={918} stroke={C.white} strokeWidth={1.5} opacity={0.6} /></g>;
          })}
          <line x1={120} y1={936} x2={100} y2={1010} stroke={C.line} strokeWidth={4} />
          <line x1={880} y1={936} x2={900} y2={1010} stroke={C.line} strokeWidth={4} />
        </g>
        {/* parcels riding the belt, looping */}
        {Array.from({length: 5}, (_, k) => {
          const span = 1040;
          const xx = ((f * sp + k * (span / 5)) % span) - 140;
          const w = [150, 120, 170, 110, 140][k], h = [110, 90, 120, 80, 100][k];
          const o = interpolate(xx, [-140, -40, 600, 700], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <g key={k} opacity={o * belt}><Parcel x={xx} y={900 - h} w={w} h={h} d={34} /></g>;
        })}
        {/* three month calendar tiles */}
        {['JUL', 'AUG', 'SEP'].map((m, i) => (
          <g key={m} opacity={mon} transform={`translate(0 ${(1 - mon) * 20 * (i + 1)})`}>
            <rect x={600 + i * 110} y={640} width={90} height={90} rx={8} fill={FILL} stroke={C.gold} strokeWidth={3} />
            <line x1={600 + i * 110} y1={668} x2={690 + i * 110} y2={668} stroke={C.gold} strokeWidth={2} />
            <text x={645 + i * 110} y={712} textAnchor="middle" fontFamily={MONO} fontSize={22} fill={C.goldHi}>{m}</text>
          </g>
        ))}
      </svg>
      <Source text="AMAZON Q3 2026: NORTH AMERICA $112.9B + INTERNATIONAL $43.1B NET SALES" at={t156 - 3} y={1110} />
    </AbsoluteFill>
  );
};

// S3 · what the store kept: a dollar cut down to a 6.6¢ sliver
const S3: React.FC<{tKept: number; t10: number; tUnder: number; t7: number}> = ({tKept, t10, tUnder, t7}) => {
  const f = useCurrentFrame();
  const pN = prog(f, -12, 18);
  const cut = prog(f, tKept, 16);
  const drop = prog(f, tKept + 8, 40);
  const ten = prog(f, t10 - 3, 10);
  const cents = prog(f, t7 - 4, 10);
  const nx = 150, ny = 470, nw = 720, nh = 300;
  const sx = nx + nw * 0.934;
  return (
    <AbsoluteFill>
      <Kicker text="WHAT THE STORE KEPT" at={-6} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* the 93.4% that goes to costs slides down and dims */}
        <g transform={`translate(${nx + (110 - nx) * drop} ${ny + (840 - ny) * drop + 5 * Math.sin(f / 14)}) scale(${1 - 0.5 * drop}) translate(${-nx} ${-ny})`} opacity={1 - 0.55 * drop}>
          <Note x={nx} y={ny} w={nw} h={nh} p={pN} clip={[0, 0.934]} />
        </g>
        {/* the 6.6% sliver stays and turns gold */}
        <g transform={`translate(${30 * cut} ${-10 * cut})`} style={{filter: cut > 0.5 ? GLOW : undefined}}>
          <Note x={nx} y={ny} w={nw} h={nh} p={pN} clip={[0.934, 1]} col={cut > 0.5 ? C.goldHi : C.white} />
        </g>
        {/* the cut line */}
        <line x1={sx} y1={ny - 30} x2={sx} y2={ny + nh + 30} stroke={C.goldHi} strokeWidth={3} {...draw(cut)} />
      </svg>
      <Label x={110} y={1000} w={360} size={22} ls={6} color={DIM} text={'COSTS'} o={drop} />
      <Label x={540} y={810} w={400} align="left" size={30} ls={2} color={C.white} font={SANS} weight={800} text={'$10.3B KEPT'} o={ten} />
      <Label x={540} y={852} w={400} align="left" size={18} ls={3} color={C.white} text={'OPERATING INCOME'} o={ten} />
      <Big x={540} y={895} text="6.6¢" o={cents} size={100} w={400} s={pulse(f, t7)} />
      <Label x={540} y={1005} w={400} align="left" size={20} ls={3} color={C.goldHi} text={'PER $1 OF SALES (UNDER 7¢)'} o={cents} />
      <Source text="OPERATING INCOME: N. AMERICA $8.7B + INTL $1.6B · ¢ PER $ = OUR CALCULATION" at={t10 - 3} y={1110} />
    </AbsoluteFill>
  );
};

// S4 · the reveal: a server hall behind the store
const S4: React.FC<{tAws: number; tName: number}> = ({tAws, tName}) => {
  const f = useCurrentFrame();
  const aws = prog(f, tAws - 3, 10);
  const nm = prog(f, tName - 4, 12);
  const racks = [
    {x: 90, y: 600, w: 200, h: 420},
    {x: 320, y: 620, w: 180, h: 380},
    {x: 525, y: 640, w: 160, h: 340},
    {x: 705, y: 655, w: 140, h: 310},
  ];
  return (
    <AbsoluteFill>
      <Kicker text="THE OTHER PART" at={-6} />
      <Big x={70} y={400} text="AWS" o={aws} size={140} w={500} s={pulse(f, tAws)} />
      <Label x={440} y={440} w={500} align="left" size={24} ls={4} color={C.white} text={'AMAZON\nWEB SERVICES'} o={nm} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* floor perspective lines */}
        <g opacity={0.5}>{[0, 1, 2, 3].map((i) => <line key={i} x1={70 + i * 60} y1={1060} x2={940} y2={990 - i * 10} stroke={C.line} strokeWidth={2} />)}</g>
        {racks.map((r, i) => (
          <g key={i} style={{filter: aws > 0.5 ? GLOW : undefined}}>
            <Rack {...r} n={[8, 7, 6, 6][i]} p={prog(f, -14 + i * 7, 22)} seed={`s4${i}`} />
          </g>
        ))}
        {/* cables overhead */}
        <path d="M190 600 Q300 540 410 620 Q520 560 605 640 Q690 590 775 655" fill="none" stroke={C.gold} strokeWidth={2.5} strokeDasharray="4 8" strokeDashoffset={-f * 1.5} opacity={0.7} />
      </svg>
      <Source text="AWS = AMAZON WEB SERVICES, ONE OF AMAZON'S THREE REPORTED SEGMENTS" at={tName - 4} y={1110} />
    </AbsoluteFill>
  );
};

// S5 · what AWS rents out: computing and storage to other companies
const S5: React.FC<{tRents: number; tComp: number; tStor: number; tCos: number}> = ({tRents, tComp, tStor, tCos}) => {
  const f = useCurrentFrame();
  const pR = prog(f, -12, 18);
  const comp = prog(f, tComp - 3, 10);
  const stor = prog(f, tStor - 3, 10);
  const cos = prog(f, tRents - 4, 16);
  const cosL = prog(f, tCos - 6, 10);
  const rent = prog(f, tRents - 3, 10);
  const clients: [number, number, string][] = [[80, 560, 'APP'], [80, 900, 'SHOP'], [740, 560, 'STUDIO'], [740, 900, 'LAB']];
  return (
    <AbsoluteFill>
      <Kicker text="WHAT AWS SELLS" at={-6} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g style={{filter: GLOW}}><Rack x={400} y={560} w={210} h={420} n={7} p={pR} seed="s5" /></g>
        {/* chip icon (computing) and disk icon (storage) on the rack's sides */}
        <g opacity={comp} transform={`translate(505 ${505 - 6 * Math.sin(f / 10)})`}>
          <rect x={-34} y={-34} width={68} height={68} rx={6} fill={FILL} stroke={C.goldHi} strokeWidth={3} />
          <rect x={-16} y={-16} width={32} height={32} fill="none" stroke={C.goldHi} strokeWidth={2} />
          {[-20, -7, 7, 20].map((d) => <g key={d}><line x1={d} y1={-34} x2={d} y2={-46} stroke={C.goldHi} strokeWidth={2} /><line x1={d} y1={34} x2={d} y2={46} stroke={C.goldHi} strokeWidth={2} /><line x1={-34} y1={d} x2={-46} y2={d} stroke={C.goldHi} strokeWidth={2} /><line x1={34} y1={d} x2={46} y2={d} stroke={C.goldHi} strokeWidth={2} /></g>)}
        </g>
        <g opacity={stor} transform={`translate(505 1040)`}>
          {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-i * 18} rx={60} ry={16} fill={FILL} stroke={C.goldHi} strokeWidth={3} />)}
        </g>
        {clients.map(([x, y, n], i) => {
          const rx = x < 400 ? 400 : 610;
          const cx = x + 100, cy = y + 55;
          return (
            <g key={n} opacity={cos}>
              <rect x={x} y={y} width={200} height={110} rx={10} fill={FILL} stroke={C.white} strokeWidth={3} />
              <text x={cx} y={cy + 10} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={4} fill={C.white}>{n}</text>
              <line x1={x < 400 ? x + 200 : x} y1={cy} x2={rx} y2={770} stroke={C.white} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.5} />
              <Stream a={[rx, 760]} b={[x < 400 ? x + 200 : x, cy - 10]} n={3} speed={0.035} seed={i * 0.21} o={rent} />
              <Stream a={[x < 400 ? x + 200 : x, cy + 14]} b={[rx, 790]} n={3} speed={0.03} kind="coin" seed={i * 0.37} o={rent * cos} />
            </g>
          );
        })}
      </svg>
      <Label x={300} y={440} w={410} size={22} ls={4} color={C.goldHi} text={'COMPUTING'} o={comp} />
      <Label x={300} y={1072} w={410} size={22} ls={4} color={C.goldHi} text={'STORAGE'} o={stor} />
      <Label x={80} y={700} w={200} size={18} ls={2} color={DIM} text={'OTHER\nCOMPANIES'} o={cosL} />
      <Source text="AMAZON Q3 2026 RELEASE: 'CORE COMPUTE AND STORAGE REVENUE' (CEO A. JASSY)" at={tComp - 3} y={1130} />
    </AbsoluteFill>
  );
};

// S6 · share of sales: AWS is the thin gold top of the column
const S6: React.FC<{t46: number; tQuarter: number; tTotal: number}> = ({t46, tQuarter, tTotal}) => {
  const f = useCurrentFrame();
  const grow = 0.25 + 0.75 * prog(f, -10, 40);
  const g46 = prog(f, t46 - 3, 10);
  const q = prog(f, tQuarter - 4, 14);
  const tot = prog(f, tTotal - 6, 10);
  const x = 150, y = 470, w = 240, h = 560;
    return (
    <AbsoluteFill>
      <Kicker text="SHARE OF SALES · Q3 2026" at={-6} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Column x={x} y={y} w={w} h={h} gold={0.228} grow={grow} glowGold={g46} />
        {/* the one-quarter mark, measured from the top where the gold part sits */}
        <line x1={x - 40} y1={y + h * 0.25} x2={x + w + 60} y2={y + h * 0.25} stroke={C.goldHi} strokeWidth={3} {...draw(q)} />
      </svg>
      <Label x={470} y={y + h * 0.25 - 40} w={460} align="left" size={22} ls={3} color={C.goldHi} text={'— ONE QUARTER'} o={q} />
      <Big x={470} y={660} text="$46.0B" o={g46} size={96} w={470} s={pulse(f, t46)} />
      <Label x={470} y={765} w={470} align="left" size={22} ls={3} color={C.goldHi} text={'AWS · 22.8% OF SALES'} o={g46} />
      <Label x={470} y={850} w={470} align="left" size={22} ls={3} color={C.white} text={'STORE · $156.0B · 77.2%'} o={grow > 0.9 ? 1 : 0} />
      <Label x={470} y={900} w={470} align="left" size={22} ls={3} color={DIM} text={'AMAZON TOTAL · $201.9B'} o={tot} />
      <Source text="AMAZON Q3 2026: AWS $46.0B OF $201.9B NET SALES · SHARE = OUR CALCULATION" at={t46 - 3} y={1110} />
    </AbsoluteFill>
  );
};

// S7 · share of profit: the same two parts, but the gold now fills most of the column
const S7: React.FC<{t178: number; tProfit: number; t39: number}> = ({t178, tProfit, t39}) => {
  const f = useCurrentFrame();
  const grow2 = 0.15 + 0.85 * prog(f, t178 - 10, 34);
  const lab = prog(f, tProfit - 6, 10);
  const c39 = prog(f, t39 - 4, 10);
  const y = 470, h = 480, w = 200;
  return (
    <AbsoluteFill>
      <Kicker text="SALES VS OPERATING INCOME" at={-6} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Column x={110} y={y} w={w} h={h} gold={0.228} grow={1} />
        <Column x={560} y={y} w={w} h={h} gold={0.633} grow={grow2} glowGold={lab} />
        <path d={`M${110 + w} ${y + 30} Q435 ${y - 40 + 8 * Math.sin(f / 12)} 560 ${y + 30}`} fill="none" stroke={C.gold} strokeWidth={2.5} strokeDasharray="6 8" strokeDashoffset={-f} opacity={0.7} />
      </svg>
      <Label x={70} y={y + h + 24} w={280} size={20} ls={3} color={C.white} text={'SALES\nAWS 23%'} o={1} />
      <Label x={510} y={y + h + 24} w={300} size={20} ls={3} color={C.goldHi} text={'OPERATING INCOME\nAWS 63%'} o={lab} />
      <Big x={775} y={y + 120} text="$17.8B" o={prog(f, t178 - 3, 10)} size={46} w={165} s={pulse(f, t178)} />
      <Label x={780} y={y + 200} w={160} align="left" size={16} ls={2} color={C.goldHi} text={'AWS'} o={prog(f, t178 - 3, 10)} />
      <Label x={780} y={y + h - 90} w={160} align="left" size={16} ls={2} color={C.white} text={'STORE\n$10.3B'} o={lab} />
      {/* cents per dollar side by side */}
      <div style={{position: 'absolute', left: 70, width: 870, top: 1058, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 22, letterSpacing: 2, opacity: c39}}>
        <span style={{color: C.white}}>STORE: 6.6¢ PER $1</span>
        <span style={{color: C.goldHi, fontWeight: 500, transform: `scale(${pulse(f, t39)})`}}>AWS: 39¢ PER $1</span>
      </div>
      <Source text="AMAZON Q3 2026: AWS OPERATING INCOME $17.8B · ¢ PER $ = OUR CALCULATION" at={t178 - 3} y={1110} />
    </AbsoluteFill>
  );
};

// S8 · payoff: the box at your door vs the server you never see
const S8: React.FC<{tBoxes: number; tMoney: number; tServers: number; tProfit: number; end: number}> = ({tBoxes, tMoney, tServers, tProfit, end}) => {
  const f = useCurrentFrame();
  const door = prog(f, -10, 22);
  const money = prog(f, tMoney - 6, 12);
  const srv = prog(f, tServers - 6, 20);
  const prof = prog(f, tProfit - 6, 10);
  const out = prog(f, end - 30, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="Q3 2026" at={-6} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* a front door with a parcel on the step */}
          <g style={{filter: WGLOW}}>
            <rect x={110} y={480} width={240} height={430} rx={6} fill={FILL} fillOpacity={door} stroke={C.white} strokeWidth={4} {...draw(door)} />
            <rect x={140} y={515} width={180} height={150} fill="none" stroke={C.white} strokeWidth={1.8} opacity={0.5 * door} />
            <rect x={140} y={690} width={180} height={190} fill="none" stroke={C.white} strokeWidth={1.8} opacity={0.5 * door} />
            <circle cx={318} cy={705} r={9} fill={C.white} opacity={door} />
            <line x1={80} y1={912} x2={420} y2={912} stroke={C.white} strokeWidth={4} opacity={door} />
            <g transform={`translate(0 ${-4 * Math.abs(Math.sin(f / 16))})`}><Parcel x={250} y={830} w={130} h={80} d={34} p={prog(f, tBoxes - 6, 14)} /></g>
          </g>
          {/* the server you never see, behind a dashed wall */}
          <rect x={560} y={470} width={340} height={450} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="10 10" />
          <g style={{filter: srv > 0.5 ? GLOW : undefined}}><Rack x={620} y={500} w={220} h={400} n={7} p={srv > 0.5 ? 1 : 0.35 + 0.65 * prog(f, -10, 40)} dashed={srv < 0.5} led={0.3 + 0.7 * srv} col={srv > 0.5 ? C.gold : C.line} seed="s8" /></g>
        </svg>
        <Label x={70} y={950} w={400} size={22} ls={3} color={C.white} text={'MOST OF THE SALES'} o={money} />
        <Label x={540} y={950} w={400} size={22} ls={3} color={C.goldHi} text={'MOST OF THE PROFIT'} o={prof} />
        <Source text="STORE 77% OF SALES · AWS 63% OF OPERATING INCOME (Q3 2026, OUR CALCULATION)" at={tMoney - 6} y={1110} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Rack x={430} y={620} w={150} h={260} n={5} seed="end" /></g>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 930, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const AmazonAwsProfit: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tProfit={WT('L1', 'profit')} tNever={WT('L1', 'never')} />,
    <S2 tNot={r(1, WT('L2', 'not'))} tSales={r(1, WT('L2', 'brought'))} t156={r(1, WT('L2', '$156'))} tMonths={r(1, WT('L2', 'three'))} />,
    <S3 tKept={r(2, WT('L3', 'kept'))} t10={r(2, WT('L3', '$10'))} tUnder={r(2, WT('L3', 'under'))} t7={r(2, WT('L3', '7'))} />,
    <S4 tAws={r(3, WT('L4', 'aws'))} tName={r(3, WT('L4', 'amazon'))} />,
    <S5 tRents={r(4, WT('L5', 'rents'))} tComp={r(4, WT('L5', 'computing'))} tStor={r(4, WT('L5', 'storage'))} tCos={r(4, WT('L5', 'companies'))} />,
    <S6 t46={r(5, WT('L6', '$46'))} tQuarter={r(5, WT('L6', 'quarter'))} tTotal={r(5, WT('L6', 'total'))} />,
    <S7 t178={r(6, WT('L7', '$17'))} tProfit={r(6, WT('L7', 'profit'))} t39={r(6, WT('L7', '39'))} />,
    <S8 tBoxes={r(7, WT('L8', 'boxes'))} tMoney={r(7, WT('L8', 'money'))} tServers={r(7, WT('L8', 'servers'))} tProfit={r(7, WT('L8', 'profit'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [780, 820, 640, 780, 780, 760, 760, 720];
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
      <Audio src={staticFile('cb/amazon-aws-profit/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => (i === 3 ? null : <SFX key={i} at={c - 12} file="whoosh.wav" vol={0.10} />))}
      <SFX at={WT('L1', 'profit')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', '$156')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', 'kept')} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L4', 'aws')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L6', '$46')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L7', '$17')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L7', '39')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L8', 'servers')} file="shimmer.wav" vol={0.10} />
    </AbsoluteFill>
  );
};
