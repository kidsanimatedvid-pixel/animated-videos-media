// Corporate Blueprint #004 — Where your ~2% card fee goes: the bank, the processor, and Visa's sliver
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './visa-swipe-fee.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const VISA_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const x = ln.words.find((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const TAU = Math.PI * 2;

// ---------- drawings (all original; generic card, no logos) ----------
// Illustrative split of a ~$2.36 fee: issuing bank (interchange) / processor / Visa network fee
const SPLIT = {bank: 0.8, proc: 0.14, visa: 0.06};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
};
// The fee "coin": three wedges. pop = how far each wedge is pulled out; hi = which wedge glows
const FeeCoin: React.FC<{cx: number; cy: number; r: number; p?: number; pop?: [number, number, number]; hi?: number; sw?: number}> = ({cx, cy, r, p = 1, pop = [0, 0, 0], hi = -1, sw = 4}) => {
  const a = [0, SPLIT.bank * TAU, (SPLIT.bank + SPLIT.proc) * TAU, TAU];
  const cols = [C.white, C.line, C.goldHi];
  const fills = ['rgba(244,241,234,0.07)', 'rgba(43,68,102,0.35)', 'rgba(243,223,169,0.35)'];
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const mid = (a[i] + a[i + 1]) / 2 - Math.PI / 2;
        const dx = Math.cos(mid) * pop[i], dy = Math.sin(mid) * pop[i];
        const glow = hi === i;
        return (
          <g key={i} transform={`translate(${dx} ${dy})`} style={glow ? {filter: 'drop-shadow(0 0 16px rgba(243,223,169,0.75))'} : undefined}>
            <path d={arc(cx, cy, r, a[i], a[i + 1])} fill={fills[i]} opacity={cl(p * 1.5 - 0.3)} stroke="none" />
            <path d={arc(cx, cy, r, a[i], a[i + 1])} fill="none" stroke={i === 1 ? '#5D7BA3' : cols[i]} strokeWidth={glow ? sw + 1.5 : sw} strokeLinejoin="round" {...draw(cl(p))} />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r * 0.16} fill={C.navy} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <text x={cx} y={cy + r * 0.07} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 0.17} fill={C.gold} opacity={cl(p * 2 - 1)}>$</text>
    </g>
  );
};

