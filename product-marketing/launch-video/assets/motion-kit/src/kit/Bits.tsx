import React from 'react';
import {Img, random, staticFile, useCurrentFrame} from 'remotion';
import {useKit} from '../ctx';
import type {Mock} from '../spec';
import {INOUT, SANS, OUT, alpha, clamp01, mix, prog} from '../theme';

/** A pointer that glides in on a curve, presses (squash) and leaves a ripple. Positions are in px
 *  relative to the frame centre. Returns nothing before `at`. */
export const Cursor: React.FC<{from: [number, number]; to: [number, number]; at: number; travel?: number; hand?: boolean}> = ({from, to, at, travel = 16, hand = true}) => {
  const frame = useCurrentFrame();
  const {u, W, H, accent} = useKit();
  if (frame < at) return null;
  const p = INOUT(clamp01((frame - at) / travel));
  // a gentle arc: the control point sits above the straight line
  const cx = (from[0] + to[0]) / 2;
  const cy = Math.min(from[1], to[1]) - u * 8;
  const x = (1 - p) ** 2 * from[0] + 2 * (1 - p) * p * cx + p ** 2 * to[0];
  const y = (1 - p) ** 2 * from[1] + 2 * (1 - p) * p * cy + p ** 2 * to[1];
  const since = frame - (at + travel);
  const squash = since >= 0 && since < 8 ? 1 - 0.18 * Math.sin((since / 8) * Math.PI) : 1;
  const rip = since >= 0 ? clamp01(since / 14) : 0;
  const size = u * 4.2;
  return (
    <>
      {rip > 0 && rip < 1 && (
        <div style={{position: 'absolute', left: W / 2 + to[0] - u * 4, top: H / 2 + to[1] - u * 4, width: u * 8, height: u * 8, borderRadius: '50%', border: `${u * 0.35}px solid ${accent}`, opacity: 0.55 * (1 - rip), transform: `scale(${mix(0.3, 1.5, OUT(rip))})`}} />
      )}
      <div style={{position: 'absolute', left: W / 2 + x - size * 0.3, top: H / 2 + y - size * 0.1, width: size, height: size, transform: `scale(${squash})`, transformOrigin: '30% 10%', filter: `drop-shadow(0 ${u * 0.4}px ${u * 0.6}px rgba(0,0,0,0.25))`}}>
        {hand ? <HandIcon /> : <ArrowIcon />}
      </div>
    </>
  );
};

const HandIcon = () => (
  <svg viewBox="0 0 32 32" width="100%" height="100%">
    <path d="M11 4.5c1.3 0 2.3 1 2.3 2.3v8.1l1-.2V3.9c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3v10.6l.9.1V5.4c0-1.3 1-2.3 2.3-2.3S24.4 4 24.4 5.4v10.3l.8.3V8.9c0-1.2 1-2.2 2.2-2.2s2.2 1 2.2 2.2v11.4c0 5.6-4.3 10.1-9.7 10.1h-1.3c-3 0-5.8-1.5-7.5-4l-6.3-9.4c-.7-1.1-.4-2.5.7-3.2 1-.6 2.3-.4 3 .5l2.2 2.8V6.8c0-1.3 1-2.3 2.3-2.3z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);
const ArrowIcon = () => (
  <svg viewBox="0 0 32 32" width="100%" height="100%">
    <path d="M6 3l19 17.5-8.6.8 5 9.2-3.6 1.9-5-9.3L6 29z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

/** The brand mark: the user's logo file, or a monogram tile in the accent colour */
export const LogoMark: React.FC<{size: number}> = ({size}) => {
  const {brand, accent} = useKit();
  if (brand.logo) return <Img src={staticFile(brand.logo)} style={{height: size, width: 'auto', display: 'block'}} />;
  return (
    <div style={{width: size, height: size, borderRadius: size * 0.26, background: `linear-gradient(145deg, ${accent}, ${shade(accent)})`, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size * 0.56, letterSpacing: '-0.04em', boxShadow: `0 ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.12)`}}>
      {brand.name.slice(0, 1).toUpperCase()}
    </div>
  );
};
const shade = (c: string) => {
  const h = c.replace('#', '');
  if (h.length !== 6) return c;
  const n = parseInt(h, 16);
  const f = (v: number) => Math.round(v * 0.72);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** A product screen: the user's screenshot in a browser or phone frame, or a drawn mock when there is none */
export const Device: React.FC<{src?: string; device?: 'browser' | 'phone' | 'none'; mock?: Mock; w: number}> = ({src, device = 'browser', mock, w}) => {
  const {u, pal, brand} = useKit();
  if (device === 'phone') {
    const h = w * 2.05;
    return (
      <div style={{width: w, height: h, borderRadius: w * 0.16, background: '#0B0B0F', padding: w * 0.035, boxShadow: `0 ${u * 3}px ${u * 7}px rgba(10,20,50,0.25)`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.13, overflow: 'hidden', background: '#fff'}}>
          {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} /> : <MockScreen mock={mock} name={brand.name} narrow />}
          <div style={{position: 'absolute', top: w * 0.03, left: '50%', width: w * 0.3, height: w * 0.08, marginLeft: -w * 0.15, borderRadius: w, background: '#0B0B0F'}} />
        </div>
      </div>
    );
  }
  const h = w * 0.62;
  const bar = device === 'browser' ? u * 3 : 0;
  return (
    <div style={{width: w, height: h + bar, borderRadius: u * 1.4, overflow: 'hidden', background: pal.dark ? '#0F1020' : '#fff', boxShadow: `0 0 0 1px ${pal.line}`}}>
      {device === 'browser' && (
        <div style={{height: bar, display: 'flex', alignItems: 'center', gap: u * 0.6, padding: `0 ${u * 1.2}px`, background: pal.dark ? '#171830' : '#F4F5F8', borderBottom: `1px solid ${pal.line}`}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <span key={c} style={{width: u * 0.9, height: u * 0.9, borderRadius: '50%', background: c}} />
          ))}
          <span style={{marginLeft: u * 2, flex: 1, maxWidth: w * 0.4, height: u * 1.6, borderRadius: u, background: pal.dark ? '#22243F' : '#E7E9EE', fontFamily: SANS, fontSize: u * 1.05, color: pal.sub, display: 'flex', alignItems: 'center', paddingLeft: u}}>
            {brand.url ?? ''}
          </span>
        </div>
      )}
      <div style={{width: '100%', height: h}}>{src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} /> : <MockScreen mock={mock} name={brand.name} />}</div>
    </div>
  );
};

