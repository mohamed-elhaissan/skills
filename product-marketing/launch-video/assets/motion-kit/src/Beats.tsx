import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useKit} from './ctx';
import type {Beat, Card} from './spec';
import {INOUT, SANS, OUT, alpha, clamp01, mix, prog} from './theme';
import {CardView, Input} from './kit/Cards';
import {Cursor, Device, LogoMark, scatter} from './kit/Bits';
import {KLine, Swap, lineFrames, parse} from './kit/Words';

type P<T extends Beat['type']> = {beat: Extract<Beat, {type: T}>; len: number};

const Center: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 0, style}) => (
  <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap, ...style}}>{children}</AbsoluteFill>
);

/** how a card arrives: from a little low and small, blurred, with a strong ease-out (14 frames) */
const arrive = (frame: number, at: number, u: number) => {
  const p = prog(frame, at, 14);
  return {opacity: clamp01(p * 1.5), transform: `translateY(${mix(u * 3, 0, p)}px) scale(${mix(0.9, 1, p)})`, filter: p < 0.98 ? `blur(${mix(10, 0, p)}px)` : undefined};
};

// ---------------------------------------------------------------- text, swap, select
const TextBeat: React.FC<P<'text'>> = ({beat, len}) => {
  const smearAt = beat.keep ? lineFrames(beat.text) + 14 : undefined;
  return (
    <Center>
      <KLine text={beat.text} size={beat.size} enter={beat.enter} keep={beat.keep} smearAt={smearAt} zoom={beat.zoom ?? (beat.keep ? 1.25 : 1.1)} len={len} />
    </Center>
  );
};
const SwapBeat: React.FC<P<'swap'>> = ({beat, len}) => (
  <Center>
    <Swap text={beat.text} words={beat.words} len={len} size={beat.size} />
  </Center>
);
const SelectBeat: React.FC<P<'select'>> = ({beat, len}) => (
  <Center>
    <KLine text={beat.text} size={beat.size} len={len} selectAt={lineFrames(beat.text) + 8} zoom={1.08} />
  </Center>
);

// ---------------------------------------------------------------- cards (P04 "Ideas. Notes. Tasks.")
const CardsBeat: React.FC<P<'cards'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {W, H, u, vertical} = useKit();
  const n = beat.items.length;
  const gap = Math.max(8, Math.min(30, Math.floor((len - 24) / Math.max(1, n))));
  const slots = vertical
    ? [[-0.16, -0.27], [0.16, 0.27], [0.18, -0.17], [-0.18, 0.17]]
    : [[-0.25, -0.25], [0.23, -0.23], [-0.24, 0.26], [0.25, 0.25]];
  return (
    <AbsoluteFill>
      {beat.items.map((it, i) => {
        const at = 4 + i * gap;
        const [sx, sy] = slots[i % slots.length];
        const fl = Math.sin(frame / 38 + i * 1.7) * u * 0.5;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + sx * W, top: H / 2 + sy * H + fl, transform: 'translate(-50%,-50%)'}}>
            <div style={arrive(frame, at, u)}>{frame >= at - 1 && <div style={{transform: `scale(${vertical ? 1.2 : 1.4})`}}><CardView card={it.card} t={frame - at} /></div>}</div>
          </div>
        );
      })}
      <Center>
        <KLine text={beat.items.map((i) => i.word).join(' ')} gap={gap} len={len} zoom={1.06} />
      </Center>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- one UI moment with a click (P05)
const estH = (c: Card, u: number) =>
  ({note: 16, checklist: 5 + 3.4 * (c.kind === 'checklist' ? c.items.length : 0), toast: 5.6, progress: 11, button: 6, chat: 7, input: 6.5, stat: 14, notification: 6.6, image: 24}[c.kind] ?? 8) * u;