// Generic payment card (no network marks): chip, contactless arcs, masked number
const Card: React.FC<{x: number; y: number; w?: number; rot?: number; p?: number}> = ({x, y, w = 360, rot = -8, p = 1}) => {
  const h = w * 0.63;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      <rect x={0} y={0} width={w} height={h} rx={22} fill="rgba(244,241,234,0.06)" {...draw(p)} />
      <g opacity={cl(p * 2 - 0.8)}>
        <rect x={w * 0.1} y={h * 0.34} width={w * 0.15} height={h * 0.24} rx={6} stroke={C.gold} />
        <path d={`M${w * 0.1} ${h * 0.46} L${w * 0.25} ${h * 0.46} M${w * 0.175} ${h * 0.34} L${w * 0.175} ${h * 0.58}`} stroke={C.gold} strokeWidth={2} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${w * 0.33 + i * 14} ${h * 0.36} Q${w * 0.36 + i * 14} ${h * 0.46} ${w * 0.33 + i * 14} ${h * 0.56}`} strokeWidth={3} />)}
        <text x={w * 0.1} y={h * 0.82} fontFamily={MONO} fontSize={w * 0.075} fill={C.white} stroke="none" letterSpacing={4}>•••• •••• •••• 4021</text>
      </g>
    </g>
  );
};

// Card terminal with a small screen
const Terminal: React.FC<{x: number; y: number; p?: number; amount: string; f: number}> = ({x, y, p = 1, amount, f}) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <path d="M30 0 L190 0 Q220 0 220 30 L220 250 Q220 280 190 280 L30 280 Q0 280 0 250 L0 30 Q0 0 30 0 Z" fill="rgba(244,241,234,0.05)" {...draw(p)} />
    <rect x={26} y={28} width={168} height={86} rx={8} stroke={C.gold} fill="rgba(12,23,38,0.9)" opacity={cl(p * 2 - 0.6)} />
    <text x={110} y={86} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill={C.white} stroke="none" opacity={cl(p * 2 - 0.6)}>{amount}</text>
    <g opacity={cl(p * 2 - 1)} strokeWidth={3}>
      {Array.from({length: 9}, (_, i) => <rect key={i} x={36 + (i % 3) * 54} y={136 + Math.floor(i / 3) * 42} width={38} height={26} rx={6} />)}
    </g>
    {/* contactless pulse */}
    {[0, 1, 2].map((i) => {
      const k = ((f / 24 + i / 3) % 1);
      return <path key={i} d={`M${-26 - k * 60} ${60 - k * 30} Q${-46 - k * 80} ${130} ${-26 - k * 60} ${200 + k * 30}`} stroke={C.goldHi} strokeWidth={4} opacity={(1 - k) * 0.8 * cl(p * 2 - 1)} />;
    })}
  </g>
);

// Vault door (the issuing bank)
const Vault: React.FC<{cx: number; cy: number; r?: number; p?: number; f: number}> = ({cx, cy, r = 120, p = 1, f}) => (
  <g fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round">
    <rect x={cx - r * 1.15} y={cy - r * 1.15} width={r * 2.3} height={r * 2.3} rx={18} fill="rgba(244,241,234,0.04)" {...draw(p)} />
    <circle cx={cx} cy={cy} r={r} {...draw(cl(p * 1.3 - 0.1))} />
    <circle cx={cx} cy={cy} r={r * 0.82} strokeWidth={2} opacity={cl(p * 2 - 1)} />
    <g transform={`rotate(${f * 1.5} ${cx} ${cy})`} opacity={cl(p * 2 - 1)}>
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * TAU) / 6; return <line key={i} x1={cx + r * 0.2 * Math.cos(a)} y1={cy + r * 0.2 * Math.sin(a)} x2={cx + r * 0.62 * Math.cos(a)} y2={cy + r * 0.62 * Math.sin(a)} strokeWidth={6} stroke={C.gold} />; })}
      <circle cx={cx} cy={cy} r={r * 0.2} stroke={C.gold} fill={C.navy} />
    </g>
    {[-0.6, 0.6].map((k, i) => <rect key={i} x={cx - r * 1.15 - 14} y={cy + k * r - 22} width={14} height={44} rx={4} opacity={cl(p * 2 - 1)} />)}
  </g>
);

// Gear (processor machine)
const Gear: React.FC<{cx: number; cy: number; r: number; rot: number; p?: number; stroke?: string}> = ({cx, cy, r, rot, p = 1, stroke = '#8FA8C8'}) => {
  const n = 10;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = ((i + 0.5) / n) * TAU;
    const pts = [[a0, r], [a0 + 0.08, r * 1.2], [a1 - 0.08, r * 1.2], [a1, r], [(i + 1) / n * TAU, r]];
    pts.forEach(([a, rr], j) => { d += `${i === 0 && j === 0 ? 'M' : 'L'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `; });
  }
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`} fill="none" stroke={stroke} strokeWidth={4} strokeLinejoin="round">
      <path d={d + 'Z'} fill="rgba(43,68,102,0.25)" {...draw(p)} />
      <circle cx={cx} cy={cy} r={r * 0.35} opacity={cl(p * 2 - 1)} />
    </g>
  );
};

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontSize: size, letterSpacing: 4, color, opacity: o, lineHeight: 1.35}}>{text}</div>
);

