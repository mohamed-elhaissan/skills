import React from 'react';
import {Img, staticFile} from 'remotion';
import {useKit} from '../ctx';
import type {Card} from '../spec';
import {SANS, OUT, alpha, clamp01, mix, prog} from '../theme';

/** The card shell: white, soft wide shadow, hairline border (P04/P05). Glass on the dark canvas (P01). */
export const Shell: React.FC<{children: React.ReactNode; style?: React.CSSProperties; pad?: number; glow?: boolean}> = ({children, style, pad = 1.6, glow}) => {
  const {cu: u, pal, accent} = useKit();
  return (
    <div
      style={{
        background: pal.card,
        borderRadius: u * 1.6,
        padding: u * pad,
        boxShadow: pal.dark
          ? `inset 0 0 0 1px ${pal.line}`
          : `0 ${u * 1.8}px ${u * 4.5}px rgba(20,30,60,0.10), 0 ${u * 0.3}px ${u * 0.8}px rgba(20,30,60,0.06), 0 0 0 1px ${pal.line}${glow ? `, 0 0 ${u * 5}px ${alpha(hex(accent), 0.28)}` : ''}`,
        backdropFilter: pal.dark ? `blur(${u}px)` : undefined,
        fontFamily: SANS,
        color: pal.ink,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const hex = (c: string) => (c.startsWith('#') ? c : '#3D8BFF');

/** One UI piece. `t` = frames since the card arrived, for its own inner motion (progress fill, ticks, typing). */
export const CardView: React.FC<{card: Card; t: number; pressed?: number}> = ({card, t, pressed = 0}) => {
  const {cu: u, pal, accent} = useKit();
  const small = u * 1.75;
  const tiny = u * 1.35;
  const press = pressScale(pressed);
  switch (card.kind) {
    case 'note':
      return (
        <Shell style={{width: u * 30}}>
          {card.title && <div style={{fontWeight: 700, fontSize: small, marginBottom: u * 0.9}}>{card.title}</div>}
          {(card.lines ?? ['', '', '']).map((l, i) => (
            <div key={i} style={{fontSize: tiny, color: pal.sub, lineHeight: 1.5}}>{l || <Bar w={70 - i * 12} />}</div>
          ))}
          {card.button && (
            <div style={{marginTop: u * 1.2, display: 'inline-flex', alignItems: 'center', gap: u * 0.6, background: alpha(hex(accent), 0.16), color: accent, borderRadius: u * 0.9, padding: `${u * 0.6}px ${u * 1.1}px`, fontSize: tiny, fontWeight: 600, transform: `scale(${press})`}}>
              <Pencil size={tiny} /> {card.button}
            </div>
          )}
        </Shell>
      );
    case 'checklist': {
      const done = card.done ?? card.items.length;
      return (
        <Shell style={{width: u * 28}}>
          {card.title && <div style={{fontWeight: 700, fontSize: small, marginBottom: u * 0.8}}>{card.title}</div>}
          {card.items.map((it, i) => {
            const tick = i < done ? prog(t, 10 + i * 6, 8) : 0;
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: u * 0.9, padding: `${u * 0.45}px 0`, fontSize: tiny, color: card.strike && tick > 0.5 ? pal.sub : pal.ink, textDecoration: card.strike && tick > 0.9 ? 'line-through' : undefined}}>
                <span style={{width: u * 1.7, height: u * 1.7, borderRadius: '50%', border: `${u * 0.18}px solid ${tick > 0 ? accent : pal.line}`, background: tick > 0 ? accent : 'transparent', display: 'grid', placeItems: 'center', transform: `scale(${mix(1, 1.15, Math.sin(tick * Math.PI))})`}}>
                  {tick > 0.3 && <Check size={u * 1.1} />}
                </span>
                {it}
              </div>
            );
          })}
        </Shell>
      );
    }
    case 'toast': {
      const c = card.tone === 'success' ? '#22A06B' : card.tone === 'info' ? accent : '#E5484D';
      return (
        <Shell pad={1.2} style={{display: 'flex', alignItems: 'center', gap: u * 1.1, padding: `${u * 1.1}px ${u * 1.8}px`}}>
          <span style={{width: u * 2.4, height: u * 2.4, borderRadius: '50%', background: alpha(hex(c), 0.14), display: 'grid', placeItems: 'center', color: c, fontWeight: 800, fontSize: tiny}}>
            {card.tone === 'success' ? <Check size={u * 1.3} color={c} /> : '!'}
          </span>
          <span style={{fontSize: small, fontWeight: 500}}>{card.text}</span>
        </Shell>
      );
    }
    case 'progress': {
      const to = card.to ?? 1;
      const p = mix(0, to, OUT(clamp01((t - 6) / 40)));
      return (
        <Shell style={{width: u * 34}}>
          <div style={{display: 'flex', alignItems: 'center', gap: u * 1.1}}>
            <span style={{width: u * 3.4, height: u * 4, borderRadius: u * 0.6, background: pal.dark ? 'rgba(255,255,255,0.1)' : '#F1F3F6', display: 'grid', placeItems: 'center'}}>
              <Doc size={u * 2} color={pal.sub} />
            </span>
            <div style={{flex: 1}}>
              <div style={{fontSize: small, fontWeight: 600}}>{card.name}</div>
              <div style={{fontSize: tiny, color: pal.sub}}>{card.meta ?? `${Math.round(p * 100)} %`}</div>
            </div>
          </div>
          <div style={{marginTop: u * 1.3, height: u * 0.7, borderRadius: u, background: pal.dark ? 'rgba(255,255,255,0.1)' : '#E9EDF2', overflow: 'hidden'}}>
            <div style={{width: `${p * 100}%`, height: '100%', borderRadius: u, background: accent}} />
          </div>
        </Shell>
      );
    }
    case 'button':
      return (
        <div style={{fontFamily: SANS, background: accent, color: '#fff', fontWeight: 600, fontSize: u * 2.4, padding: `${u * 1.3}px ${u * 3.2}px`, borderRadius: u * 5, boxShadow: `0 ${u * 1.4}px ${u * 3.5}px ${alpha(hex(accent), 0.35)}`, transform: `scale(${press})`, whiteSpace: 'nowrap'}}>
          {card.text}
        </div>
      );
    case 'chat':
      return (
        <div style={{fontFamily: SANS, display: 'flex', flexDirection: 'column', alignItems: card.me ? 'flex-end' : 'flex-start', gap: u * 0.5}}>
          {card.from && <span style={{fontSize: tiny, color: pal.sub, padding: `0 ${u}px`}}>{card.from}</span>}
          <span style={{background: card.me ? accent : pal.dark ? 'rgba(255,255,255,0.12)' : '#E9EAEE', color: card.me ? '#fff' : pal.ink, fontSize: small * 1.1, padding: `${u * 1.1}px ${u * 1.8}px`, borderRadius: u * 2.6, borderBottomLeftRadius: card.me ? u * 2.6 : u * 0.6, borderBottomRightRadius: card.me ? u * 0.6 : u * 2.6, maxWidth: u * 40}}>
            {card.text}
          </span>
        </div>
      );
    case 'input':
      return <Input text={card.text} placeholder={card.placeholder} icon={card.icon} t={t} />;
    case 'stat': {
      const up = card.trend !== 'down';
      return (
        <Shell style={{minWidth: u * 22}}>
          {card.label && <div style={{fontSize: tiny, color: pal.sub, marginBottom: u * 0.4}}>{card.label}</div>}
          <div style={{display: 'flex', alignItems: 'baseline', gap: u * 0.8}}>
            <span style={{fontSize: u * 4.6, fontWeight: 700, letterSpacing: '-0.03em'}}>{card.value}</span>
            <span style={{fontSize: tiny, fontWeight: 700, color: up ? '#22A06B' : '#E5484D'}}>{up ? '▲' : '▼'}</span>
          </div>
          <Spark t={t} up={up} />
        </Shell>
      );
    }
    case 'notification':
      return (
        <Shell pad={1.1} style={{width: u * 32, display: 'flex', gap: u * 1.1, alignItems: 'flex-start'}}>
          <span style={{flex: 'none', width: u * 3.4, height: u * 3.4, borderRadius: '50%', background: `linear-gradient(135deg, ${alpha(hex(accent), 0.85)}, ${alpha(hex(accent), 0.45)})`, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: small}}>
            {card.name.slice(0, 1).toUpperCase()}
          </span>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: tiny}}>
              <b style={{fontWeight: 700}}>{card.name}</b>
              <span style={{color: pal.sub}}>{card.time ?? 'now'}</span>
            </div>
            <div style={{fontSize: tiny, color: pal.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{card.text}</div>
          </div>
        </Shell>
      );
    case 'image':
      return (
        <Shell pad={0.6} style={{width: u * 34}}>
          <Img src={staticFile(card.src)} style={{width: '100%', borderRadius: u, display: 'block'}} />
          {card.caption && <div style={{fontSize: tiny, color: pal.sub, padding: `${u * 0.6}px ${u * 0.4}px 0`}}>{card.caption}</div>}
        </Shell>
      );
  }
};

/** a search / prompt pill with typed text and a blinking caret (P02 "domain.com") */
export const Input: React.FC<{text: string; placeholder?: string; icon?: 'search' | 'link' | 'sparkle'; t: number; start?: number; big?: boolean}> = ({text, placeholder, icon = 'search', t, start = 8, big}) => {
  const {cu: u, pal, accent} = useKit();
  const per = 2; // frames per character
  const n = Math.max(0, Math.min(text.length, Math.floor((t - start) / per)));
  const caretOn = Math.floor(t / 15) % 2 === 0 || (t > start && n < text.length);
  const f = big ? u * 3.6 : u * 2.2;
  return (
    <Shell pad={0} glow style={{display: 'flex', alignItems: 'center', gap: u * 1.2, padding: `${f * 0.55}px ${f * 0.9}px`, borderRadius: f * 2, minWidth: big ? u * 62 : u * 36}}>
      <span style={{color: accent, display: 'grid', placeItems: 'center'}}>{icon === 'link' ? <Link size={f} /> : icon === 'sparkle' ? <Sparkle size={f} /> : <Search size={f} />}</span>
      <span style={{fontSize: f, fontWeight: 500, color: n === 0 ? pal.sub : pal.ink, whiteSpace: 'nowrap'}}>
        {n === 0 ? placeholder ?? '' : text.slice(0, n)}
        <span style={{display: 'inline-block', width: Math.max(2, u * 0.22), height: f * 1.1, marginLeft: u * 0.2, background: accent, verticalAlign: 'middle', opacity: caretOn ? 1 : 0}} />
      </span>
    </Shell>
  );
};

/** 1 → 0.94 → 1 over 6 frames after a press (P04's button) */
export const pressScale = (since: number) => (since <= 0 ? 1 : since < 3 ? mix(1, 0.94, since / 3) : since < 9 ? mix(0.94, 1, OUT((since - 3) / 6)) : 1);

const Bar: React.FC<{w: number}> = ({w}) => {
  const {cu: u, pal} = useKit();
  return <span style={{display: 'block', width: `${w}%`, height: u * 0.8, margin: `${u * 0.45}px 0`, borderRadius: u, background: pal.dark ? 'rgba(255,255,255,0.12)' : '#ECEEF2'}} />;
};

const Spark: React.FC<{t: number; up: boolean}> = ({t, up}) => {
  const {cu: u, accent} = useKit();
  const pts = [0.2, 0.35, 0.3, 0.5, 0.45, 0.62, 0.58, 0.8, 0.92].map((v) => (up ? v : 1 - v));
  const w = u * 20;
  const h = u * 5;
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / (pts.length - 1)) * w},${h - v * h}`).join(' ');
  const p = prog(t, 6, 30);
  return (
    <svg width={w} height={h} style={{marginTop: u * 0.8, display: 'block'}}>
      <path d={d} fill="none" stroke={accent} strokeWidth={u * 0.35} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---- icons (drawn, so nothing depends on an emoji or icon font being installed) ----
type I = {size: number; color?: string};
export const Check: React.FC<I> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Search: React.FC<I> = ({size, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke={color} strokeWidth={2.4} /><path d="M15.5 15.5L21 21" stroke={color} strokeWidth={2.4} strokeLinecap="round" /></svg>
);
export const Link: React.FC<I> = ({size, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" /></svg>
);
export const Sparkle: React.FC<I> = ({size, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z" fill={color} /></svg>
);
export const Doc: React.FC<I> = ({size, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M6 2.5h8l4.5 4.5v14.5H6z" fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" /><path d="M9 12h6M9 15.5h6" stroke={color} strokeWidth={1.8} strokeLinecap="round" /></svg>
);
export const Pencil: React.FC<I> = ({size, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M4 20l1-4.5L16.5 4a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.5 19z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" /></svg>
);