const UiBeat: React.FC<P<'ui'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, cu, W, H, fs, vertical} = useKit();
  const gapPx = u * 2.2;
  const textH = beat.text ? fs * 1.3 + gapPx : 0;
  // one UI moment is the hero of its beat: show it big (P05's toast and buttons fill a third of the width)
  const k = beat.cards.length === 1 ? (vertical ? 1.5 : 1.7) : beat.cards.length === 2 ? 1.25 : 1;
  const heights = beat.cards.map((c) => estH(c, cu) * k);
  const total = textH + heights.reduce((a, b) => a + b, 0) + gapPx * (beat.cards.length - 1);
  let y = -total / 2 + textH;
  const centres = heights.map((h) => {
    const c = y + h / 2;
    y += h + gapPx;
    return c;
  });
  const click = beat.click;
  const travel = 16;
  const clickAt = click !== undefined ? Math.min(len - 24, 10 + beat.cards.length * 6 + 6) : -1;
  const pressFrame = clickAt + travel;
  return (
    <AbsoluteFill>
      <Center gap={gapPx}>
        {beat.text && <KLine text={beat.text} len={len} zoom={1.04} />}
        {beat.cards.map((c, i) => (
          <div key={i} style={{height: heights[i], display: 'flex', alignItems: 'center'}}>
            <div style={arrive(frame, (beat.text ? lineFrames(beat.text) - 6 : 4) + i * 6, u)}>
              <div style={{transform: `scale(${k})`}}>
                <CardView card={c} t={frame - 4 - i * 6} pressed={i === click ? frame - pressFrame : 0} />
              </div>
            </div>
          </div>
        ))}
      </Center>
      {click !== undefined && <Cursor from={[W * 0.32, H * 0.42]} to={[u * 4, centres[click] ?? 0]} at={clickAt} travel={travel} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- typing (P02 domain pill)
const TypeBeat: React.FC<P<'type'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, W, H} = useKit();
  const capH = beat.caption ? lineFrames(beat.caption) : 0;
  const typeStart = Math.max(8, capH - 4);
  const typed = typeStart + beat.text.length * 2;
  const btnAt = typed + 6;
  return (
    <AbsoluteFill>
      <Center gap={u * 3}>
        {beat.caption && <KLine text={beat.caption} len={len} zoom={1.04} />}
        <div style={arrive(frame, 2, u)}>
          <Input text={beat.text} placeholder={beat.placeholder} icon={beat.icon} t={frame} start={typeStart} big />
        </div>
        {beat.press && frame >= btnAt && (
          <div style={arrive(frame, btnAt, u)}>
            <CardView card={{kind: 'button', text: beat.press}} t={frame - btnAt} pressed={frame - (btnAt + 22)} />
          </div>
        )}
      </Center>
      {beat.press && <Cursor from={[W * 0.3, H * 0.45]} to={[u * 3, u * 9 + (beat.caption ? u * 4 : 0)]} at={btnAt + 6} travel={16} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3D product screen (P04 dashboard sweep)
const ScreenBeat: React.FC<P<'screen'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, W, H, vertical, accent, pal} = useKit();
  const phone = beat.device === 'phone';
  const w = phone ? (vertical ? W * 0.5 : H * 0.42) : vertical ? W * 0.9 : W * 0.66;
  const tilt = vertical && !phone ? 0.45 : 1;
  const p = INOUT(clamp01(frame / len));
  const inP = prog(frame, 0, 22);
  const rx = mix(phone ? 10 : 24, phone ? 2 : 9, p) * tilt;
  const rz = mix(phone ? -6 : -7, phone ? -2 : -2, p) * tilt;
  const ry = mix(phone ? -18 : 12, phone ? -6 : 3, p) * tilt;
  const s = mix(0.94, 1.04, p) * mix(0.88, 1, inP);
  const callouts = beat.callouts ?? [];
  const textTop = beat.text ? (vertical ? H * 0.16 : H * 0.12) : 0;
  return (
    <AbsoluteFill>
      {beat.text && (
        <div style={{position: 'absolute', top: textTop - u * 3, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <KLine text={beat.text} len={len} zoom={1.03} size="m" />
        </div>
      )}
      <Center style={{perspective: u * 160, paddingTop: beat.text ? textTop * 0.9 : 0}}>
        <div style={{position: 'relative', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s}) translateY(${mix(u * 6, 0, inP)}px)`, opacity: clamp01(inP * 1.4), transformStyle: 'preserve-3d'}}>
          <div style={{position: 'absolute', inset: -u * 2, borderRadius: u * 4, background: `linear-gradient(120deg, ${alpha(hex(accent), 0.55)}, ${alpha(hex(pal.glow[0]), 0.6)}, ${alpha(hex(accent), 0.2)})`, filter: `blur(${u * 4}px)`, opacity: 0.85}} />
          <div style={{position: 'relative'}}>
            <Device src={beat.src} device={beat.device} mock={beat.mock} w={w} />
          </div>
        </div>
      </Center>
      {callouts.map((c, i) => {
        const at = 18 + i * Math.max(10, Math.floor((len - 40) / Math.max(1, callouts.length)));
        const left = i % 2 === 0;
        const x = vertical ? (left ? W * 0.08 : W * 0.5) : left ? W * 0.1 : W * 0.66;
        const yy = vertical ? H * (0.66 + 0.07 * i) : H * (0.28 + 0.2 * i);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: yy, ...arrive(frame, at, u)}}>
            <div style={{display: 'flex', alignItems: 'center', gap: u, fontFamily: SANS, fontWeight: 600, fontSize: u * 2.9, background: '#fff', color: '#111', padding: `${u * 0.9}px ${u * 1.6}px`, borderRadius: u * 4, boxShadow: `0 ${u}px ${u * 3}px rgba(20,30,60,0.14)`}}>
              <span style={{width: u * 1.1, height: u * 1.1, borderRadius: '50%', background: accent, boxShadow: `0 0 0 ${u * 0.5}px ${alpha(hex(accent), 0.2)}`}} />
              {c}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const hex = (c: string) => (c.startsWith('#') ? c : '#3D8BFF');

// ---------------------------------------------------------------- list ticker (P02 Ads / Socials / Emails / SEO)
const ListBeat: React.FC<P<'list'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, fs, pal, accent, vertical, W, H, brand} = useKit();
  const n = beat.items.length;
  const per = Math.max(18, Math.floor((len - 8) / n));
  const idx = Math.min(n - 1, Math.max(0, Math.floor((frame - 6) / per)));
  const local = frame - 6 - idx * per;
  const sw = prog(local, 0, 10);
  const it = beat.items[idx];
  const card: Card | null = it.card ?? null;
  const labels = (
    <div style={{display: 'flex', flexDirection: 'column', gap: fs * 0.18, fontFamily: SANS, fontWeight: 600, fontSize: fs * (vertical ? 1.15 : 1.25), letterSpacing: '-0.02em'}}>
      {beat.items.map((x, i) => {
        const on = i === idx;
        const a = prog(frame, 2 + i * 3, 12);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: fs * 0.3, color: on ? pal.ink : alpha(pal.dark ? '#FFFFFF' : '#111111', 0.28), opacity: a, transform: `translateX(${mix(-u * 3, 0, a) + (on ? u * mix(0, 1.2, sw) : 0)}px)`}}>
            <span style={{width: fs * 0.22, height: fs * 0.22, borderRadius: '50%', background: accent, opacity: on ? 1 : 0, transform: `scale(${on ? mix(0.3, 1, sw) : 0})`}} />
            {x.label}
          </div>
        );
      })}
    </div>
  );
  const right = (
    <div style={{opacity: sw, transform: `translateY(${mix(u * 2, 0, sw)}px) scale(${mix(0.96, 1, sw)})`, filter: sw < 0.98 ? `blur(${mix(8, 0, sw)}px)` : undefined}}>
      {card ? <div style={{transform: `scale(${vertical ? 1.25 : 1.35})`}}><CardView card={card} t={local} /></div> : it.src ? <div style={{borderRadius: u * 1.4, boxShadow: `0 ${u * 2}px ${u * 5}px rgba(30,20,10,0.16)`}}><Device src={it.src} device="browser" w={vertical ? W * 0.86 : W * 0.5} /></div> : <Device device="none" mock={{title: it.label, rows: undefined}} w={vertical ? W * 0.7 : W * 0.36} />}
    </div>
  );
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: vertical ? H * 0.05 : W * 0.07}}>
      {labels}
      {right}
      {brand && null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- orbit (P04 "All connected")
const OrbitBeat: React.FC<P<'orbit'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, cu, W, H, vertical, accent, pal} = useKit();
  const R = Math.min(W, H) * (vertical ? 0.44 : beat.text ? 0.33 : 0.4);
  const rings = [0.42, 0.68, 0.95].map((k) => R * k);
  const inP = prog(frame, 0, 20);
  const shrink = mix(1, 0.9, INOUT(clamp01((frame - len * 0.55) / (len * 0.45))));
  const cy = beat.text ? -u * 7 : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: W / 2, top: H / 2 + cy, transform: `scale(${shrink})`}}>
        {rings.map((r, i) => (
          <div key={i} style={{position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${u * 0.25}px solid ${alpha(hex(accent), 0.22 + i * 0.08)}`, boxShadow: `0 0 ${u * 2}px ${alpha(hex(accent), 0.18)}`, opacity: prog(frame, i * 4, 16), transform: `scale(${mix(0.7, 1, prog(frame, i * 4, 20))})`}} />
        ))}
        {beat.items.map((label, i) => {
          const ring = i % rings.length;
          const r = rings[ring];
          const dir = ring % 2 === 0 ? 1 : -1;
          const ang = (i / beat.items.length) * Math.PI * 2 + dir * frame * 0.012 + ring;
          const a = prog(frame, 8 + i * 3, 14);
          return (
            <div key={i} style={{position: 'absolute', left: Math.cos(ang) * r, top: Math.sin(ang) * r * (vertical ? 1 : 0.92), transform: `translate(-50%,-50%) scale(${mix(0.6, 1, a)})`, opacity: a}}>
              <div style={{display: 'flex', alignItems: 'center', gap: u * 0.8, background: pal.card, color: pal.ink, fontFamily: SANS, fontWeight: 600, fontSize: cu * 1.9, padding: `${cu * 0.7}px ${cu * 1.3}px`, borderRadius: cu * 4, boxShadow: `0 ${u * 0.8}px ${u * 2.5}px rgba(20,30,60,0.12), 0 0 0 1px ${pal.line}`, whiteSpace: 'nowrap'}}>
                <span style={{width: u * 1.9, height: u * 1.9, borderRadius: u * 0.55, background: `linear-gradient(135deg, ${accent}, ${alpha(hex(accent), 0.5)})`, color: '#fff', display: 'grid', placeItems: 'center', fontSize: u * 1.2, fontWeight: 800}}>{label.slice(0, 1)}</span>
                {label}
              </div>
            </div>
          );
        })}
        <div style={{position: 'absolute', transform: `translate(-50%,-50%) scale(${mix(0.6, 1, inP)})`, opacity: inP}}>
          <div style={{position: 'absolute', inset: -u * 5, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(hex(accent), 0.35)}, transparent 70%)`}} />
          <div style={{position: 'relative'}}>
            <LogoMark size={u * 11} />
          </div>
        </div>
      </div>
      {beat.text && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: vertical ? H * 0.12 : H * 0.08, display: 'flex', justifyContent: 'center'}}>
          <KLine text={beat.text} at={Math.round(len * 0.35)} len={len} zoom={1.03} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- counter (P02 "45 708$")
const CounterBeat: React.FC<P<'counter'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, fs, pal, accent, W, H} = useKit();
  const p = OUT(clamp01((frame - 4) / Math.min(48, len * 0.6)));
  const v = beat.value * p;
  const txt = `${beat.prefix ?? ''}${v.toLocaleString('en-US', {minimumFractionDigits: beat.decimals ?? 0, maximumFractionDigits: beat.decimals ?? 0})}${beat.suffix ?? ''}`;
  const bars = 12;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: W * 0.08, right: W * 0.08, bottom: 0, height: H * 0.42, display: 'flex', alignItems: 'flex-end', gap: u * 1.2}}>
        {Array.from({length: bars}, (_, i) => {
          const h = (0.18 + 0.82 * Math.pow(i / (bars - 1), 1.6)) * prog(frame, 4 + i * 2, 22);
          return <div key={i} style={{flex: 1, height: `${h * 100}%`, borderRadius: `${u}px ${u}px 0 0`, background: `linear-gradient(180deg, ${alpha(hex(accent), 0.75)}, ${alpha(hex(accent), 0.08)})`}} />;
        })}
      </div>
      <Center gap={u * 1.5} style={{paddingBottom: H * 0.12}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: fs * 2.8, letterSpacing: '-0.04em', color: pal.ink, fontVariantNumeric: 'tabular-nums', opacity: prog(frame, 0, 8), transform: `scale(${mix(1.12, 1, prog(frame, 0, 18))})`}}>{txt}</div>
        {beat.label && <KLine text={beat.label} at={18} len={len} zoom={1} style={{fontSize: fs * 0.8, color: pal.sub, fontWeight: 500}} />}
      </Center>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- chaos (P01 notification swarm, P05 file chaos)
const ChaosBeat: React.FC<P<'chaos'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, W, H, vertical} = useKit();
  const n = Math.max(beat.items.length, 12);
  const pts = scatter(n, 'chaos', W, H, 0.12);
  const textAt = beat.text ? Math.round(len * 0.35) : 0;
  return (
    <AbsoluteFill>
      {pts.map((pt, i) => {
        const label = beat.items[i % beat.items.length];
        const at = i * 3;
        const a = prog(frame, at, 16);
        const fromX = pt.x * 2.2;
        const fromY = pt.y * 2.2;
        const drift = mix(1, 1.12, INOUT(clamp01(frame / len)));
        const depth = mix(0.7, 1.12, pt.z);
        const blur = (1 - pt.z) * 5 + (1 - a) * 10;
        const [name, ...rest] = label.split(':');
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + mix(fromX, pt.x, a) * drift, top: H / 2 + mix(fromY, pt.y, a) * drift, transform: `translate(-50%,-50%) rotate(${pt.r * (1 - a) * 2}deg) scale(${depth * (vertical ? 1.25 : 1)})`, opacity: clamp01(a * 1.4) * mix(0.55, 1, pt.z), filter: blur > 0.4 ? `blur(${blur}px)` : undefined, zIndex: Math.round(pt.z * 10)}}>
            <CardView card={{kind: 'notification', name: rest.length ? name.trim() : 'New message', text: rest.length ? rest.join(':').trim() : label, time: `${(i % 9) + 1}m`}} t={frame - at} />
          </div>
        );
      })}
      {beat.text && (
        <Center style={{zIndex: 20}}>
          <div style={{position: 'absolute', width: W * 0.7, height: H * 0.4, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.92), transparent 70%)', opacity: prog(frame, textAt - 4, 12)}} />
          <KLine text={beat.text} at={textAt} size="l" enter="big" len={len} zoom={1.08} />
        </Center>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the AI orb (P01 dark half)
const OrbBeat: React.FC<P<'orb'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, W, accent} = useKit();
  const grow = prog(frame, 0, 24);
  const pulse = 1 + 0.04 * Math.sin(frame / 7);
  const r = u * 9 * mix(0.15, 1, grow) * pulse;
  const wave = beat.wave !== false;
  const wP = prog(frame, 14, 30, INOUT);
  const pts = Array.from({length: 90}, (_, i) => {
    const x = (i / 89) * W * 0.6;
    const env = Math.sin((i / 89) * Math.PI);
    const y = Math.sin(i * 0.55 + frame * 0.35) * Math.sin(i * 0.13 + frame * 0.08) * u * 3.2 * env;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return (
    <Center gap={u * 4}>
      <div style={{position: 'relative', width: u * 26, height: u * 26, display: 'grid', placeItems: 'center'}}>
        <div style={{position: 'absolute', width: r * 3.2, height: r * 3.2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(hex(accent), 0.35)}, transparent 65%)`}} />
        <div style={{position: 'absolute', width: r * 2.5, height: r * 2.5, borderRadius: '50%', border: `${u * 0.2}px solid ${alpha(hex(accent), 0.35)}`, opacity: grow}} />
        <div style={{width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 38% 32%, #FFFFFF 0%, #BFE3FF 14%, ${accent} 48%, ${alpha(hex(accent), 0.2)} 100%)`, boxShadow: `0 0 ${u * 6}px ${alpha(hex(accent), 0.8)}, 0 0 ${u * 16}px ${alpha(hex(accent), 0.45)}`}} />
      </div>
      {wave && (
        <svg width={W * 0.6} height={u * 8} viewBox={`0 ${-u * 4} ${W * 0.6} ${u * 8}`} style={{opacity: 0.85}}>
          <path d={pts} fill="none" stroke={alpha(hex(accent), 0.9)} strokeWidth={u * 0.25} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - wP} />
        </svg>
      )}
      {beat.text && <KLine text={beat.text} at={20} len={len} zoom={1.05} />}
    </Center>
  );
};