// ---------- scenes ----------
// S1 — hook: card taps, $100 on the terminal, "≈ $2 FEE" and the fee coin already on screen at frame 0
const S1: React.FC<{tFee: number; tSliver: number}> = ({tFee, tSliver}) => {
  const f = useCurrentFrame();
  const cam = interpolate(f, [0, 240], [1.0, 1.05]);
  const tap = Math.sin(cl(f / 26) * Math.PI) + Math.sin(cl((f - 84) / 26) * Math.PI);
  const arrowP = prog(f, tFee - 14, 18);
  const spin = interpolate(f, [0, 240], [0, 10]);
  const sl = prog(f, tSliver - 6, 16);
  const feeHi = prog(f, tFee - 4, 10);
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 40%'}}>
      <Kicker text="FIG. 4 — ONE TAP" at={-20} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`translate(${tap * 40} ${-tap * 10})`}><Card x={90} y={470} w={360} rot={-10} /></g>
        <Terminal x={640} y={410} amount="$100.00" f={f} />
        <g transform={`rotate(${spin} 720 900)`}><FeeCoin cx={720} cy={900} r={150} pop={[0, 0, 46 * sl]} hi={sl > 0.1 ? 2 : -1} /></g>
        <path d="M640 700 Q600 740 600 790" stroke={C.goldHi} strokeWidth={4} fill="none" {...draw(arrowP)} />
        <path d="M584 772 L600 794 L616 772" stroke={C.goldHi} strokeWidth={4} fill="none" opacity={arrowP > 0.95 ? 1 : 0} strokeLinejoin="round" />
        <circle cx={720} cy={900} r={150 + 30 * feeHi} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={feeHi * (1 - prog(f, tFee + 6, 20)) * 0.8} />
      </svg>
      <div style={{position: 'absolute', left: COL.left, top: 760, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.dim}}>THE STORE PAYS</div>
      <div style={{position: 'absolute', left: COL.left - 4, top: 800, fontFamily: SERIF, fontSize: 180, lineHeight: 1, color: C.goldHi, textShadow: `0 0 ${20 + 20 * feeHi}px rgba(212,175,106,0.5)`}}>≈$2</div>
      <div style={{position: 'absolute', left: COL.left, top: 990, fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: C.gold}}>IN FEES</div>
      <Label x={790} y={700} w={200} text="VISA?" o={sl} color={C.goldHi} size={28} align="left" />
      <Source at={0} text="US card fees average 2.36% of a sale (Merchants Payments Coalition, via Reuters, 10 Jun 2026) · split illustrative" />
    </AbsoluteFill>
  );
};

// S2 — the biggest wedge travels to the bank that issued the card
const S2: React.FC<{tInter: number; tBank: number}> = ({tInter, tBank}) => {
  const f = useCurrentFrame();
  const coin = prog(f, 0, 18);
  const pull = prog(f, tInter - 4, 20);
  const go = prog(f, tBank - 18, 22);
  const vault = prog(f, tBank - 30, 26);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.1 — THE BIG SLICE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <FeeCoin cx={330} cy={760} r={200} p={coin} pop={[30 * pull, 0, 0]} hi={pull > 0.2 ? 0 : -1} />
        <path d="M560 760 C620 700 660 700 700 740" stroke={C.goldHi} strokeWidth={5} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 2} opacity={go} />
        <path d="M688 712 L704 744 L670 750" stroke={C.goldHi} strokeWidth={5} fill="none" opacity={go} strokeLinejoin="round" />
        <Vault cx={800} cy={760} r={92} p={vault} f={f} />
        {/* traveling coin */}
        <circle cx={interpolate(go, [0, 1], [560, 790])} cy={760 - Math.sin(go * Math.PI) * 80} r={18} fill={C.goldHi} opacity={go * (1 - prog(f, tBank + 10, 10))} />
      </svg>
      <Label x={130} y={470} w={400} text="INTERCHANGE" o={pull} color={C.white} size={34} />
      <Label x={130} y={515} w={400} text="≈ MOST OF THE FEE" o={pull} color={C.dim} size={22} />
      <Label x={610} y={900} w={300} text={'THE BANK THAT\nISSUED YOUR CARD'} o={prog(f, tBank, 12)} color={C.goldHi} size={24} />
      <Source at={10} text="“Generally, IRFs are paid by acquirers to issuers.” Visa Form 10-K, FY2025" />
    </AbsoluteFill>
  );
};