/** A clean drawn app screen (sidebar, title, rows, a small chart), in the brand accent */
export const MockScreen: React.FC<{mock?: Mock; name: string; narrow?: boolean}> = ({mock, name, narrow}) => {
  const {u, accent} = useKit();
  const frame = useCurrentFrame();
  const nav = mock?.nav ?? ['Home', 'Inbox', 'Projects', 'Reports', 'Settings'];
  const rows = mock?.rows ?? ['Q3 launch plan', 'Customer interviews', 'Pricing page refresh', 'Onboarding emails'];
  const f = u * (narrow ? 2.1 : 1.7);
  return (
    <div style={{display: 'flex', width: '100%', height: '100%', fontFamily: SANS, color: '#14161B', background: '#fff'}}>
      {!narrow && (
        <div style={{width: '22%', background: '#F7F8FA', borderRight: '1px solid #ECEEF2', padding: f * 1.2}}>
          <div style={{display: 'flex', alignItems: 'center', gap: f * 0.6, fontWeight: 700, fontSize: f * 1.15, marginBottom: f * 1.4}}>
            <span style={{width: f * 1.3, height: f * 1.3, borderRadius: f * 0.35, background: accent}} />
            {name}
          </div>
          {nav.map((n, i) => (
            <div key={n} style={{fontSize: f, padding: `${f * 0.45}px ${f * 0.6}px`, borderRadius: f * 0.4, marginBottom: f * 0.2, background: i === 0 ? alpha(hex(accent), 0.12) : undefined, color: i === 0 ? accent : '#555B66', fontWeight: i === 0 ? 600 : 500}}>
              {n}
            </div>
          ))}
        </div>
      )}
      <div style={{flex: 1, padding: f * (narrow ? 2.4 : 1.6), paddingTop: f * (narrow ? 4 : 1.6)}}>
        <div style={{fontWeight: 700, fontSize: f * 1.6, marginBottom: f}}>{mock?.title ?? 'Today'}</div>
        {rows.map((r, i) => {
          const p = prog(frame, 8 + i * 4, 12);
          return (
            <div key={r} style={{display: 'flex', alignItems: 'center', gap: f * 0.7, padding: `${f * 0.6}px 0`, borderBottom: '1px solid #F0F1F4', fontSize: f, opacity: mix(0.3, 1, p)}}>
              <span style={{width: f * 0.9, height: f * 0.9, borderRadius: '50%', border: `2px solid ${i === 0 ? accent : '#C9CED6'}`}} />
              <span style={{flex: 1}}>{r}</span>
              {!narrow && <span style={{fontSize: f * 0.8, color: '#8A919C', background: '#F3F4F6', padding: `${f * 0.15}px ${f * 0.5}px`, borderRadius: f}}>{['Today', 'Tue', 'Fri', 'Next wk'][i % 4]}</span>}
            </div>
          );
        })}
        {(mock?.chart ?? true) && (
          <div style={{display: 'flex', alignItems: 'flex-end', gap: f * 0.5, height: f * 5, marginTop: f * 1.4}}>
            {[0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.95].map((v, i) => (
              <div key={i} style={{flex: 1, height: `${v * 100 * prog(frame, 12 + i * 3, 16)}%`, borderRadius: f * 0.3, background: i === 6 ? accent : alpha(hex(accent), 0.25)}} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
const hex = (c: string) => (c.startsWith('#') ? c : '#3D8BFF');

/** deterministic scatter positions (same every render) */
export const scatter = (n: number, seed: string, W: number, H: number, margin = 0.1) =>
  Array.from({length: n}, (_, i) => ({
    x: (random(`${seed}x${i}`) - 0.5) * W * (1 - margin * 2),
    y: (random(`${seed}y${i}`) - 0.5) * H * (1 - margin * 2),
    z: random(`${seed}z${i}`),
    r: (random(`${seed}r${i}`) - 0.5) * 10,
  }));

export {OUT, INOUT};