// ---------------------------------------------------------------- reveal ("Meet [logo]")
const RevealBeat: React.FC<P<'reveal'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, fs, pal, brand, accent, vertical} = useKit();
  const lead = beat.lead ?? 'Meet';
  const leadDone = lineFrames(lead);
  const g = prog(frame, leadDone, 14);
  const glow = Math.sin(clamp01((frame - leadDone) / 30) * Math.PI);
  const z = mix(1, 1.08, INOUT(clamp01(frame / len)));
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: vertical ? fs * 0.3 : 0, transform: `scale(${z})`}}>
        <KLine text={lead} len={len} zoom={1} size="l" />
        <span style={{display: 'inline-flex', alignItems: 'center', gap: fs * 0.3, fontSize: `${g * 100 + 0.01}%`, marginLeft: vertical ? 0 : fs * 0.3 * g, opacity: g, filter: g < 0.98 ? `blur(${mix(12, 0, g)}px)` : undefined}}>
          <LogoMark size={fs * 1.45 * g + 1} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: fs * 1.55 * g + 0.1, letterSpacing: '-0.03em', color: pal.ink, textShadow: `0 0 ${u * 3 * glow}px ${alpha(hex(accent), 0.7 * glow)}`}}>{brand.name}</span>
        </span>
      </div>
    </Center>
  );
};