// S3 — Visa writes the rate table, but is not a bank (crossed-out card and loan)
const S3: React.FC<{tBut: number; tBank: number; tCards: number; tLend: number}> = ({tBut, tBank, tCards, tLend}) => {
  const f = useCurrentFrame();
  const book = prog(f, 0, 20);
  const rows = 6;
  const out1 = prog(f, tBut - 6, 14);
  const q = prog(f, tBank - 14, 16);
  const x1 = prog(f, tCards - 4, 10), x2 = prog(f, tLend - 4, 10);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.2 — WHO SETS, WHO HOLDS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* rate table (fades back once the quote arrives) */}
        <g opacity={1 - 0.75 * out1} fill="none" stroke={C.gold} strokeWidth={4} strokeLinecap="round">
          <rect x={250} y={430} width={500} height={420} rx={12} fill="rgba(212,175,106,0.05)" {...draw(book)} />
          <line x1={250} y1={500} x2={750} y2={500} {...draw(prog(f, 8, 14))} />
          {Array.from({length: rows}, (_, i) => {
            const k = prog(f, 12 + i * 4, 12);
            return <g key={i} opacity={k}>
              <line x1={280} y1={540 + i * 50} x2={540} y2={540 + i * 50} stroke={C.line} strokeWidth={10} />
              <line x1={600} y1={540 + i * 50} x2={600 + 60 + (i * 37) % 60} y2={540 + i * 50} stroke={C.goldHi} strokeWidth={10} />
            </g>;
          })}
          {/* pen */}
          <g transform={`translate(${700 - 40 * Math.sin(f / 6)} ${560 + (f % 60) * 0.8}) rotate(35)`} opacity={book * (1 - out1)}>
            <path d="M0 0 L16 -16 L120 -120 L104 -136 L0 -32 Z M0 0 L-10 10" stroke={C.white} strokeWidth={3} fill="rgba(12,23,38,0.9)" />
          </g>
        </g>
        <text x={500} y={475} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={6} fill={C.gold} opacity={book * (1 - 0.75 * out1)}>RATE TABLE</text>
        {/* card + loan icons, crossed out */}
        <g opacity={prog(f, tCards - 14, 12)}>
          <Card x={170} y={870} w={210} rot={0} />
          <path d={`M160 860 L${160 + 240 * x1} ${860 + 150 * x1}`} stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" />
        </g>
        <g opacity={prog(f, tLend - 14, 12)} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round">
          <rect x={620} y={880} width={230} height={120} rx={10} fill="rgba(244,241,234,0.05)" />
          <circle cx={735} cy={940} r={34} />
          <text x={735} y={954} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill={C.white} stroke="none">$</text>
          <path d={`M610 860 L${610 + 260 * x2} ${860 + 160 * x2}`} stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 560, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, lineHeight: 1.05, color: C.goldHi, opacity: q, transform: `translateY(${(1 - q) * 20}px)`, textShadow: '0 0 26px rgba(0,0,0,0.9)'}}>“Visa is not a<br />financial institution.”</div>
      <Label x={190} y={1030} w={180} text="CARDS" o={x1} color={C.dim} size={22} />
      <Label x={645} y={1030} w={180} text="LOANS" o={x2} color={C.dim} size={22} />
      <Source at={10} text="Visa Form 10-K, fiscal 2025: “We do not issue cards, extend credit or set rates and fees for account holders…”" />
    </AbsoluteFill>
  );
};

// S4 — the processor's wedge feeds a machine
const S4: React.FC<{tProc: number; tMark: number}> = ({tProc, tMark}) => {
  const f = useCurrentFrame();
  const coin = prog(f, 0, 14);
  const pull = prog(f, tProc - 6, 20);
  const g = prog(f, 4, 26);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.3 — THE MIDDLE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <FeeCoin cx={330} cy={760} r={190} p={coin} pop={[0, 60 * pull, 0]} hi={pull > 0.2 ? 1 : -1} />
        <Gear cx={780} cy={700} r={95} rot={f * 2} p={g} />
        <Gear cx={700} cy={860} r={58} rot={-f * 3.2 + 10} p={g} stroke={C.gold} />
        <path d={`M${560} ${700} L${640} ${700}`} stroke="#8FA8C8" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f * 2} opacity={pull} />
      </svg>
      <Label x={630} y={970} w={320} text={'PAYMENT\nPROCESSOR'} o={g} color={C.white} size={26} />
      <Label x={600} y={1045} w={380} text="+ MARKUP (VARIES)" o={prog(f, tMark - 4, 12)} color={C.goldHi} size={26} />
      <Source at={10} text="Processor (acquirer) pricing varies by contract; not set by Visa" />
    </AbsoluteFill>
  );
};

// S5 — magnifier over Visa's sliver
const S5: React.FC<{tFrac: number}> = ({tFrac}) => {
  const f = useCurrentFrame();
  const coin = prog(f, 0, 14);
  const mag = prog(f, 8, 26);
  const num = prog(f, tFrac - 4, 14);
  const mx = interpolate(mag, [0, 1], [700, 548]), my = interpolate(mag, [0, 1], [980, 596]);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.4 — VISA'S SLIVER" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <FeeCoin cx={505} cy={760} r={210} p={coin} pop={[0, 0, 26]} hi={2} />
        <g opacity={mag}>
          <circle cx={mx} cy={my} r={90} fill="rgba(243,223,169,0.08)" stroke={C.white} strokeWidth={6} />
          <line x1={mx + 64} y1={my + 64} x2={mx + 150} y2={my + 150} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 990, textAlign: 'center', opacity: num}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 96, color: C.goldHi, textShadow: '0 0 26px rgba(212,175,106,0.55)'}}>≈0.14%</span>
      </div>
      <Label x={COL.left} y={1095} w={COL.right - COL.left} text="VISA NETWORK (ASSESSMENT) FEE · TYPICAL US CREDIT" o={num} color={C.gold} size={22} />
      <Source at={10} y={1150} text="Card-brand fee per processor-published schedules (Helcim 0.14%; Nevada Treasurer 0.13%, 2019)" />
    </AbsoluteFill>
  );
};

// S6 — the contradiction: a sliver, yet $45.9B
const S6: React.FC<{tNum: number}> = ({tNum}) => {
  const f = useCurrentFrame();
  const k = prog(f, tNum - 6, 26);
  const v = 45.9 * k;
  return (
    <AbsoluteFill>
      <Kicker text="VISA · FISCAL 2026" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <FeeCoin cx={200} cy={520} r={70} pop={[0, 0, 14]} hi={2} sw={3} />
        <path d="M300 520 Q420 520 460 600" stroke={C.line} strokeWidth={3} fill="none" strokeDasharray="8 8" />
      </svg>
      <Label x={290} y={470} w={300} text="A SLIVER…" o={prog(f, 4, 12)} color={C.dim} size={24} align="left" />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 640, textAlign: 'center', fontFamily: SERIF, fontSize: 230, lineHeight: 1, color: C.gold, opacity: prog(f, 2, 14) * (1 - prog(f, tNum - 10, 8)), transform: `scale(${1 + 0.04 * Math.sin(f / 8)})`}}>$ ? B</div>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 640, textAlign: 'center', fontFamily: SERIF, fontSize: 230, lineHeight: 1, color: C.goldHi, textShadow: '0 0 40px rgba(212,175,106,0.5)', opacity: prog(f, tNum - 10, 8)}}>${v.toFixed(1)}B</div>
      <Label x={COL.left} y={900} w={COL.right - COL.left} text="NET REVENUE · YEAR TO 30 SEP 2026" o={k} color={C.gold} size={26} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 960, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 70, color: C.white, opacity: prog(f, tNum + 30, 14)}}>how?</div>
      <Source at={tNum} text="Visa fiscal Q4 and full-year 2026 results, 27 Oct 2026 (8-K)" />
    </AbsoluteFill>
  );
};