// ---------------------------------------------------------------- end card (P04 logo + typed tagline, P02 URL)
const EndBeat: React.FC<P<'end'>> = ({beat, len}) => {
  const frame = useCurrentFrame();
  const {u, fs, fps, pal, brand, accent} = useKit();
  const a = prog(frame, 0, 16);
  const glow = Math.sin(clamp01(frame / 36) * Math.PI);
  const tagAt = 16;
  const gap = beat.gap ?? 5;
  // the URL lands after the tagline, or at urlAt seconds when a voice-over says it later
  const urlAt = beat.urlAt != null ? Math.round(beat.urlAt * fps) : beat.tagline ? tagAt + parse(beat.tagline).length * gap + 12 : 18;
  const u2 = prog(frame, urlAt, 14);
  const url = beat.url ?? brand.url;
  return (
    <Center gap={u * 2.4}>
      <div style={{display: 'flex', alignItems: 'center', gap: fs * 0.35, opacity: a, transform: `scale(${mix(1.25, 1, a)})`, filter: a < 0.98 ? `blur(${mix(14, 0, a)}px)` : undefined}}>
        <LogoMark size={fs * 1.6} />
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: fs * 1.6, letterSpacing: '-0.035em', color: pal.ink, textShadow: `0 0 ${u * 4 * glow}px ${alpha(hex(accent), 0.6 * glow)}`}}>{brand.name}</span>
      </div>
      {beat.tagline && <KLine text={beat.tagline} at={tagAt} gap={gap} len={len} zoom={1} style={{fontSize: fs * 0.72, color: pal.sub, fontWeight: 500}} />}
      {url && (
        <div style={{opacity: u2, transform: `translateY(${mix(u * 2, 0, u2)}px)`, fontFamily: SANS, fontWeight: 600, fontSize: fs * 0.6, color: accent, background: alpha(hex(accent), 0.1), padding: `${u * 0.9}px ${u * 2.4}px`, borderRadius: u * 5}}>{url}</div>
      )}
    </Center>
  );
};

export const BeatView: React.FC<{beat: Beat; len: number}> = ({beat, len}) => {
  switch (beat.type) {
    case 'text': return <TextBeat beat={beat} len={len} />;
    case 'swap': return <SwapBeat beat={beat} len={len} />;
    case 'select': return <SelectBeat beat={beat} len={len} />;
    case 'cards': return <CardsBeat beat={beat} len={len} />;
    case 'ui': return <UiBeat beat={beat} len={len} />;
    case 'type': return <TypeBeat beat={beat} len={len} />;
    case 'screen': return <ScreenBeat beat={beat} len={len} />;
    case 'list': return <ListBeat beat={beat} len={len} />;
    case 'orbit': return <OrbitBeat beat={beat} len={len} />;
    case 'counter': return <CounterBeat beat={beat} len={len} />;
    case 'chaos': return <ChaosBeat beat={beat} len={len} />;
    case 'orb': return <OrbBeat beat={beat} len={len} />;
    case 'reveal': return <RevealBeat beat={beat} len={len} />;
    case 'end': return <EndBeat beat={beat} len={len} />;
  }
};

export {Img, staticFile};