// S7 — volume: a network of nodes with pulses racing along it; transaction counter
const NODES: [number, number][] = Array.from({length: 14}, (_, i) => [140 + rnd(`nx${i}`) * 760, 430 + rnd(`ny${i}`) * 520]);
const EDGES: [number, number][] = (() => {
  const e: [number, number][] = [];
  NODES.forEach((a, i) => {
    const d = NODES.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2] as [number, number]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]);
    d.slice(0, 2).forEach(([j]) => { if (!e.some(([p, q]) => (p === j && q === i) || (p === i && q === j))) e.push([i, j]); });
  });
  return e;
})();
const S7: React.FC<{tNum: number}> = ({tNum}) => {
  const f = useCurrentFrame();
  const net = prog(f, 0, 30);
  const k = prog(f, tNum - 6, 30);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.5 — VOLUME" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {EDGES.map(([i, j], n) => {
          const [x1, y1] = NODES[i], [x2, y2] = NODES[j];
          return <g key={n}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.line} strokeWidth={3} {...draw(cl(net * 1.6 - n * 0.03))} />
            {[0, 1, 2].map((m) => {
              const t = ((f * (0.012 + 0.012 * k) + rnd(`ph${n}${m}`)) % 1);
              return <circle key={m} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={5} fill={C.goldHi} opacity={net * (0.4 + 0.6 * k)} />;
            })}
          </g>;
        })}
        {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={C.navy} stroke={C.white} strokeWidth={3} opacity={prog(f, i * 1.5, 10)} />)}
      </svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 975, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1, color: C.goldHi, opacity: prog(f, tNum - 10, 8), textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>{(74.2 * k).toFixed(1)} BILLION</div>
      <Label x={COL.left} y={1090} w={COL.right - COL.left} text="TRANSACTIONS · JUL–SEP 2026 · ≈800M A DAY" o={k} color={C.gold} size={24} />
      <Source at={tNum} y={1150} text="Processed transactions, fiscal Q4 2026: Visa 8-K, 27 Oct 2026 · per day = 74.2B ÷ 92 days" />
    </AbsoluteFill>
  );
};

// S8 — revenue streams: pipes labelled by revenue type filling one tank; cent coins dropping
const S8: React.FC<{tCents: number; at: number[]}> = ({tCents, at}) => {
  const f = useCurrentFrame();
  const pipes = [{x: 230, label: 'PROCESSING'}, {x: 505, label: 'CROSS-BORDER'}, {x: 780, label: 'SERVICES'}];
  const fill = prog(f, 10, 130);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.6 — HOW IT ADDS UP" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {pipes.map((p, i) => {
          const k = prog(f, 2 + i * 6, 18);
          return <g key={i} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round">
            <path d={`M${p.x - 24} 500 L${p.x - 24} 640 Q${p.x - 24} 700 ${505 + (p.x - 505) * 0.3 - 24} 760 L${505 + (p.x - 505) * 0.3 - 24} 800`} {...draw(k)} />
            <path d={`M${p.x + 24} 500 L${p.x + 24} 640 Q${p.x + 24} 700 ${505 + (p.x - 505) * 0.3 + 24} 760 L${505 + (p.x - 505) * 0.3 + 24} 800`} {...draw(k)} />
            {Array.from({length: 4}, (_, m) => {
              const t = ((f * 0.02 + m / 4) % 1);
              const y = 500 + t * 300;
              const x = y < 640 ? p.x : interpolate(y, [640, 800], [p.x, 505 + (p.x - 505) * 0.3]);
              return <circle key={m} cx={x} cy={y} r={9} fill={C.goldHi} stroke="none" opacity={k} />;
            })}
          </g>;
        })}
        {/* tank */}
        <rect x={300} y={800} width={410} height={250} rx={14} fill="none" stroke={C.gold} strokeWidth={5} {...draw(prog(f, 0, 20))} />
        <rect x={306} y={1044 - 238 * fill} width={398} height={238 * fill} rx={8} fill="rgba(212,175,106,0.28)" />
        <path d={`M306 ${1044 - 238 * fill} Q405 ${1034 - 238 * fill + 8 * Math.sin(f / 6)} 505 ${1044 - 238 * fill} T704 ${1044 - 238 * fill}`} stroke={C.goldHi} strokeWidth={3} fill="none" />
      </svg>
      {pipes.map((p, i) => <Label key={i} x={p.x - 150} y={440} w={300} text={p.label} o={prog(f, at[i] - 6, 12)} color={C.white} size={22} />)}
      {/* cent coins: Inter has the ¢ glyph */}
      {Array.from({length: 6}, (_, i) => {
        const k = prog(f, tCents - 4 + i * 3, 18);
        return <div key={i} style={{position: 'absolute', left: 330 + i * 58, top: 830 + k * 140 + (i % 2) * 30, width: 58, height: 58, borderRadius: 29, border: `3px solid ${C.goldHi}`, color: C.goldHi, fontFamily: SANS, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: k * (1 - prog(f, tCents + 50, 14))}}>¢</div>;
      })}
      <Source at={10} y={1150} text="Revenue types: service, data processing, international transaction, other — Visa 10-K FY2025" />
    </AbsoluteFill>
  );
};

// S9 — profit bar: $23.5B of $45.9B
const S9: React.FC<{tHalf: number}> = ({tHalf}) => {
  const f = useCurrentFrame();
  const bar = prog(f, 0, 16);
  const k = prog(f, 4, 34);
  const half = prog(f, tHalf - 6, 14);
  const W = 820, X = 90;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4.7 — WHAT IT KEPT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={X} y={700} width={W} height={130} rx={10} fill="rgba(244,241,234,0.05)" stroke={C.white} strokeWidth={4} {...draw(bar)} />
        <rect x={X + 6} y={706} width={(W - 12) * (23.5 / 45.9) * k} height={118} rx={6} fill="rgba(212,175,106,0.45)" stroke={C.goldHi} strokeWidth={3} style={{filter: 'drop-shadow(0 0 14px rgba(243,223,169,0.5))'}} />
        <line x1={X + W / 2} y1={672} x2={X + W / 2} y2={858} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" opacity={half} />
      </svg>
      <Label x={X} y={630} w={W} text="NET REVENUE $45.9B" o={bar} color={C.white} size={26} align="right" />
      <div style={{position: 'absolute', left: X, top: 860, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.goldHi, lineHeight: 1}}>${(23.5 * k).toFixed(1)}B</div>
      <Label x={X} y={965} w={500} text="NET INCOME (GAAP)" o={k} color={C.gold} size={24} align="left" />
      <div style={{position: 'absolute', left: 560, top: 870, width: 350, textAlign: 'right', fontFamily: SERIF, fontStyle: 'italic', fontSize: 78, color: C.white, opacity: half}}>51<span style={{fontFamily: SANS, fontStyle: 'normal', fontWeight: 700, fontSize: 60}}>¢</span> per $1</div>
      <Source at={10} y={1150} text="Fiscal 2026, year to 30 Sep 2026: Visa 8-K, 27 Oct 2026 · 23.5 ÷ 45.9 = 51%" />
    </AbsoluteFill>
  );
};

// S10 — payoff: a toll road the money drives on; wordmark in the last second
const S10: React.FC<{tRoad: number; end: number}> = ({tRoad, end}) => {
  const f = useCurrentFrame();
  const road = prog(f, 0, 24);
  const gate = prog(f, tRoad - 8, 16);
  const out = prog(f, end - 34, 12);
  const VX = 505, VY = 560;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <path d={`M110 1110 L${VX - 18} ${VY}`} stroke={C.white} strokeWidth={5} fill="none" {...draw(road)} />
          <path d={`M900 1110 L${VX + 18} ${VY}`} stroke={C.white} strokeWidth={5} fill="none" {...draw(road)} />
          {/* moving centre dashes */}
          {Array.from({length: 10}, (_, i) => {
            const t = ((i / 10 + f * 0.012) % 1);
            const z = t * t;
            const y = VY + (1110 - VY) * z, y2 = VY + (1110 - VY) * Math.min(1, (t + 0.04) ** 2);
            return <line key={i} x1={VX} y1={y} x2={VX} y2={y2} stroke={C.line} strokeWidth={2 + 8 * z} opacity={road} />;
          })}
          {/* coins travelling away down the road */}
          {Array.from({length: 7}, (_, i) => {
            const t = 1 - ((i / 7 + f * 0.008) % 1);
            const z = t * t;
            const x = VX + (i % 2 ? 1 : -1) * 150 * z;
            const y = VY + (1110 - VY) * z;
            return <g key={i} opacity={road * cl(z * 4)}>
              <ellipse cx={x} cy={y - 28 * z} rx={30 * z + 3} ry={30 * z + 3} fill="rgba(244,241,234,0.08)" stroke={C.white} strokeWidth={2 + 2 * z} />
              <text x={x} y={y - 28 * z + 11 * z} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32 * z + 4} fill={C.white}>$</text>
            </g>;
          })}
          {/* toll gate */}
          <g opacity={gate} fill="none" stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 12px rgba(243,223,169,0.55))'}}>
            <path d="M280 900 L280 700 L730 700 L730 900" {...draw(gate)} />
            <rect x={282} y={702} width={446} height={50} fill={C.navy} stroke="none" />
            <line x1={280} y1={752} x2={730} y2={752} strokeWidth={3} />
          </g>
          <text x={505} y={737} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={8} fill={C.goldHi} opacity={gate}>TOLL · EVERY TAP</text>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 360, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.white, opacity: prog(f, 4, 14)}}>not the vault —</div>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 430, textAlign: 'center', fontFamily: SERIF, fontSize: 96, color: C.goldHi, opacity: gate, textShadow: '0 0 30px rgba(212,175,106,0.5)'}}>the road</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <FeeCoin cx={505} cy={720} r={110} pop={[0, 0, 16]} hi={2} sw={3} />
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

export const VisaSwipeFee: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tFee={WT('L1', '$2')} tSliver={WT('L1', 'sliver')} />,
    <S2 tInter={r(1, WT('L2', 'interchange'))} tBank={r(1, WT('L2', 'bank'))} />,
    <S3 tBut={r(2, WT('L3', 'But'))} tBank={r(2, WT('L3', "isn't"))} tCards={r(2, WT('L3', 'cards'))} tLend={r(2, WT('L3', 'lend'))} />,
    <S4 tProc={r(3, WT('L4', 'processor'))} tMark={r(3, WT('L4', 'markup'))} />,
    <S5 tFrac={r(4, WT('L5', 'fraction'))} />,
    <S6 tNum={r(5, WT('L6', '$45.9'))} />,
    <S7 tNum={r(6, WT('L7', '74'))} />,
    <S8 tCents={r(7, WT('L8', 'cents'))} at={[r(7, WT('L8', 'processing')), r(7, WT('L8', 'cross')), r(7, WT('L8', 'extra'))]} />,
    <S9 tHalf={r(8, WT('L9', 'half'))} />,
    <S10 tRoad={r(9, WT('L10', 'road'))} end={durationInFrames - cut[9]} />,
  ];
  const glowY = [800, 760, 700, 760, 760, 760, 700, 800, 760, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.11 - 0.03 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.12}px) scale(${i === 0 ? 1 : 1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/visa-swipe-fee/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {cut.slice(1, 10).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'sliver')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', "isn't")} file="stamp.wav" vol={0.2} />
      <SFX at={WT('L5', 'fraction')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', '$45.9')} file="shimmer.wav" vol={0.2} />
      <SFX at={WT('L7', '74')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L9', 'half')} file="stamp.wav" vol={0.2} />
      <SFX at={WT('L10', 'road')} file="shimmer.wav" vol={0.18} />
    </AbsoluteFill>
  );
};
