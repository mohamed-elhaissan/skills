import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Img, interpolate, interpolateColors, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import landTopo from 'world-atlas/land-50m.json';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {BLUE, C, Edit, f, FPS, Group, H, isLight, Shot, W} from './timeline';

const EditCtx = React.createContext<Edit>(null as unknown as Edit);
const useEdit = () => React.useContext(EditCtx);
const useTheme = () => useEdit().theme ?? BLUE;

const {fontFamily: INTER} = loadInter('normal', {weights: ['500', '800'], subsets: ['latin', 'latin-ext']});
const {fontFamily: PLAYFAIR} = loadPlayfair('italic', {weights: ['700'], subsets: ['latin', 'latin-ext']});
const {fontFamily: MONTSERRAT} = loadMontserrat('normal', {weights: ['400', '600'], subsets: ['latin', 'latin-ext']});

// easing table from references/animation.md §7
const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const QUICK_OUT = Easing.bezier(0.25, 1, 0.5, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- picture layer ----------
// texture 'clean': shot-level grain is dropped entirely (the whole-frame Texture layer adds one faint fine grain),
// and coarse grain never draws: its blotchy mottling is what read as dirty
const Grain: React.FC<{opacity: number; coarse?: boolean; top?: boolean}> = ({opacity, coarse, top}) => {
  const frame = useCurrentFrame();
  const {texture} = useEdit();
  const grainy = texture === 'grain'; // 'grain' = clean, with a stronger, slightly larger grain that moves every frame
  if ((texture === 'clean' || grainy) && (coarse || !top)) return null;
  const seed = (grainy ? frame : Math.floor(frame / 2)) + (coarse ? 5000 : 0); // grain refreshes on twos (every frame for 'grain')
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency={coarse ? 0.22 : grainy ? 0.62 : 0.9} numOctaves={coarse ? 3 : 2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{shot: Shot; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  if (shot.kind === 'dark')
    return (
      <AbsoluteFill style={{background: T.black}}>
        {/* stand-in for the studio: near-black with a soft blue rim glow behind where the head would be */}
        <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 35% at 50% 28%, ${T.accent}33, transparent 70%)`}} />
        <Grain opacity={0.18} />
      </AbsoluteFill>
    );
  if (shot.kind === 'blue')
    return (
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 30% 25%, ${T.light} 0%, ${T.accent} 55%, ${T.dark} 100%)`}}>
        <Grain opacity={0.5} />
        <Grain opacity={0.25} coarse />
      </AbsoluteFill>
    );
  if (shot.kind === 'paper')
    return (
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 35% 30%, #ffffff55 0%, transparent 60%), ${T.paper}`}}>
        {/* paper is never flat either: fine grain + coarse mottling + a soft edge falloff */}
        <Grain opacity={0.14} />
        <Grain opacity={0.1} coarse />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 60%, rgba(60,40,20,0.18) 100%)'}} />
      </AbsoluteFill>
    );
  if (shot.kind === 'anim2d') return <Anim2D motif={shot.motif} />;
  if (shot.kind === 'video')
    return (
      <AbsoluteFill style={{background: '#000'}}>
        {/* punch-in = a fixed reframe for the whole shot, anchored on the face so one take reads as two cameras */}
        <OffthreadVideo
          src={staticFile(shot.src)}
          startFrom={shot.startFrom ?? 0}
          playbackRate={shot.rate ?? 1}
          muted
          style={{
            width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`,
            // b-roll is graded down (dimmer, a little muted) so white type reads and every clip sits in one look
            filter: shot.broll ? 'brightness(0.68) saturate(0.82) contrast(1.08)' : 'brightness(0.9) saturate(0.92)',
            transform: `scale(${(shot.punch ?? 1) * (shot.broll ? interpolate(frame, [0, len], [1.0, 1.05], clamp) : 1)})`, transformOrigin: '50% 30%',
          }}
        />
        {/* caption bed: the lower frame falls off toward near-black so white type reads on any wardrobe (V05) */}
        {!shot.broll && <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 38%, rgba(6,6,20,0.55) 54%, rgba(6,6,20,0.7) 75%, rgba(6,6,20,0.8) 100%)'}} />}
        <Grain opacity={0.1} />
      </AbsoluteFill>
    );
  const grade = T.grade ?? 'brightness(0.62) saturate(0.8) contrast(1.05)';
  const bed = <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}8C 58%, ${T.black}B3 78%, ${T.black}CC 100%)`}} />;
  const rel = (sec: number) => f(sec) - f(shot.at); // an absolute time as a frame inside this shot

  if (shot.kind === 'montage') {
    // photo burst: each still snaps in a touch large and settles; from holdAt the current still holds and drifts in
    const hold = shot.holdAt !== undefined ? rel(shot.holdAt) : Infinity;
    const idx = Math.min(shot.srcs.length - 1, Math.floor(Math.min(frame, hold) / shot.every));
    const since = frame - idx * shot.every;
    const scale = frame < hold ? interpolate(since, [0, shot.every], [1.07, 1.0], clamp) : interpolate(frame - hold, [0, len - hold], [1.0, 1.06], {...clamp, easing: QUICK_OUT});
    const flash = idx > 0 && frame < hold + 2 ? interpolate(since, [0, 2], [0.4, 0], clamp) : 0;
    return (
      <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
        <Img src={staticFile(shot.srcs[idx])} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`, filter: grade}} />
        {bed}
        {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
        <Grain opacity={0.15} />
      </AbsoluteFill>
    );
  }

  if (shot.kind === 'prints') {
    // instant photos: each lands from 135 % with a turn, its picture "develops" out of white; covered prints sink a little
    const PW = 700, PH = 830, ROT = [-4, 3.5, -2.5, 5];
    const items = shot.items.map((it, i) => ({...it, i, t: frame - rel(it.at)}));
    const live = items.filter((x) => x.t >= 0);
    const top = live[live.length - 1] ?? items[0];
    const pop = Math.max(0, ...live.map((x) => interpolate(x.t, [0, 1, 3], [0.35, 0.35, 0], clamp)));
    return (
      <AbsoluteFill style={{background: ground(shot, T), overflow: 'hidden'}}>
        {shot.surface === 'table' ? (
          // a dark table under a soft pool of warm light (the ground): a lit surface, not a glow
          null
        ) : (
          // backdrop: the newest photo blown up and blurred, so the colour of the frame follows each print
          <Img src={staticFile(top.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.25)', filter: 'blur(40px) brightness(0.42) saturate(0.9)'}} />
        )}
        {live.map((x) => {
          const p = interpolate(x.t, [0, 9], [0, 1], {...clamp, easing: EXPO_OUT});
          const under = live.length - 1 - x.i;
          return (
            <div
              key={x.i}
              style={{
                position: 'absolute', left: (W - PW) / 2, top: H * 0.42 - PH / 2, width: PW, height: PH, boxSizing: 'border-box', padding: '24px 24px 96px',
                background: '#FBF8F3', boxShadow: '0 40px 70px rgba(0,0,0,0.5), 0 8px 18px rgba(0,0,0,0.35)',
                transform: `rotate(${interpolate(p, [0, 1], [0, ROT[x.i % ROT.length]])}deg) scale(${interpolate(p, [0, 1], [1.35, 1])})`,
                opacity: Math.min(1, p * 3), filter: under > 0 ? `brightness(${1 - 0.15 * under})` : undefined,
              }}
            >
              <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
                <Img src={staticFile(x.src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.95) contrast(1.04)'}} />
                <AbsoluteFill style={{background: '#fff', opacity: interpolate(x.t, [0, 12], [1, 0], {...clamp, easing: QUICK_OUT})}} />
              </div>
            </div>
          );
        })}
        {pop > 0 && <AbsoluteFill style={{background: '#fff', opacity: pop}} />}
        <Grain opacity={0.15} />
      </AbsoluteFill>
    );
  }

  if (shot.kind === 'strips') {
    // triptych: strips come in from alternate ends 3 frames apart, then keep drifting against each other
    const n = shot.srcs.length, gap = 10, sw = (W - gap * (n - 1)) / n;
    return (
      <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
        {shot.srcs.map((src, i) => {
          const dir = i % 2 === 0 ? -1 : 1;
          const p = interpolate(frame - i * 3, [0, 12], [0, 1], {...clamp, easing: EXPO_OUT});
          const drift = interpolate(frame, [0, len], [0, 50]) * -dir;
          return (
            <div key={i} style={{position: 'absolute', left: i * (sw + gap), top: 0, width: sw, height: H, overflow: 'hidden', transform: `translateY(${(1 - p) * H * dir}px)`}}>
              <Img src={staticFile(src)} style={{position: 'absolute', left: -sw * 0.7, top: -70 + drift, width: sw * 2.4, height: H + 140, objectFit: 'cover', filter: grade}} />
            </div>
          );
        })}
        {bed}
        <Grain opacity={0.15} />
      </AbsoluteFill>
    );
  }

  if (shot.kind === 'pan') {
    // a slow, eased dolly across a wide still (ease-in-out, so it starts and lands softly)
    const p = interpolate(frame, [0, len], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1)});
    const x = interpolate(p, [0, 1], [shot.from ?? 0.1, shot.to ?? 0.8]);
    return (
      <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
        <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x * 100}% 50%`, transform: `scale(${interpolate(p, [0, 1], [1.05, 1.1])})`, filter: grade}} />
        {bed}
        <Grain opacity={0.15} />
      </AbsoluteFill>
    );
  }

  if (shot.kind === 'camera') return <CameraShot shot={shot} />;
  if (shot.kind === 'counter') return <CounterShot shot={shot} len={len} />;
  if (shot.kind === 'passport') return <PassportShot shot={shot} len={len} />;
  if (shot.kind === 'roll') return <RollShot shot={shot} len={len} />;
  if (shot.kind === 'sketch') return <SketchShot shot={shot} len={len} />;
  if (shot.kind === 'blueprint') return <BlueprintShot shot={shot} len={len} />;
  if (shot.kind === 'timeline') return <TimelineShot shot={shot} />;
  if (shot.kind === 'route') return <RouteShot shot={shot} />;
  if (shot.kind === 'clients') return <ClientsShot shot={shot} len={len} />;
  if (shot.kind === 'swatches') return <SwatchesShot shot={shot} len={len} />;
  if (shot.kind === 'door') return <DoorShot shot={shot} len={len} />;
  if (shot.kind === 'keys') return <KeysShot shot={shot} />;
  if (shot.kind === 'keyhole') return <KeyholeShot shot={shot} len={len} />;
  if (shot.kind === 'keycut') return <KeycutShot shot={shot} len={len} />;

  // still image: slow linear push-in +4 % over the shot, graded (theme.grade) so white type reads.
  // rack: opens 18 px soft and a touch closer, then pulls into focus over 12 frames (a macro lens finding the texture)
  const rackBlur = shot.rack ? interpolate(frame, [0, 12], [18, 0], {...clamp, easing: QUICK_OUT}) : 0;
  // still: no camera move at all, the frame just holds (calm lines; cut to the next still instead of moving)
  const scale = (shot.punch ?? 1) * (shot.still ? 1 : shot.rack ? interpolate(frame, [0, len], [1.1, 1.16], clamp) : interpolate(frame, [0, len], [1, 1.04], clamp));
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img
        src={staticFile(shot.src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% ${(shot.focusY ?? 0.5) * 100}%`, transform: `scale(${scale})`, transformOrigin: `${(shot.focusX ?? 0.5) * 100}% ${(shot.focusY ?? 0.4) * 100}%`, filter: `${shot.ink ? 'saturate(0.96) contrast(1.03)' : grade}${rackBlur > 0.1 ? ` blur(${rackBlur}px)` : ''}`}}
      />
      {shot.bed && !shot.ink && <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}8C 58%, ${T.black}B3 78%, ${T.black}CC 100%)`}} />}
      <Grain opacity={0.15} />
    </AbsoluteFill>
  );
};

// ---------- camera ending: viewfinder, shutter flashes, then the stills land as prints ----------
const Viewfinder: React.FC<{frame: number; focusS: number; locked: boolean}> = ({frame, focusS, locked}) => {
  const ui: React.CSSProperties = {fontFamily: MONTSERRAT, color: '#fff', fontSize: 30, letterSpacing: '0.18em', textShadow: '0 1px 6px rgba(0,0,0,0.6)'};
  const m = 64, L = 90;
  const corner = (x: number, y: number, dx: number, dy: number) => <path d={`M ${x} ${y + dy * L} L ${x} ${y} L ${x + dx * L} ${y}`} stroke="#fff" strokeWidth={5} fill="none" />;
  const tc = `00:00:${String(Math.floor(frame / 30)).padStart(2, '0')}:${String(frame % 30).padStart(2, '0')}`;
  const fx = W / 2, fy = H * 0.45, fs = 190 * focusS, fl = 34;
  const fc = locked ? '#8CF0A0' : '#fff'; // focus confirms green once it has settled
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        {[1, 2].map((i) => <line key={`v${i}`} x1={(W * i) / 3} y1={0} x2={(W * i) / 3} y2={H} stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />)}
        {[1, 2].map((i) => <line key={`h${i}`} x1={0} y1={(H * i) / 3} x2={W} y2={(H * i) / 3} stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />)}
        {corner(m, m + 80, 1, 1)}
        {corner(W - m, m + 80, -1, 1)}
        {corner(m, H - m - 120, 1, -1)}
        {corner(W - m, H - m - 120, -1, -1)}
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
          <path key={i} d={`M ${fx + (sx * fs) / 2} ${fy + (sy * fs) / 2 - sy * fl} L ${fx + (sx * fs) / 2} ${fy + (sy * fs) / 2} L ${fx + (sx * fs) / 2 - sx * fl} ${fy + (sy * fs) / 2}`} stroke={fc} strokeWidth={4} fill="none" />
        ))}
      </svg>
      <div style={{...ui, position: 'absolute', top: m + 110, left: m + 24, display: 'flex', alignItems: 'center', gap: 14}}>
        <span style={{width: 20, height: 20, borderRadius: 10, background: '#E5383B', opacity: Math.floor(frame / 12) % 2 ? 0.3 : 1}} />
        REC
      </div>
      <div style={{...ui, position: 'absolute', top: m + 110, right: m + 24}}>{tc}</div>
      <div style={{...ui, position: 'absolute', bottom: m + 150, left: 0, right: 0, textAlign: 'center', fontSize: 26}}>ISO 200 · 1/125 · f/2.8 · 35MM</div>
    </AbsoluteFill>
  );
};

const CameraShot: React.FC<{shot: Extract<Shot, {kind: 'camera'}>}> = ({shot}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const snaps = shot.snaps.map((s) => f(s) - f(shot.at));
  const n = snaps.length;
  const k = snaps.filter((s) => frame >= s).length; // snaps fired so far
  const end = frame - snaps[n - 1]; // frames since the last snap (negative before it)
  const since = k === 0 ? frame : frame - snaps[k - 1];
  const flash = k > 0 ? interpolate(since, [0, 1, 7], [0.95, 0.95, 0], clamp) : 0;
  const liveO = end < 0 ? 1 : interpolate(end, [3, 11], [1, 0], clamp);
  const liveS = end < 0 ? interpolate(since, [0, 8], [1.04, 1], {...clamp, easing: EXPO_OUT}) : interpolate(end, [0, 11], [1, 0.92], {...clamp, easing: EXPO_OUT});
  const focusS = interpolate(since, [0, 10], [1.3, 1], {...clamp, easing: EXPO_OUT});
  const PW = 470, PH = 600, ROT = [-8, 6, -2.5];
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      {/* the table the prints land on: espresso with a warm pool of light */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 36%, ${T.light}40, transparent 70%)`}} />
      {end >= 0 &&
        shot.srcs.slice(0, n).map((src, i) => {
          const t = end - 4 - i * 4;
          if (t < 0) return null;
          const p = interpolate(t, [0, 10], [0, 1], {...clamp, easing: EXPO_OUT});
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left: (W - PW) / 2 + (i - 1) * 46, top: H * 0.35 - PH / 2, width: PW, height: PH, boxSizing: 'border-box', padding: '18px 18px 72px',
                background: '#FBF8F3', boxShadow: '0 30px 60px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.35)',
                transform: `rotate(${interpolate(p, [0, 1], [0, ROT[i % ROT.length]])}deg) scale(${interpolate(p, [0, 1], [1.5, 1])})`, opacity: Math.min(1, p * 3),
              }}
            >
              <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          );
        })}
      {liveO > 0 && (
        <AbsoluteFill style={{opacity: liveO, transform: `scale(${liveS})`}}>
          <Img src={staticFile(shot.srcs[Math.min(k, n - 1)])} style={{width: '100%', height: '100%', objectFit: 'cover', filter: T.grade}} />
          <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 45%, ${T.black}99 75%, ${T.black}CC 100%)`}} />
          <Viewfinder frame={frame} focusS={focusS} locked={since > 12} />
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
      <Grain opacity={0.15} />
    </AbsoluteFill>
  );
};

// ---------- kinetic type and paper shots (Holmquist v3) ----------
const hexA = (hex: string, a: number) => hex + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
const TRACKED = (size: number, em = 0.42): React.CSSProperties => ({fontFamily: MONTSERRAT, fontWeight: 400, fontSize: size, textTransform: 'uppercase', letterSpacing: `${em}em`, marginRight: `-${em}em`, whiteSpace: 'nowrap'});
// scene type rises like the caption heroes: 60 px up over 8 fr, half to full opacity over 4 fr, soft to sharp over 5 fr
const rise = (t: number): React.CSSProperties => ({
  opacity: t < 0 ? 0 : interpolate(t, [0, 4], [0.5, 1], {...clamp, easing: EXPO_OUT}),
  transform: `translateY(${t < 0 ? 60 : interpolate(t, [0, 8], [60, 0], {...clamp, easing: EXPO_OUT})}px)`,
  filter: t >= 0 && t < 5 ? `blur(${interpolate(t, [0, 5], [10, 0], {...clamp, easing: QUICK_OUT})}px)` : undefined,
});

// counter: "THAT TAKES" / a big italic number racing up and settling on its target / "YEARS"
const CounterShot: React.FC<{shot: Extract<Shot, {kind: 'counter'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const land = rel(shot.land);
  const p = interpolate(frame, [2, land], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const n = Math.max(1, Math.round(p * shot.to));
  const since = frame - land;
  const pop = since < 0 ? 1 : interpolate(since, [0, 2, 8], [1, 1.06, 1], clamp);
  const halo = since < 0 ? 0.15 : interpolate(since, [0, 3, 20], [0.15, 0.9, 0.4], clamp);
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(frame, [0, len], [1.12, 1.2])})`, filter: 'blur(14px) brightness(0.38) saturate(0.9)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 62% 30% at 50% 47%, ${hexA(T.accent, 0.35)}, transparent 72%)`}} />
      <div style={{position: 'absolute', top: H * 0.47, left: 0, right: 0, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff'}}>
        {shot.pre && <div style={{...TRACKED(40), ...rise(frame - 1)}}>{shot.pre}</div>}
        <div style={{fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: 560, lineHeight: 1.08, color: T.paper, fontFeatureSettings: '"lnum" 1, "tnum" 1', transform: `scale(${pop})`, textShadow: `0 0 70px ${hexA(T.light, halo)}`}}>{n}</div>
        {shot.post && <div style={{...TRACKED(64, 0.5), ...rise(shot.postAt !== undefined ? frame - rel(shot.postAt) + 3 : -1)}}>{shot.post}</div>}
      </div>
    </AbsoluteFill>
  );
};

// passport: the full-frame portrait from the shot before shrinks into a photo on cream paper (same crop, so the cut
// is invisible), a typed name line under it, then terracotta ink seals land one per spoken place, each with a jolt
const PassportShot: React.FC<{shot: Extract<Shot, {kind: 'passport'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const p = interpolate(frame, [0, 14], [0, 1], {...clamp, easing: EXPO_OUT});
  const CW = 600, CH = 790, cy = H * 0.3;
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const hits = shot.seals.map((s) => frame - rel(s.at));
  const jolt = hits.reduce((acc, t) => (t >= 0 && t < 4 ? [7, -3, 1, 0][t] : acc), 0);
  // seals sit under the photo (the first just catches its corner) and stay inside a 60 px margin even when turned
  const POS = [{x: 0.28, y: 0.56, r: -12}, {x: 0.7, y: 0.615, r: 8}, {x: 0.46, y: 0.7, r: -4}];
  const label = (shot.label ?? '').toUpperCase();
  const typed = Math.floor(interpolate(frame, [12, 12 + label.length * 0.6], [0, label.length], clamp));
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${jolt}px) scale(${interpolate(frame, [0, len], [1, 1.03], clamp)})`}}>
        {/* the page fades up behind the shrinking portrait; the portrait itself never dims */}
        <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 40% 30%, #ffffff66 0%, transparent 60%), ${T.paper}`, opacity: p}} />
        {/* the photo: a white-bordered print on the page */}
        <div style={{position: 'absolute', left: lerp(0, (W - CW) / 2), top: lerp(0, cy - CH / 2), width: lerp(W, CW), height: lerp(H, CH), boxSizing: 'border-box', padding: `${lerp(0, 18)}px ${lerp(0, 18)}px ${lerp(0, 74)}px`, background: '#FFFDF9', transform: `rotate(${lerp(0, -1.5)}deg)`, boxShadow: `0 ${lerp(0, 24)}px ${lerp(0, 50)}px rgba(60,40,20,${lerp(0, 0.28)})`}}>
          <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
            <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`, transform: `scale(${lerp(1.04, 1)})`, transformOrigin: `${(shot.focusX ?? 0.5) * 100}% 40%`, filter: `brightness(${lerp(0.8, 1)}) saturate(0.95) contrast(1.04)`}} />
            <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}8C 58%, ${T.black}CC 100%)`, opacity: 1 - p}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', ...TRACKED(24, 0.3), color: T.ink, opacity: p}}>{label.slice(0, typed)}</div>
        </div>
        {shot.seals.map((s, i) => {
          const t = hits[i];
          if (t < 0) return null;
          const sp = interpolate(t, [0, 5], [0, 1], {...clamp, easing: EXPO_OUT});
          const at = POS[i % POS.length];
          return (
            <div key={i} style={{position: 'absolute', left: at.x * W, top: at.y * H, transform: `translate(-50%, -50%) rotate(${at.r}deg) scale(${interpolate(sp, [0, 1], [1.9, 1])})`, opacity: interpolate(t, [0, 2], [0, 0.92], clamp), mixBlendMode: 'multiply',
              border: `6px solid ${T.accent}`, borderRadius: 16, boxShadow: `inset 0 0 0 5px ${T.paper}, inset 0 0 0 8px ${T.accent}`, padding: '24px 40px 20px', color: T.accent, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <div style={{...TRACKED(60, 0.14), fontWeight: 600}}>{s.title}</div>
              <div style={{width: '100%', height: 3, background: T.accent}} />
              <div style={{...TRACKED(20, 0.3), fontWeight: 600}}>{s.sub}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// roll call: "TRUSTED BY" and a short rule, then each name rises into a stacked list as it is said
const RollShot: React.FC<{shot: Extract<Shot, {kind: 'roll'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const y0 = H * 0.41, gap = 168;
  const newest = shot.items.filter((it) => frame >= rel(it.at) - 3).length - 1;
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(frame, [0, len], [1.04, 1.1])})`, filter: 'blur(3px) brightness(0.4) saturate(0.85)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 38% at 50% 48%, ${hexA(T.black, 0.55)}, transparent 75%)`}} />
      <div style={{position: 'absolute', top: y0 - 190, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, color: '#fff', ...rise(frame - 1)}}>
        <div style={TRACKED(40)}>{shot.title}</div>
        <div style={{width: interpolate(frame, [4, 16], [0, 90], {...clamp, easing: EXPO_OUT}), height: 3, background: T.light}} />
      </div>
      {shot.items.map((it, i) => {
        const t = frame - rel(it.at) + 3;
        const glow = i === newest && t >= 0 ? interpolate(t, [0, 4, 24], [0, 0.85, 0.25], clamp) : 0;
        return (
          <div key={i} style={{position: 'absolute', top: y0 + i * gap, left: 0, right: 0, textAlign: 'center', fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: 132, lineHeight: 1, letterSpacing: '-0.02em', color: T.paper, textShadow: glow > 0 ? `0 0 40px ${hexA(T.light, glow)}` : undefined, ...rise(t)}}>
            {it.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// sketch: the photo as a line drawing (grey + colour-dodged blurred negative = pencil on white, inverted and screened
// onto espresso = light lines on dark), drawn on top to bottom; from `reveal` the real photo wipes in left to right
const SketchShot: React.FC<{shot: Extract<Shot, {kind: 'sketch'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const reveal = f(shot.reveal) - f(shot.at);
  const draw = interpolate(frame, [0, 22], [0, 1], {...clamp, easing: QUICK_OUT});
  const wipe = interpolate(frame, [reveal, reveal + 18], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1)});
  const pos = `${(shot.focusX ?? 0.5) * 100}% 50%`;
  const img = (filter: string, extra?: React.CSSProperties) => (
    <Img src={staticFile(shot.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter, ...extra}} />
  );
  const mask = (g: string): React.CSSProperties => ({WebkitMaskImage: g, maskImage: g});
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${interpolate(frame, [0, len], [1, 1.06], clamp)})`}}>
        <AbsoluteFill style={{background: T.black}} />
        <AbsoluteFill style={{mixBlendMode: 'screen', ...mask(`linear-gradient(to bottom, #000 ${draw * 112 - 12}%, transparent ${draw * 112}%)`)}}>
          {/* brightness before contrast: lift the faint lines first, then push the ground back to black */}
          <AbsoluteFill style={{isolation: 'isolate', filter: 'invert(1) brightness(2.4) contrast(1.45) sepia(0.4)'}}>
            {img('grayscale(1) contrast(1.1)')}
            {img('grayscale(1) invert(1) blur(6px)', {mixBlendMode: 'color-dodge'})}
          </AbsoluteFill>
        </AbsoluteFill>
        {wipe > 0 && <AbsoluteFill style={mask(`linear-gradient(to right, #000 ${wipe * 130 - 30}%, transparent ${wipe * 130}%)`)}>{img(T.grade ?? 'none')}</AbsoluteFill>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}8C 58%, ${T.black}B3 78%, ${T.black}CC 100%)`}} />
    </AbsoluteFill>
  );
};

// ---------- location stamp: departures-board flip for the city, typed second line ----------
const Stamps: React.FC = () => {
  const frame = useCurrentFrame();
  const {stamps} = useEdit();
  const T = useTheme();
  const st = (stamps ?? []).find((s) => frame >= f(s.at) && frame < f(s.until));
  if (!st) return null;
  const t = frame - f(st.at);
  const o = interpolate(t, [0, 3], [0, 1], clamp) * interpolate(f(st.until) - frame, [0, 3], [0, 1], clamp);
  // v5: the letters no longer scramble through random characters (a "decoding" effect the references never use).
  // Each letter blurs in and rises a little, 1.2 frames apart; the sub line follows as one soft fade.
  const subAt = 3 + st.title.length * 1.2 + 2;
  const soft = (lt: number, from: number) => ({
    opacity: interpolate(lt, [0, 6], [0, 1], {...clamp, easing: QUICK_OUT}),
    filter: lt < 6 ? `blur(${interpolate(lt, [0, 6], [from, 0], {...clamp, easing: QUICK_OUT})}px)` : undefined,
  });
  return (
    <AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(10,6,4,0.55) 0%, rgba(10,6,4,0.25) 22%, transparent 34%)'}} />
      <div style={{position: 'absolute', top: H * 0.115, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, color: '#fff', fontFamily: MONTSERRAT, textShadow: '0 2px 18px rgba(0,0,0,0.45)'}}>
        <svg width={40} height={54} viewBox="0 0 40 54">
          <path d="M20 2 C9 2 2 10 2 20 C2 33 20 52 20 52 C20 52 38 33 38 20 C38 10 31 2 20 2 Z" fill={T.light} />
          <circle cx={20} cy={20} r={7} fill="#fff" />
        </svg>
        <div style={{display: 'flex', fontSize: 66, letterSpacing: '0.24em', marginRight: '-0.24em'}}>
          {st.title.split('').map((ch, i) => {
            const lt = t - 3 - i * 1.2;
            return (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', ...soft(lt, 8), transform: `translateY(${interpolate(lt, [0, 8], [16, 0], {...clamp, easing: EXPO_OUT})}px)`}}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{fontSize: 24, letterSpacing: '0.3em', marginRight: '-0.3em', minHeight: 30, ...soft(t - subAt, 5)}}>{st.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- film texture (Edit.texture = 'film'): dust and hairs, a drifting warm light leak, paper fibre ----------
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const FilmTexture: React.FC = () => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const k = Math.floor(frame / 2); // dust changes on twos, like the grain
  const specks = Array.from({length: 12}, (_, i) => {
    const r = (j: number) => rand(k * 31 + i * 7 + j);
    if (r(0) > 0.5) return null;
    return <circle key={i} cx={r(1) * W} cy={r(2) * H} r={1.4 + r(3) * 3.2} fill={r(4) > 0.45 ? '#fff' : '#1a120d'} opacity={0.3 + r(5) * 0.35} />;
  });
  const hx = rand(k * 3 + 1) * W, hy = rand(k * 5 + 2) * H;
  const hair = rand(k * 13 + 5) > 0.8 ? <path d={`M ${hx} ${hy} q ${25 + rand(k) * 40} -30 ${70} ${12 + rand(k * 2) * 30}`} stroke="#1a120d" strokeWidth={1.8} fill="none" opacity={0.4} /> : null;
  const lx = 12 + 22 * Math.sin(frame / 47), ly = 22 + 16 * Math.sin(frame / 61 + 1.3);
  return (
    <>
      {/* paper fibre: long soft-light streaks, static, so the whole film reads as printed on stock */}
      <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.45, pointerEvents: 'none'}}>
        <svg width={W} height={H}>
          <filter id="fibre"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.09" numOctaves={4} seed={11} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#fibre)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 55% 38% at ${lx}% ${ly}%, ${T.light}, transparent 70%)`, mixBlendMode: 'screen', opacity: 0.12 + 0.07 * Math.sin(frame / 23), pointerEvents: 'none'}} />
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <svg width={W} height={H}>
          {specks}
          {hair}
        </svg>
      </AbsoluteFill>
    </>
  );
};

// ---------- 2D animation scenes (code-drawn, references/design.md §5) ----------
// Same near-black canvas as the speaker set; thin glowing white lines, one blue accent.
const Anim2D: React.FC<{motif: 'orb' | 'path' | 'ring'}> = ({motif}) => {
  const frame = useCurrentFrame();
  const cx = W / 2;
  const cy = H * 0.56;
  const glow = {filter: `drop-shadow(0 0 10px ${C.accent}) drop-shadow(0 0 3px #ffffff88)`};
  let art: React.ReactNode = null;
  if (motif === 'orb') {
    // dot grows into a glowing orb (12 fr, expo-out), then a thin ring draws on around it (15 fr)
    const r = interpolate(frame, [2, 14], [6, 170], {...clamp, easing: EXPO_OUT});
    const ring = interpolate(frame, [10, 25], [0, 1], {...clamp, easing: QUICK_OUT});
    const circ = 2 * Math.PI * 250;
    art = (
      <svg width={W} height={H}>
        <defs>
          <radialGradient id="orb" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#5C8BFF" />
            <stop offset="100%" stopColor={C.accent} />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r * 1.9} fill={C.accent} opacity={0.18} style={{filter: 'blur(40px)'}} />
        <circle cx={cx} cy={cy} r={r} fill="url(#orb)" />
        <circle cx={cx} cy={cy} r={250} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)} transform={`rotate(${-90 + frame * 0.6} ${cx} ${cy})`} style={glow} />
      </svg>
    );
  } else if (motif === 'ring') {
    // 48 tick marks appear around a circle one by one (~20 fr), a white dot orbits slowly
    const n = 48;
    const shown = interpolate(frame, [0, 20], [0, n], clamp);
    const a = (frame / 90) * 2 * Math.PI - Math.PI / 2;
    art = (
      <svg width={W} height={H} style={glow}>
        {Array.from({length: n}, (_, i) => {
          const th = (i / n) * 2 * Math.PI - Math.PI / 2;
          const long = i % 4 === 0;
          const r1 = 290;
          const r2 = long ? 330 : 312;
          return i < shown ? (
            <line key={i} x1={cx + r1 * Math.cos(th)} y1={cy + r1 * Math.sin(th)} x2={cx + r2 * Math.cos(th)} y2={cy + r2 * Math.sin(th)} stroke={long ? C.accent : '#fff'} strokeWidth={long ? 4 : 2} strokeLinecap="round" />
          ) : null;
        })}
        <circle cx={cx + 290 * Math.cos(a)} cy={cy + 290 * Math.sin(a)} r={9} fill="#fff" opacity={interpolate(frame, [12, 18], [0, 1], clamp)} />
      </svg>
    );
  } else {
    // thick blue S-curve draws on in 10 frames (ease-out)
    const p = interpolate(frame, [0, 10], [0, 1], {...clamp, easing: EXPO_OUT});
    art = (
      <svg width={W} height={H}>
        <path d={`M ${-40} ${cy - 260} C ${W * 0.7} ${cy - 300}, ${W * 0.2} ${cy + 260}, ${W + 40} ${cy + 220}`} fill="none" stroke={C.accent} strokeWidth={44} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    );
  }
  return (
    <AbsoluteFill style={{background: C.black}}>
      {art}
      <Grain opacity={0.18} />
    </AbsoluteFill>
  );
};

// ---------- v4 scenes (Holmquist v4): line of years, dot-map route, client page, material board, blueprint ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const INOUT = Easing.bezier(0.45, 0, 0.4, 1);

// timeline: one dot per year lands on a line; the camera rides the tip, then eases back to show every dot at once.
// The count above it reads the dots; it turns terracotta when it lands (colour, never a glow)
const TimelineShot: React.FC<{shot: Extract<Shot, {kind: 'timeline'}>}> = ({shot}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const land = rel(shot.land);
  const n = shot.count, GAP = 118, L = (n - 1) * GAP, y = H * 0.53;
  // the tip starts slow and quickens, the way years do
  const prog = (fr: number) => interpolate(fr, [3, land], [0, 1], {...clamp, easing: Easing.bezier(0.55, 0, 0.8, 1)});
  const tip = prog(frame) * L;
  const reached = (i: number) => {
    for (let fr = 0; fr <= land; fr++) if (prog(fr) * L >= i * GAP - 1e-6) return fr;
    return land;
  };
  const back = interpolate(frame, [land + 3, land + 20], [0, 1], {...clamp, easing: EXPO_OUT});
  const camX = lerp(Math.max(W * 0.28, tip - W * 0.1), L / 2, back); // hold while the first dots land, then follow the tip
  const zoom = lerp(1, (W * 0.8) / L, back);
  const sx = (wx: number) => W / 2 + (wx - camX) * zoom;
  const count = Math.min(n, Math.floor((prog(Math.round(frame)) * L) / GAP + 1e-6) + 1); // whole frames: a digit must never blend with the next under motion blur
  const since = frame - land;
  const pop = since < 0 ? 1 : interpolate(since, [0, 3, 9], [1, 1.06, 1], clamp);
  const numColor = since < 0 ? T.paper : interpolateColors(since, [0, 6], [T.paper, T.light]);
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      {shot.pre && <div style={{position: 'absolute', top: H * 0.2, left: 0, right: 0, display: 'flex', justifyContent: 'center', color: T.paper, ...rise(frame - 1)}}><div style={TRACKED(40)}>{shot.pre}</div></div>}
      <div style={{position: 'absolute', top: H * 0.255, left: 0, right: 0, textAlign: 'center', fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: 330, lineHeight: 1, color: numColor, fontFeatureSettings: '"lnum" 1, "tnum" 1', transform: `scale(${pop})`, opacity: interpolate(frame, [2, 5], [0, 1], clamp)}}>{count}</div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={sx(0)} y1={y} x2={sx(L)} y2={y} stroke={T.paper} strokeOpacity={0.1} strokeWidth={2} />
        <line x1={sx(0)} y1={y} x2={sx(tip)} y2={y} stroke={T.paper} strokeOpacity={0.6} strokeWidth={3} />
        {Array.from({length: n}, (_, i) => {
          if (i * GAP > tip + 1e-6) return null;
          const big = (i + 1) % 5 === 0;
          const t = frame - reached(i);
          const s = interpolate(t, [0, 2, 7], [0.3, 1.45, 1], clamp);
          const r = (big ? 13 : 8.5) * lerp(1, 0.72, back) * s;
          return (
            <g key={i}>
              <circle cx={sx(i * GAP)} cy={y} r={r} fill={big ? T.light : T.paper} stroke={big ? T.paper : 'none'} strokeWidth={3} />
              {big && <text x={sx(i * GAP)} y={y + 60} textAnchor="middle" fill={T.paper} fillOpacity={0.6 * Math.min(1, t / 4)} style={{fontFamily: MONTSERRAT, fontSize: 24, letterSpacing: '0.12em'}}>{i + 1}</text>}
            </g>
          );
        })}
      </svg>
      {shot.post && <div style={{position: 'absolute', top: H * 0.6, left: 0, right: 0, display: 'flex', justifyContent: 'center', color: T.paper, ...rise(shot.postAt !== undefined ? frame - rel(shot.postAt) + 3 : -1)}}><div style={TRACKED(64, 0.5)}>{shot.post}</div></div>}
    </AbsoluteFill>
  );
};

// route: Natural Earth land as a halftone dot map on cream; a dotted terracotta line flies from stop to stop with the
// camera riding its tip (pulling out a little mid-leg, settling in on arrival); each stop gets a marker and a label
// only the land polygons near Europe: Antarctica (it wraps the pole) clips to the whole frame and inverts the fill
const LAND_ALL = feature(landTopo as any, (landTopo as any).objects.land) as any;
const landNear = (w: number, s: number, e: number, n: number) => ({
  type: 'Feature', properties: {},
  geometry: {type: 'MultiPolygon', coordinates: ((LAND_ALL.features ?? [LAND_ALL]) as any[]).flatMap((ft) => (ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.coordinates) as number[][][][]).filter((poly) => {
    const ring = poly[0], lons = ring.map((p) => p[0]), lats = ring.map((p) => p[1]);
    return Math.max(...lons) >= w && Math.min(...lons) <= e && Math.max(...lats) >= s && Math.min(...lats) <= n;
  })},
});
const routeBase = new Map<string, {proj: (p: [number, number]) => [number, number]; d: string}>();
const RouteShot: React.FC<{shot: Extract<Shot, {kind: 'route'}>}> = ({shot}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const key = JSON.stringify(shot.bounds);
  if (!routeBase.has(key)) {
    // d3 fits the scale and offset; the coastlines are then projected with plain Mercator maths (no spherical
    // clipping, which inverted the fill around Eurasia), longitudes past the antimeridian unwrapped, even-odd fill
    const fit = geoMercator().fitExtent([[40, 100], [W - 40, H * 0.8]], {type: 'MultiPoint', coordinates: shot.bounds} as any);
    const k = fit.scale(), [tx, ty] = fit.translate();
    const proj = ([lon, lat]: [number, number]): [number, number] => [tx + (k * lon * Math.PI) / 180, ty - k * Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360))];
    const [[w, s], [e, n]] = shot.bounds;
    const land = landNear(w - 25, s - 15, e + 25, n + 15);
    let d = '';
    for (const poly of land.geometry.coordinates)
      for (const ring of poly) {
        let last: [number, number] | null = null;
        let seg = '';
        const wraps = ring.some((pt) => pt[0] < -170) && ring.some((pt) => pt[0] > 170); // crosses the antimeridian
        for (const pt of ring) {
          const q = proj([wraps && pt[0] < -150 ? pt[0] + 360 : pt[0], pt[1]]);
          if (last && Math.abs(q[0] - last[0]) < 0.7 && Math.abs(q[1] - last[1]) < 0.7) continue;
          seg += `${seg ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
          last = q;
        }
        d += seg + 'Z';
      }
    routeBase.set(key, {proj, d});
  }
  const base = routeBase.get(key)!;
  const P = shot.stops.map((s) => base.proj([s.lon, s.lat]));
  // each leg: a gentle arc, sampled densely, then dots laid at an even spacing along it
  const SP = 13;
  const legs = P.slice(1).map((B, j) => {
    const A = P[j], k = j + 1;
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), bend = (k % 2 ? 1 : -1) * 0.18 * len;
    const C: [number, number] = [(A[0] + B[0]) / 2 - (dy / len) * bend, (A[1] + B[1]) / 2 + (dx / len) * bend];
    const pts: [number, number][] = Array.from({length: 121}, (_, i) => {
      const t = i / 120, u = 1 - t;
      return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]];
    });
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    const at = (d: number): [number, number] => {
      const i = Math.max(1, cum.findIndex((c) => c >= d));
      const t = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)];
    };
    const stop = shot.stops[k];
    const f1 = rel(stop.at), f0 = rel(stop.from ?? stop.at - 0.8);
    const p = interpolate(frame, [f0, f1], [0, 1], {...clamp, easing: INOUT});
    return {total, at, p, f0, f1, dots: Math.floor(total / SP)};
  });
  // camera: centre (map px) + zoom
  const Z = 1.75, DIP = 0.32;
  let c: [number, number] = P[0];
  let z = interpolate(frame, [0, legs[0]?.f0 ?? 30], [Z - 0.2, Z], clamp);
  legs.forEach((g, j) => {
    if (frame >= g.f0 && frame <= g.f1) {
      c = g.at(g.p * g.total);
      z = Z - DIP * Math.sin(Math.PI * g.p);
    } else if (frame > g.f1) {
      c = P[j + 1];
      z = Z;
    }
  });
  const last = legs[legs.length - 1];
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const all: [number, number] = [(Math.min(...xs) + Math.max(...xs)) / 2 + 60, (Math.min(...ys) + Math.max(...ys)) / 2];
  const zAll = Math.min((W * 0.62) / (Math.max(...xs) - Math.min(...xs)), (H * 0.52) / (Math.max(...ys) - Math.min(...ys)));
  const back = last ? interpolate(frame, [last.f1 + 5, last.f1 + 24], [0, 1], {...clamp, easing: EXPO_OUT}) : 0;
  c = [lerp(c[0], all[0], back), lerp(c[1], all[1], back)];
  z = lerp(z, zAll, back);
  const Y0 = H * 0.42;
  const sx = (p: [number, number]): [number, number] => [W / 2 + (p[0] - c[0]) * z, Y0 + (p[1] - c[1]) * z];
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="landDots" width={11} height={11} patternUnits="userSpaceOnUse">
            <rect width={11} height={11} fill={T.ink} fillOpacity={0.045} />
            <circle cx={5.5} cy={5.5} r={2.7} fill={T.ink} fillOpacity={0.4} />
          </pattern>
        </defs>
        <g transform={`translate(${W / 2} ${Y0}) scale(${z}) translate(${-c[0]} ${-c[1]})`}>
          <path d={base.d} fill="url(#landDots)" fillRule="evenodd" stroke={T.ink} strokeOpacity={0.14} strokeWidth={1.2 / z} />
        </g>
        {legs.map((g, j) =>
          Array.from({length: g.dots + 1}, (_, i) => {
            const d = i * SP;
            if (d > g.p * g.total) return null;
            const [x, y] = sx(g.at(d));
            return <circle key={`${j}-${i}`} cx={x} cy={y} r={4.2} fill={T.accent} />;
          }),
        )}
        {legs.map((g, j) => {
          if (g.p <= 0 || g.p >= 1) return null;
          const [x, y] = sx(g.at(g.p * g.total));
          return <circle key={`h${j}`} cx={x} cy={y} r={9} fill={T.accent} stroke={T.paper} strokeWidth={3} />;
        })}
        {shot.stops.map((s, i) => {
          const t = frame - rel(s.at);
          if (t < 0) return null;
          const [x, y] = sx(P[i]);
          const k = interpolate(t, [0, 3, 9], [0.2, 1.3, 1], clamp);
          return (
            <g key={`m${i}`}>
              <circle cx={x} cy={y} r={30 * interpolate(t, [0, 12], [0.4, 1], {...clamp, easing: EXPO_OUT})} fill="none" stroke={T.accent} strokeOpacity={interpolate(t, [0, 12], [0.9, 0.35], clamp)} strokeWidth={2} />
              <circle cx={x} cy={y} r={13 * k} fill={T.accent} stroke={T.paper} strokeWidth={4} />
            </g>
          );
        })}
      </svg>
      {/* the map fades into the page under the caption band, so the words sit on clean paper */}
      <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 70%, ${hexA(T.paper, 0.92)} 82%, ${T.paper} 100%)`}} />
      {shot.stops.map((s, i) => {
        const t = frame - rel(s.at);
        if (t < 0) return null;
        const [x, y] = sx(P[i]);
        return (
          <div key={`l${i}`} style={{position: 'absolute', ...(s.side === 'left' ? {right: W - x + 44, alignItems: 'flex-end'} : {left: x + 44, alignItems: 'flex-start'}), top: y, transform: 'translateY(-62%)', display: 'flex', flexDirection: 'column', gap: 20}}>
            <div style={{...TRACKED(22, 0.32), fontWeight: 600, color: T.accent, ...rise(t)}}>{s.sub}</div>
            <div style={{fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: 84, lineHeight: 1, letterSpacing: '-0.02em', color: T.ink, whiteSpace: 'nowrap', ...rise(t - 2)}}>{s.name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// clients (v5, "type windows"): each client's name set huge in the serif on espresso, one word per line, with a photo of
// their place showing through the letters. Each line rises through a slit as the name is said; the camera glides down
// from name to name, then pulls back to show all of them. v4's cream page of rows read as static and "too boring".
const ClientsShot: React.FC<{shot: Extract<Shot, {kind: 'clients'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const GAPB = 150, CY = H * 0.53;
  const blocks = shot.items.map((it) => {
    const lines = it.text.split(' ');
    const size = Math.min(400, (W * 0.86) / (Math.max(...lines.map((l) => l.length)) * 0.52));
    const pitch = size * 0.98, pad = size * 0.14; // line spacing; room above and below for the serif's caps and tails
    const nameH = lines.length * pitch + pad * 2;
    return {it, lines, size, pitch, pad, nameH, h: nameH + 64};
  });
  const TITLE = 300; // the title sits above the first name, in the same world, so it scrolls away with it
  const tops: number[] = [];
  blocks.reduce((y, b) => (tops.push(y), y + b.h + GAPB), TITLE);
  const total = tops[tops.length - 1] + blocks[blocks.length - 1].h;
  const centre = (k: number) => tops[k] + blocks[k].nameH / 2;
  const at = shot.items.map((it) => rel(it.at));
  // camera: the title and first name framed together, then an in-out glide to each next name as it is said (16 fr:
  // an expo-out glide jumped a third of the way in its first frame, too fast to read), then a pull back to all
  let camY = (centre(0) + H * 0.12) / 2 + 40;
  for (let k = 1; k < blocks.length; k++) camY = lerp(camY, centre(k), interpolate(frame, [at[k] - 9, at[k] + 7], [0, 1], {...clamp, easing: INOUT}));
  const back = interpolate(frame, [at[at.length - 1] + 14, at[at.length - 1] + 32], [0, 1], {...clamp, easing: INOUT});
  camY = lerp(camY, total / 2, back);
  const zoom = lerp(1, Math.min(1, (H * 0.74) / total), back);
  const drift = interpolate(frame, [0, len], [38, 62], clamp);
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      {/* Remotion waits for <Img>, not for CSS backgrounds: preload each photo so no frame renders with empty letters */}
      {shot.items.map((it, i) => <Img key={i} src={staticFile(it.src)} style={{position: 'absolute', width: 1, height: 1, opacity: 0}} />)}
      <AbsoluteFill style={{transform: `translateY(${CY - camY}px) scale(${zoom})`, transformOrigin: `50% ${camY}px`}}>
        <div style={{position: 'absolute', top: 90, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, color: T.paper, ...rise(frame - 1)}}>
          <div style={TRACKED(40)}>{shot.title}</div>
          <div style={{width: interpolate(frame, [4, 16], [0, 90], {...clamp, easing: EXPO_OUT}), height: 3, background: T.accent}} />
        </div>
        {blocks.map((b, k) => {
          const t = frame - at[k] + 3;
          if (t < 0) return null;
          return (
            <div key={k} style={{position: 'absolute', left: 0, top: tops[k], width: W, height: b.h}}>
              {b.lines.map((line, j) => {
                const lt = t - j * 3;
                const mTop = j * b.pitch, mH = b.pitch + b.pad * 2;
                const y = interpolate(lt, [0, 11], [mH, 0], {...clamp, easing: EXPO_OUT});
                return (
                  <div key={j} style={{position: 'absolute', left: 0, top: mTop, width: W, height: mH, overflow: 'hidden'}}>
                    <div
                      style={{
                        position: 'absolute', left: 0, top: -mTop, width: W, height: b.nameH, boxSizing: 'border-box', paddingTop: b.pad + j * b.pitch,
                        fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: b.size, lineHeight: `${b.pitch}px`, letterSpacing: '-0.02em', textAlign: 'center', whiteSpace: 'nowrap',
                        backgroundImage: `url(${staticFile(b.it.src)})`, backgroundSize: 'cover', backgroundPosition: `${drift}% ${100 - drift}%`,
                        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: `1.5px ${hexA(T.paper, 0.35)}`,
                        filter: 'brightness(1.18) saturate(1.05) contrast(1.06)', transform: `translateY(${y}px)`,
                      }}
                    >
                      {line}
                    </div>
                  </div>
                );
              })}
              <div style={{position: 'absolute', top: b.nameH + 8, left: 0, right: 0, display: 'flex', justifyContent: 'center', color: hexA(T.paper, 0.8), ...rise(t - 7)}}>
                <div style={TRACKED(26, 0.4)}>{b.it.sub}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// swatches (v5, "cut from her rooms"): a material board on cream. A `room` swatch starts as her room filling the top of
// the frame; it pushes in on the material, a square cut line draws around it, and on `at` the square lifts out and flies
// onto the board as the room fades (the same crop maths on screen and on the card, so the picture never jumps). Other
// swatches are set down by hand, sliding in from the side. v4's grid of cards popping in read as static.
const SLOTS = [
  {cx: 322, cy: 470, s: 440, r: -4},
  {cx: 742, cy: 556, s: 400, r: 3},
  {cx: 330, cy: 1012, s: 420, r: 2.5},
  {cx: 748, cy: 1062, s: 440, r: -3},
];
const SwatchesShot: React.FC<{shot: Extract<Shot, {kind: 'swatches'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const PH = H * 0.755, B = 14, LABH = 58, FLY = 13;
  const bz = interpolate(frame, [0, len], [1, 1.03], clamp); // the board's slow push
  const toBoard = (x: number, y: number) => [W / 2 + (x - W / 2) / bz, H / 2 + (y - H / 2) / bz];
  const cuts = shot.items.map((it) => rel(it.at));
  // when each room shows: the first at the start, later ones once the previous swatch has landed
  const shows = shot.items.map((it, i) => (i === 0 ? 0 : Math.min(cuts[i] - 12, cuts[i - 1] + FLY + 2)));
  const plate = (it: (typeof shot.items)[number], i: number) => {
    const dh = PH, dw = PH * it.ar >= W ? PH * it.ar : W, dhh = dw / it.ar; // cover the plate
    const ox = Math.min(0, Math.max(W - dw, W / 2 - it.x * dw)), oy = Math.min(0, Math.max(PH - dhh, PH / 2 - it.y * dhh));
    const mx = ox + it.x * dw, my = oy + it.y * dhh; // the material point on screen
    const k = interpolate(frame, [shows[i], cuts[i]], [1, 1.26], {...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1)});
    return {dw, dh: Math.max(dh, dhh), ox, oy, mx, my, k, side: (dw * k) / it.zoom};
  };
  // the square crop of a swatch at side `side` (identical on screen and on the board)
  const crop = (it: (typeof shot.items)[number], side: number) => {
    const iw = it.zoom * side, ih = iw / it.ar;
    return {iw, ih, left: Math.min(0, Math.max(side - iw, side / 2 - it.x * iw)), top: Math.min(0, Math.max(side - ih, side / 2 - it.y * ih))};
  };
  const live = shot.items.map((it, i) => it.room && frame >= shows[i] && frame < cuts[i] + 7);
  const inFlight = (i: number) => !!shot.items[i].room && frame >= cuts[i] && frame < cuts[i] + FLY + 1;
  const card = (i: number) => {
    const it = shot.items[i];
    const sl = SLOTS[i % SLOTS.length];
    const c = cuts[i];
    let cx: number, cy: number, side: number, rot: number, p: number;
    if (it.room) {
      if (frame < c) return null;
      const q = plate(it, i);
      const fly = interpolate(frame, [c, c + FLY], [0, 1], {...clamp, easing: EXPO_OUT});
      const [bx, by] = toBoard(q.mx, q.my);
      const lift = interpolate(frame, [c, c + 3, c + FLY], [1, 1.05, 1], clamp);
      cx = lerp(bx, sl.cx, fly); cy = lerp(by, sl.cy, fly);
      side = lerp(q.side / bz, sl.s, fly) * lift; rot = lerp(0, sl.r, fly); p = fly;
    } else {
      const t = frame - c + 7;
      if (t < 0) return null;
      p = interpolate(t, [0, 10], [0, 1], {...clamp, easing: EXPO_OUT});
      const fromLeft = i % 2 === 0;
      cx = lerp(fromLeft ? -sl.s * 0.8 : W + sl.s * 0.8, sl.cx, p); cy = lerp(sl.cy + 90, sl.cy, p);
      side = sl.s; rot = lerp(sl.r + (fromLeft ? -14 : 14), sl.r, p);
    }
    const cr = crop(it, side);
    const cardO = it.room ? p : 1; // a cut-out square grows its white card as it flies
    return (
      <div key={i} style={{position: 'absolute', left: cx - side / 2, top: cy - side / 2, width: side, height: side, transform: `rotate(${rot}deg)`}}>
        <div style={{position: 'absolute', left: -B, top: -B, width: side + 2 * B, height: side + B + LABH, background: '#FFFDF9', opacity: cardO,
          boxShadow: `0 ${lerp(6, 20, p)}px ${lerp(16, 42, p)}px rgba(60,40,20,${lerp(0.35, 0.22, p)})`}} />
        <div style={{position: 'absolute', left: 0, top: side, width: side, height: LABH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: T.ink, opacity: cardO}}>
          <div style={{...TRACKED(20, 0.3), fontWeight: 600}}>{it.label}</div>
          <div style={{...TRACKED(20, 0.2), color: T.accent}}>{String(i + 1).padStart(2, '0')}</div>
        </div>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <Img src={staticFile(it.src)} style={{position: 'absolute', left: cr.left, top: cr.top, width: cr.iw, height: cr.ih, maxWidth: 'none', filter: 'saturate(0.95) contrast(1.05)'}} />
        </div>
      </div>
    );
  };
  // the rooms: drawn over the board until their swatch is cut out, then they fade
  const rooms = shot.items.map((it, i) => {
    if (!live[i]) return null;
    const q = plate(it, i), c = cuts[i];
    const inP = i === 0 ? 1 : interpolate(frame, [shows[i], shows[i] + 9], [0, 1], {...clamp, easing: EXPO_OUT});
    const fade = interpolate(frame, [c, c + 6], [1, 0], clamp);
    const line = frame >= c ? 0 : interpolate(frame, [c - 11, c - 2], [0, 1], {...clamp, easing: QUICK_OUT}); // the line leaves with the square
    const dim = interpolate(frame, [c - 9, c - 1, c, c + 4], [0, 0.3, 0.3, 0], clamp);
    const sd = q.side;
    return (
      <AbsoluteFill key={`r${i}`} style={{opacity: fade, transform: `translateX(${(1 - inP) * W}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: PH, overflow: 'hidden', background: T.black}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: PH, transform: `scale(${q.k})`, transformOrigin: `${q.mx}px ${q.my}px`}}>
            <Img src={staticFile(it.src)} style={{position: 'absolute', left: q.ox, top: q.oy, width: q.dw, height: q.dw / it.ar, maxWidth: 'none', filter: 'saturate(0.95) contrast(1.05)'}} />
          </div>
          {/* the cut: the room darkens around a square that draws on in white */}
          <div style={{position: 'absolute', left: q.mx - sd / 2, top: q.my - sd / 2, width: sd, height: sd, boxShadow: `0 0 0 3000px rgba(16,10,7,${dim})`}} />
          <svg width={W} height={PH} style={{position: 'absolute', inset: 0}}>
            <rect x={q.mx - sd / 2} y={q.my - sd / 2} width={sd} height={sd} fill="none" stroke="#FFFDF9" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - line} />
          </svg>
        </div>
      </AbsoluteFill>
    );
  });
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      {shot.items.map((it, i) => it.room && <Img key={`p${i}`} src={staticFile(it.src)} style={{position: 'absolute', width: 1, height: 1, opacity: 0}} />)}
      {/* the board (a swatch in flight is drawn again above the rooms, after them) */}
      <AbsoluteFill style={{transform: `scale(${bz})`}}>{shot.items.map((it, i) => (inFlight(i) ? null : card(i)))}</AbsoluteFill>
      {rooms}
      <AbsoluteFill style={{transform: `scale(${bz})`}}>{shot.items.map((it, i) => (inFlight(i) ? card(i) : null))}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// blueprint: plans drawn in centimetres. Each primitive draws on from `at` (frame) over `dur` frames; dash = a dashed
// line that fades in instead (hidden edges, the rug); hatch = wall fill; rot = [deg, cx, cy]
type BPLine = {d: string; at: number; dur?: number; w?: number; o?: number; dash?: string; hatch?: boolean; rot?: [number, number, number]};
type BPText = {x: number; y: number; text: string; at: number; size?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'};
const R = (x: number, y: number, w: number, h: number) => `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
const O = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
const S2 = (x1: number, y1: number, x2: number, y2: number) => `M ${x1} ${y1} L ${x2} ${y2}`;
const tick = (x: number, y: number) => S2(x - 7, y + 7, x + 7, y - 7);
// Higuerón living room, from her photo: sliding window wall at the top (terrace beyond), full glass wall on the left,
// slatted TV wall with a long low console on the right; sofa under the window, two offset square coffee tables, two
// ottomans, two sling armchairs with a side table, a floor lamp, the rug; a round glass dining table bottom right
const HIGUERON: {lines: BPLine[]; texts: BPText[]; box: [number, number, number, number]} = {
  box: [-110, -120, 740, 690], // x0, y0, x1, y1 in cm: what the camera frames when pulled back
  lines: [
    // walls (outline draws, hatch fills after)
    {d: R(-20, -20, 150, 20), at: 4, hatch: true, w: 2.6},
    {d: R(330, -20, 310, 20), at: 6, hatch: true, w: 2.6},
    {d: R(620, 0, 20, 660), at: 8, hatch: true, w: 2.6, dur: 14},
    {d: R(130, 640, 490, 20), at: 10, hatch: true, w: 2.6, dur: 12},
    {d: R(0, 640, 40, 20), at: 12, hatch: true, w: 2.6},
    {d: R(-20, 470, 20, 190), at: 12, hatch: true, w: 2.6},
    {d: R(-20, 0, 20, 30), at: 14, hatch: true, w: 2.6},
    // openings: sliding window panes + sills, glass wall, door leaf and swing
    {d: S2(130, -20, 330, -20), at: 16, w: 1.2},
    {d: S2(130, 0, 330, 0), at: 16, w: 1.2},
    {d: R(130, -15, 105, 5), at: 18, w: 1.6},
    {d: R(225, -9, 105, 5), at: 20, w: 1.6},
    {d: S2(-14, 30, -14, 470), at: 17, w: 1.4, dur: 12},
    {d: S2(-6, 30, -6, 470), at: 19, w: 1.4, dur: 12},
    {d: S2(-20, 250, 0, 250), at: 24, w: 1.4},
    {d: S2(40, 640, 40, 550), at: 22, w: 1.8},
    {d: 'M 40 550 A 90 90 0 0 1 130 640', at: 26, w: 1.1, dash: '6 5'},
    // dimension lines
    {d: S2(-20, -70, 640, -70), at: 26, w: 1.1, dur: 12},
    {d: S2(-20, -30, -20, -82), at: 26, w: 1.1},
    {d: S2(640, -30, 640, -82), at: 28, w: 1.1},
    {d: tick(-20, -70), at: 34, w: 1.8, dur: 4},
    {d: tick(640, -70), at: 36, w: 1.8, dur: 4},
    {d: S2(-70, -20, -70, 660), at: 28, w: 1.1, dur: 12},
    {d: S2(-30, -20, -82, -20), at: 28, w: 1.1},
    {d: S2(-30, 660, -82, 660), at: 30, w: 1.1},
    {d: tick(-70, -20), at: 36, w: 1.8, dur: 4},
    {d: tick(-70, 660), at: 38, w: 1.8, dur: 4},
    {d: S2(130, 30, 330, 30), at: 32, w: 1, dur: 8},
    {d: tick(130, 30), at: 38, w: 1.6, dur: 4},
    {d: tick(330, 30), at: 39, w: 1.6, dur: 4},
    // sofa: frame, back, arms, cushions, pillows
    {d: R(170, 80, 240, 100), at: 30, w: 2.2},
    {d: S2(170, 100, 410, 100), at: 33, w: 1.4},
    {d: S2(192, 100, 192, 180), at: 34, w: 1.4},
    {d: S2(388, 100, 388, 180), at: 34, w: 1.4},
    {d: S2(290, 100, 290, 176), at: 36, w: 1.2},
    ...[196, 244, 292, 340].map((x, i): BPLine => ({d: R(x, 104, 44, 15), at: 37 + i, w: 1.1, dur: 6})),
    // coffee tables, plinths as hidden lines
    {d: R(200, 235, 100, 100), at: 38, w: 2},
    {d: R(300, 205, 100, 100), at: 40, w: 2},
    {d: R(214, 249, 72, 72), at: 46, w: 1, dash: '5 4'},
    {d: R(314, 219, 72, 72), at: 47, w: 1, dash: '5 4'},
    // ottomans
    {d: R(225, 380, 120, 90), at: 42, w: 2},
    {d: R(233, 388, 104, 74), at: 46, w: 1.1},
    {d: R(430, 300, 120, 85), at: 44, w: 2},
    {d: R(438, 308, 104, 69), at: 48, w: 1.1},
    // sling armchairs, turned toward the room, with a side table between them
    {d: R(30, 150, 85, 85), at: 46, w: 2, rot: [12, 72, 192]},
    {d: 'M 42 168 Q 72 205 103 168', at: 50, w: 1.2, rot: [12, 72, 192]},
    {d: R(30, 300, 85, 85), at: 48, w: 2, rot: [12, 72, 342]},
    {d: 'M 42 318 Q 72 355 103 318', at: 52, w: 1.2, rot: [12, 72, 342]},
    {d: R(42, 250, 38, 38), at: 52, w: 1.6},
    // floor lamp
    {d: O(55, 58, 22), at: 50, w: 1.6},
    {d: O(55, 58, 5), at: 54, w: 1.2},
    {d: S2(30, 58, 80, 58), at: 54, w: 0.9},
    {d: S2(55, 33, 55, 83), at: 54, w: 0.9},
    // console with drawers, TV, slatted wall
    {d: R(560, 110, 50, 390), at: 52, w: 2, dur: 12},
    ...[207, 305, 402].map((y, i): BPLine => ({d: S2(560, y, 610, y), at: 58 + i, w: 1.1, dur: 5})),
    {d: R(606, 215, 5, 175), at: 60, w: 1.6},
    {d: S2(612, 20, 612, 630), at: 54, w: 1.1, dur: 14},
    ...Array.from({length: 51}, (_, i): BPLine => ({d: S2(612, 25 + i * 12, 620, 25 + i * 12), at: 56 + i * 0.25, w: 1, dur: 3})),
    // rug (dashed), dining table (glass: double circle) and two chairs
    {d: R(150, 195, 330, 330), at: 58, w: 1.1, dash: '10 7', dur: 10},
    {d: O(515, 565, 55), at: 58, w: 2},
    {d: O(515, 565, 50), at: 61, w: 1},
    {d: R(495, 470, 40, 36), at: 62, w: 1.6},
    {d: R(420, 548, 36, 40), at: 63, w: 1.6},
    // north arrow
    {d: O(705, -60, 24), at: 60, w: 1.2},
    {d: 'M 705 -82 L 694 -48 L 705 -56 L 716 -48 Z', at: 63, w: 1.4},
  ],
  texts: [
    {x: 310, y: -84, text: '6.60', at: 40},
    {x: -84, y: 320, text: '6.80', at: 42, rot: -90},
    {x: 230, y: 24, text: '2.00', at: 42, size: 13},
    {x: 230, y: -38, text: 'TERRACE', at: 46, size: 13},
    {x: 290, y: 600, text: 'LIVING', at: 64, size: 16},
    {x: 705, y: -96, text: 'N', at: 64, size: 15},
  ],
};
const PLANS = {higueron: HIGUERON};
const BP_BG = 'radial-gradient(ellipse 95% 70% at 50% 40%, #24497A 0%, #1B3961 55%, #132A49 100%)';
const BP_LINE = '#EAF2FB';

const BlueprintShot: React.FC<{shot: Extract<Shot, {kind: 'blueprint'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const plan = PLANS[shot.plan];
  const reveal = f(shot.reveal) - f(shot.at);
  const [bx0, by0, bx1, by1] = plan.box;
  const S = (W * 0.98) / (bx1 - bx0); // px per cm when pulled back
  // camera: opens close on the window wall where the drawing starts, eases back to the whole sheet as it fills
  const back = interpolate(frame, [0, reveal - 4], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const z = lerp(1.32, 1, back);
  const cx = lerp(200, (bx0 + bx1) / 2, back), cy = lerp(120, (by0 + by1) / 2, back);
  const Y0 = H * 0.43;
  const wipe = interpolate(frame, [reveal, reveal + 16], [0, 1], {...clamp, easing: INOUT});
  const edge = wipe * 108 - 4;
  const title = (shot.title ?? '').toUpperCase();
  const typed = Math.floor(interpolate(frame, [6, 6 + title.length * 0.7], [0, title.length], clamp));
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="bpGrid" width={60} height={60} patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={BP_LINE} strokeOpacity={0.07} strokeWidth={1} />
          </pattern>
          <pattern id="bpHatch" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={7} stroke={BP_LINE} strokeOpacity={0.7} strokeWidth={1.1 / S} />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#bpGrid)" opacity={interpolate(frame, [0, 8], [0, 1], clamp)} />
        <rect x={40} y={40} width={W - 80} height={H - 80} fill="none" stroke={BP_LINE} strokeOpacity={0.55} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(frame, [0, 16], [0, 1], {...clamp, easing: QUICK_OUT})} />
        <line x1={40} y1={250} x2={W - 40} y2={250} stroke={BP_LINE} strokeOpacity={0.45} strokeWidth={1.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(frame, [4, 18], [0, 1], {...clamp, easing: QUICK_OUT})} />
        <g transform={`translate(${W / 2} ${Y0}) scale(${S * z}) translate(${-cx} ${-cy})`}>
          {plan.lines.map((p, i) => {
            const t = interpolate(frame, [p.at, p.at + (p.dur ?? 9)], [0, 1], {...clamp, easing: QUICK_OUT});
            if (t <= 0) return null;
            const stroke = {fill: 'none', stroke: BP_LINE, strokeWidth: (p.w ?? 1.8) / S, strokeOpacity: p.o ?? 0.92, strokeLinejoin: 'miter' as const};
            return (
              <g key={i} transform={p.rot ? `rotate(${p.rot[0]} ${p.rot[1]} ${p.rot[2]})` : undefined}>
                {p.hatch && <path d={p.d} fill="url(#bpHatch)" opacity={interpolate(frame, [p.at + 8, p.at + 18], [0, 1], clamp)} />}
                {p.dash ? <path d={p.d} {...stroke} strokeDasharray={p.dash} opacity={t} /> : <path d={p.d} {...stroke} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />}
              </g>
            );
          })}
          {plan.texts.map((x, i) => (
            <text key={`t${i}`} x={x.x} y={x.y} textAnchor={x.anchor ?? 'middle'} transform={x.rot ? `rotate(${x.rot} ${x.x} ${x.y})` : undefined} fill={BP_LINE}
              opacity={interpolate(frame, [x.at, x.at + 6], [0, 0.9], clamp)} style={{fontFamily: MONTSERRAT, fontWeight: 600, fontSize: x.size ?? 15, letterSpacing: '0.18em'}}>
              {x.text}
            </text>
          ))}
        </g>
      </svg>
      {/* title block: the sheet's name types on top left, the scale sits top right */}
      <div style={{position: 'absolute', top: 128, left: 84, color: BP_LINE, ...TRACKED(26, 0.3), fontWeight: 600}}>{title.slice(0, typed)}</div>
      <div style={{position: 'absolute', top: 132, right: 84, color: BP_LINE, ...TRACKED(20, 0.3), opacity: interpolate(frame, [14, 20], [0, 0.75], clamp)}}>Plan · 1:50</div>
      {wipe > 0 && (
        <AbsoluteFill style={{WebkitMaskImage: `linear-gradient(to right, #000 ${edge - 3}%, transparent ${edge + 1}%)`, maskImage: `linear-gradient(to right, #000 ${edge - 3}%, transparent ${edge + 1}%)`}}>
          <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`, transform: `scale(${interpolate(frame, [reveal, len], [1.06, 1.1], clamp)})`, filter: T.grade}} />
          <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}8C 58%, ${T.black}B3 78%, ${T.black}CC 100%)`}} />
        </AbsoluteFill>
      )}
      {wipe > 0 && wipe < 1 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `${edge - 1}%`, width: 3, background: BP_LINE, opacity: 0.55}} />}
    </AbsoluteFill>
  );
};

// Motion blur, as the references' After Effects renders have it (180° shutter: V09 whips, V10 pans, V23 card slides).
// The shot is drawn `samples` times across half a frame, centred on this frame, and averaged. The samples are clamped to
// the shot, so a hard cut never ghosts the outgoing shot. Only the shot kinds that move get it (it costs a render per sample).
// The average is a running one with normal blending (sample k at opacity 1/k over the ones before), never a sum of
// 1/n-opacity copies: summing rounds every copy to 8 bits, which banded smooth gradients and white walls purple and green
// (Holmquist v5). With a running average, pixels that are the same in every sample come out exactly unchanged.
const BLUR_KINDS = new Set<Shot['kind']>(['timeline', 'route', 'blueprint', 'prints', 'clients', 'swatches', 'keys', 'door', 'keycut']);
const ground = (shot: Shot, T: ReturnType<typeof useTheme>): string => {
  switch (shot.kind) {
    case 'timeline': return `radial-gradient(ellipse 90% 60% at 50% 50%, #241811 0%, ${T.black} 75%)`;
    case 'route': return `radial-gradient(ellipse 90% 70% at 40% 30%, #ffffff55 0%, transparent 60%), ${T.paper}`;
    case 'blueprint': return BP_BG;
    case 'prints': return shot.surface === 'table' ? `radial-gradient(ellipse 80% 48% at 50% 42%, #3B2A1F 0%, #2A1D15 45%, ${T.black} 85%)` : T.black;
    case 'clients': return `radial-gradient(ellipse 95% 65% at 50% 45%, #2A1D15 0%, ${T.black} 78%)`;
    case 'swatches': return T.paper;
    case 'keys': return `radial-gradient(ellipse 85% 55% at 35% 22%, #ffffff 0%, transparent 65%), linear-gradient(to bottom, ${T.paper}, #E4E1DA)`;
    case 'keycut': case 'keyhole': return `radial-gradient(ellipse 90% 60% at 50% 46%, #23264A 0%, ${T.black} 78%)`;
    default: return T.black;
  }
};
const useGround = (shot: Shot) => ground(shot, useTheme());
const MotionBlur: React.FC<{len: number; samples?: number; children: React.ReactNode}> = ({len, samples = 12, children}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({length: samples}, (_, i) => {
        const at = Math.min(len - 0.001, Math.max(0, frame + 0.5 * (i / (samples - 1) - 0.5)));
        return (
          <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}>
            <Freeze frame={at}>{children}</Freeze>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

const Picture: React.FC = () => {
  const frame = useCurrentFrame();
  const {shots: SHOTS, duration: DURATION} = useEdit();
  // opening zoom-out 115 % -> 100 % over 12 frames, expo ease-out
  const z = interpolate(frame, [0, 12], [1.15, 1], {...clamp, easing: EXPO_OUT});
  return (
    <AbsoluteFill style={{transform: `scale(${z})`}}>
      {SHOTS.map((s, i) => {
        const from = f(s.at);
        const to = i + 1 < SHOTS.length ? f(SHOTS[i + 1].at) : DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            {BLUR_KINDS.has(s.kind) ? (
              <MotionBlur len={to - from} samples={s.kind === 'clients' ? 16 : 12}>
                <ShotView shot={s} len={to - from} />
              </MotionBlur>
            ) : (
              <ShotView shot={s} len={to - from} />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- captions ----------
const shotAt = (shots: Shot[], sec: number) => [...shots].reverse().find((s) => s.at <= sec + 1e-6)!;

const SMALL = 50; // px at 1080 w -> cap height ≈ 36 px ≈ 3.3 % of width
const heroSize = (text: string, voice: Group['voice']) => {
  const em = voice === 'serif' ? 0.47 : 0.56; // average glyph width per em
  return Math.min(168, (0.66 * W) / (text.length * em)); // word width ≤ ~66 % of frame
};

// small word: appears in place on its spoken word, grey -> white in 3 fr, no movement (references: V19, V18, V15)
const SmallWord: React.FC<{w: string; at: number; color: string}> = ({w, at, color}) => {
  const frame = useCurrentFrame();
  const o = frame < at ? 0 : interpolate(frame, [at, at + 3], [0.45, 1], {...clamp, easing: QUICK_OUT});
  return <span style={{opacity: o, color, marginRight: '0.26em'}}>{w}</span>;
};

const Caption: React.FC<{g: Group; next?: Group; idx: number}> = ({g}) => {
  const frame = useCurrentFrame();
  const {words: WORDS, shots, texture} = useEdit();
  const T = useTheme();
  const startSec = WORDS[g.from].s;
  const shot = shotAt(shots, startSec);
  const onPaper = isLight(shot);
  const ink = onPaper ? T.ink : C.white;
  const words = WORDS.slice(g.from, g.to + 1).map((w, k) => ({...w, i: g.from + k}));
  const lead = words.filter((w) => w.i < g.hero[0]);
  const heroW = words.filter((w) => w.i >= g.hero[0] && w.i <= g.hero[1]);
  const tail = words.filter((w) => w.i > g.hero[1]);
  const heroText = heroW.map((w) => w.w).join(' ');
  const heroAt = f(heroW[0].s) - 3; // hero leads the voice by 3 frames
  const size = heroSize(heroText, g.voice);

  const t = frame - heroAt;
  // hero entrance, house rule: rise 60 px -> 0 over 8 fr, opacity 50 -> 100 % over 4 fr, expo-out.
  // A boxed hero rises the same way; its blue box wipes in behind it.
  const heroY = t < 0 ? 0 : interpolate(t, [0, 8], [60, 0], {...clamp, easing: EXPO_OUT});
  const heroO = t < 0 ? 0 : interpolate(t, [0, 4], [0.5, 1], {...clamp, easing: EXPO_OUT});
  // ...and it arrives soft and sharpens, like the references' serif heroes (V01 A1: frame 1 heavily blurred, frame 2
  // nearly sharp, frame 3 settled). Without it the rise read as a hard-edged slide.
  const heroBlur = t < 0 ? 0 : interpolate(t, [0, 5], [12, 0], {...clamp, easing: QUICK_OUT});
  // marker box: thin bar -> full width over 10 frames, expo ease-out
  const boxP = interpolate(t, [0, 1, 11], [0, 0.04, 1], {...clamp, easing: EXPO_OUT});

  // on a blue card the marker box flips: white box, blue type (V19 card)
  const onBlue = shot.kind === 'blue';
  const boxBg = onBlue ? C.white : T.accent;
  const heroColor = onPaper && g.voice === 'serif' ? T.paperHero ?? T.accent : g.voice === 'box' ? (onBlue ? T.accent : C.white) : ink;
  // captions sit on the chest band; on cards just above centre; on full-screen 2D graphics they move to the top
  const centerY = shot.captionY ?? (shot.kind === 'anim2d' ? 0.2 : shot.kind === 'paper' || shot.kind === 'blue' ? 0.47 : 0.6);
  // glow hero: blurs in from 16 px with a soft halo in the theme's light accent, no rise
  const glowBlur = g.glow ? interpolate(t, [0, 10], [16, 0], {...clamp, easing: QUICK_OUT}) : 0;
  const glowShadow = g.glow ? `0 0 ${interpolate(t, [0, 16], [48, 26], clamp)}px ${T.light}CC, 0 0 90px ${T.accent}88` : undefined;

  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{position: 'absolute', top: centerY * H, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: W - 140}}>
        {/* lead line: tucked into the hero's ascender zone (negative leading) */}
        {lead.length > 0 && (
          <div style={{fontFamily: INTER, fontWeight: 500, fontSize: SMALL, lineHeight: 1, alignSelf: 'flex-start', marginLeft: '0.2em', marginBottom: -size * 0.16, whiteSpace: 'nowrap', position: 'relative', zIndex: 2}}>
            {lead.map((w) => (
              <SmallWord key={w.i} w={w.w} at={f(w.s)} color={ink} />
            ))}
          </div>
        )}
        <div style={{position: 'relative', opacity: g.glow ? (t < 0 ? 0 : interpolate(t, [0, 8], [0, 1], clamp)) : heroO, transform: `translateY(${g.glow ? 0 : heroY}px)`, whiteSpace: 'nowrap', filter: (g.glow ? glowBlur : heroBlur) > 0.1 ? `blur(${g.glow ? glowBlur : heroBlur}px)` : undefined}}>
          {g.voice === 'box' && (
            <div style={{position: 'absolute', left: -18, top: size * 0.3, height: size * 0.82, width: `calc(${boxP * 100}% + 36px)`, overflow: 'hidden',
              background: onBlue ? boxBg : `linear-gradient(160deg, ${T.light} 0%, ${T.accent} 50%, ${T.dark} 100%)`}}>
              {/* printed-ink texture: fine grain + coarse mottling, so the blue is never a flat fill */}
              <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: texture === 'clean' || texture === 'grain' ? 0.25 : 0.55}}>
                <filter id="boxInk"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
                <rect width="100%" height="100%" filter="url(#boxInk)" />
              </svg>
              {texture !== 'clean' && texture !== 'grain' && (
                <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: 0.5}}>
                  <filter id="boxMottle"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed={9} /><feColorMatrix type="saturate" values="0" /></filter>
                  <rect width="100%" height="100%" filter="url(#boxMottle)" />
                </svg>
              )}
            </div>
          )}
          <span
            style={{
              position: 'relative',
              fontFamily: g.voice === 'serif' ? PLAYFAIR : INTER,
              fontStyle: g.voice === 'serif' ? 'italic' : 'normal',
              fontWeight: g.voice === 'serif' ? 700 : 800,
              fontSize: size,
              letterSpacing: g.voice === 'serif' ? '-0.02em' : '-0.04em',
              lineHeight: 1.05,
              color: heroColor,
              textShadow: glowShadow,
            }}
          >
            {heroText}
          </span>
        </div>
        {tail.length > 0 && (
          <div style={{fontFamily: INTER, fontWeight: 500, fontSize: SMALL, lineHeight: 1, alignSelf: 'flex-end', marginTop: -size * 0.04, whiteSpace: 'nowrap'}}>
            {tail.map((w) => (
              <SmallWord key={w.i} w={w.w} at={f(w.s)} color={ink} />
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const {groups: GROUPS, words: WORDS, duration: DURATION} = useEdit();
  return (
  <>
    {GROUPS.map((g, i) => {
      if (g.hide) return null; // the shot sets these words itself
      const next = GROUPS[i + 1];
      const heroIn = f(WORDS[g.hero[0]].s) - 3;
      const from = Math.min(f(WORDS[g.from].s), heroIn);
      // group clears in one frame, 3 frames before the next phrase starts (or at the end)
      const to = next ? Math.min(f(WORDS[next.from].s), f(WORDS[next.hero[0]].s) - 3) - 3 : DURATION;
      return (
        <Sequence key={i} from={0} durationInFrames={DURATION} layout="none">
          {/* render only while the group is live; absolute frames keep word timing exact */}
          <Live from={from} to={to}>
            <Caption g={g} next={next} idx={i} />
          </Live>
        </Sequence>
      );
    })}
  </>
  );
};

const Live: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const {flashes: FLASHES} = useEdit();
  // 4-frame white flash centred on the cut: 2 frames up, 2 frames down
  const o = Math.max(0, ...FLASHES.map((s) => interpolate(frame, [f(s) - 2, f(s), f(s) + 2], [0, 1, 0], clamp)));
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

// whole-frame texture, on top of picture AND type: fine film grain + coarse grain + soft vignette.
// On a paper card the black edge turned the cream grey and dirty, so there it is a faint warm edge instead.
const Texture: React.FC = () => {
  const frame = useCurrentFrame();
  const {shots, texture} = useEdit();
  const film = texture === 'film'; // film look: grain roughly half as strong again
  const grainy = texture === 'grain'; // grain: clean + a stronger fine grain and a soft matte
  const clean = texture === 'clean' || grainy; // clean: one faint fine grain, a lighter edge, nothing else
  const onPaper = isLight(shotAt(shots, frame / FPS));
  const edge = onPaper ? 'transparent 65%, rgba(60,40,20,0.1) 100%' : `transparent 55%, rgba(0,0,0,${clean ? 0.32 : 0.45}) 100%`;
  return (
    <>
      {/* 'grain' on a cream page: smooth uneven light, as on a photographed card (brightest upper left, a warm falloff to the
          corners). Only a smooth gradient: the still paper sheet that v5 laid under the graphics (mottle and a fine static
          tooth) read as "dirt and dust" and was removed. */}
      {grainy && onPaper && (
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', background: 'radial-gradient(ellipse 105% 75% at 38% 30%, #ffffff 0%, #fdfaf5 35%, #ecdfce 100%)'}} />
      )}
      {/* soft matte: the darkest blacks lift to a warm near-black, like a film print */}
      {grainy && <AbsoluteFill style={{background: '#1C140F', mixBlendMode: 'lighten', pointerEvents: 'none'}} />}
      <Grain opacity={grainy ? (onPaper ? 0.34 : 0.28) : clean ? 0.1 : film ? 0.24 : 0.16} top />
      <Grain opacity={film ? 0.13 : 0.08} coarse top />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 75% at 50% 45%, ${edge})`, pointerEvents: 'none'}} />
    </>
  );
};

// optional fade to black over the last N frames (ending rule: 7-27 fr)
const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const {fadeOut, duration} = useEdit();
  if (!fadeOut) return null;
  const o = interpolate(frame, [duration - fadeOut, duration - 1], [0, 1], clamp);
  return o > 0 ? <AbsoluteFill style={{background: '#000', opacity: o}} /> : null;
};

// music bed (fades in over 10 fr, out with the picture) + one-shot sound effects
const Sound: React.FC = () => {
  const {music, sfx, duration, fadeOut, gain = 1} = useEdit();
  const out = fadeOut ?? 15;
  return (
    <>
      {music && (
        <Audio
          src={staticFile(music.src)}
          loop={music.loop}
          volume={(fr) => gain * music.volume * interpolate(fr, [0, 10, duration - out, duration - 1], [0, 1, 1, 0], clamp)}
        />
      )}
      {(sfx ?? []).map((x, i) => (
        <Sequence key={i} from={Math.max(0, f(x.at))} layout="none">
          <Audio src={staticFile(x.src)} volume={gain * x.volume} />
        </Sequence>
      ))}
    </>
  );
};

// end signature: brand name in the client's own type (wide-tracked uppercase), appears in place on the last shot
const Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const {signature, shots} = useEdit();
  const T = useTheme();
  if (!signature) return null;
  const last = shots[shots.length - 1];
  const at = signature.at !== undefined ? f(signature.at) : f(last.at) + 6;
  if (frame < at) return null;
  const o = interpolate(frame, [at, at + 8], [0, 1], {...clamp, easing: QUICK_OUT});
  const ink = isLight(last) ? T.ink : C.white;
  return (
    <AbsoluteFill style={{alignItems: 'center', opacity: o}}>
      <div style={{position: 'absolute', top: H * 0.8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, color: ink, fontFamily: MONTSERRAT, fontWeight: 400, textTransform: 'uppercase'}}>
        <div style={{width: 64, height: 2, background: T.accent}} />
        <div style={{fontSize: 40, letterSpacing: '0.32em', marginRight: '-0.32em'}}>{signature.title}</div>
        <div style={{fontSize: 22, letterSpacing: '0.3em', marginRight: '-0.3em', opacity: 0.7}}>{signature.sub}</div>
        {signature.url && (
          <div style={{fontSize: 30, letterSpacing: '0.08em', textTransform: 'none', marginTop: 10, opacity: interpolate(frame, [at + 8, at + 16], [0, 1], clamp)}}>{signature.url}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// muted = picture only (the side-by-side option previews play the sound of one version)
export const Reel: React.FC<{edit: Edit; muted?: boolean}> = ({edit, muted}) => (
  <EditCtx.Provider value={edit}>
    <AbsoluteFill style={{background: (edit.theme ?? BLUE).black}}>
      <Picture />
      <Captions />
      <Stamps />
      <Signature />
      <Texture />
      {edit.texture === 'film' && <FilmTexture />}{/* 'clean' skips the dust, hairs, fibre and light leak */}
      <Flashes />
      <FadeOut />
      {!muted && edit.audio && <Audio src={staticFile(edit.audio)} volume={edit.gain ?? 1} />}
      {!muted && <Sound />}
    </AbsoluteFill>
  </EditCtx.Provider>
);

// ---------- "The key" scenes (Luxury Residence, 2026-12-04) ----------
// A brass key drawn in code, lying along +x: bow (ring) at the left, collar, shaft, and a bit hanging under the tip.
// cut[i] 0-1 = how far tooth i has been cut into the bit (0 = a blank). Local size about 600 x 230.
const KEY_DEPTH = [46, 22, 58, 30, 52, 18, 40];
const brassStops = (T: ReturnType<typeof useTheme>, id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#EFE6D2" />
    <stop offset="0.35" stopColor={T.light} />
    <stop offset="0.7" stopColor={T.accent} />
    <stop offset="1" stopColor={T.dark} />
  </linearGradient>
);
const KeyArt: React.FC<{cut?: number[]; id: string}> = ({cut = KEY_DEPTH.map(() => 1), id}) => {
  const T = useTheme();
  const bx0 = 380, bw = 30, bot = 118;
  let bit = `M ${bx0} 17 L ${bx0} ${bot}`;
  KEY_DEPTH.forEach((d, i) => {
    const x = bx0 + i * bw, c = Math.max(0, Math.min(1, cut[i] ?? 0)) * d;
    bit += ` L ${x + 2} ${bot} L ${x + 15} ${bot - c} L ${x + 28} ${bot}`;
  });
  bit += ` L ${bx0 + 7 * bw} ${bot} L ${bx0 + 7 * bw} 17 Z`;
  return (
    <svg width={620} height={240} viewBox="-10 -110 620 240" style={{overflow: 'visible'}}>
      <defs>{brassStops(T, id)}</defs>
      <g fill={`url(#${id})`} stroke={T.dark} strokeWidth={2}>
        <path fillRule="evenodd" d="M 8 0 a 92 80 0 1 0 184 0 a 92 80 0 1 0 -184 0 Z M 52 0 a 48 40 0 1 0 96 0 a 48 40 0 1 0 -96 0 Z" />
        <rect x={186} y={-30} width={34} height={60} rx={8} />
        <rect x={216} y={-17} width={380} height={34} rx={6} />
        <path d={bit} />
      </g>
      <path d="M 30 -40 a 80 70 0 0 1 120 -18" fill="none" stroke="#FFF8E8" strokeOpacity={0.45} strokeWidth={5} strokeLinecap="round" />
      <line x1={230} y1={-8} x2={584} y2={-8} stroke="#FFF8E8" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
};

// door: navy double door, champagne mouldings, brass pulls and a keyhole escutcheon on the right leaf
const DoorShot: React.FC<{shot: Extract<Shot, {kind: 'door'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const keyAt = rel(shot.keyAt), turnAt = rel(shot.turnAt), openAt = rel(shot.openAt);
  const hole = {x: W * 0.62, y: H * 0.52};
  // push in on the keyhole until the doors open, then ease back as they swing
  const push = interpolate(frame, [0, openAt], [1, 1.9], {...clamp, easing: Easing.bezier(0.33, 0, 0.6, 1)});
  const pull = interpolate(frame, [openAt, openAt + 24], [0, 1], {...clamp, easing: INOUT});
  const zoom = lerp(push, 1, pull);
  const swing = interpolate(frame, [openAt, openAt + 26], [0, 104], {...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1)});
  // the key flies in from the camera and lands on the keyhole, then turns a quarter
  const fly = interpolate(frame, [keyAt - 10, keyAt], [0, 1], {...clamp, easing: Easing.bezier(0.2, 0.6, 0.35, 1)});
  const turn = interpolate(frame, [turnAt, turnAt + 9], [0, 90], {...clamp, easing: EXPO_OUT});
  const behind = interpolate(frame, [openAt, len], [1.12, 1.0], {...clamp, easing: QUICK_OUT});
  const leaf = (side: 'l' | 'r'): React.CSSProperties => ({
    position: 'absolute', top: 0, height: H, width: W / 2, left: side === 'l' ? 0 : W / 2,
    transformOrigin: side === 'l' ? '0% 50%' : '100% 50%',
    transform: `perspective(2400px) rotateY(${side === 'l' ? swing : -swing}deg)`,
    background: `linear-gradient(to bottom, #2A2D57 0%, #1E2040 38%, ${T.black} 100%)`,
    boxShadow: side === 'l' ? 'inset -3px 0 0 #0C0D1E' : 'inset 3px 0 0 #0C0D1E',
    backfaceVisibility: 'hidden',
  });
  const moulding = (x: number, y: number, w: number, h: number) => (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `2px solid ${hexA(T.accent, 0.42)}`, boxShadow: `inset 0 0 0 10px ${hexA('#000000', 0.12)}, inset 0 0 0 12px ${hexA(T.accent, 0.18)}`}} />
  );
  const handle = (x: number) => <div style={{position: 'absolute', left: x, top: H * 0.38, width: 16, height: 300, borderRadius: 8, background: `linear-gradient(to right, ${T.dark}, #EFE6D2 45%, ${T.accent})`}} />;
  return (
    <AbsoluteFill style={{background: T.black, overflow: 'hidden'}}>
      {/* what's behind the door: the client's own film or photo */}
      <AbsoluteFill style={{transform: `scale(${behind})`}}>
        {shot.video ? (
          <OffthreadVideo src={staticFile(shot.src)} startFrom={shot.startFrom ?? 0} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`, filter: T.grade}} />
        ) : (
          <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`, filter: T.grade}} />
        )}
        <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 40%, ${T.black}99 70%, ${T.black}CC 100%)`}} />
      </AbsoluteFill>
      {swing < 100 && (
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${hole.x}px ${hole.y}px`}}>
          <div style={leaf('l')}>
            {moulding(70, 150, W / 2 - 140, H * 0.42)}
            {moulding(70, H * 0.42 + 200, W / 2 - 140, H * 0.4)}
            {handle(W / 2 - 60)}
          </div>
          <div style={leaf('r')}>
            {moulding(70, 150, W / 2 - 140, H * 0.42)}
            {moulding(70, H * 0.42 + 200, W / 2 - 140, H * 0.4)}
            {handle(44)}
            {/* escutcheon + keyhole at (hole.x, hole.y) in frame terms */}
            <svg width={120} height={170} viewBox="-60 -85 120 170" style={{position: 'absolute', left: hole.x - W / 2 - 60, top: hole.y - 85}}>
              <defs>{brassStops(T, 'esc')}</defs>
              <rect x={-44} y={-78} width={88} height={156} rx={44} fill="url(#esc)" stroke={T.dark} strokeWidth={2} />
              <circle cx={0} cy={-14} r={13} fill="#07070F" />
              <path d="M -8 -6 L 8 -6 L 13 34 L -13 34 Z" fill="#07070F" />
            </svg>
            {/* the key seen from the camera: its oval bow lands on the keyhole and turns */}
            {fly > 0 && (
              <svg width={300} height={300} viewBox="-150 -150 300 300" style={{position: 'absolute', left: hole.x - W / 2 - 150, top: hole.y - 150, transform: `scale(${lerp(7, 1, fly)}) rotate(${turn}deg)`, opacity: Math.min(1, fly * 3)}}>
                <defs>{brassStops(T, 'bow')}</defs>
                <path fillRule="evenodd" d="M -92 0 a 92 62 0 1 0 184 0 a 92 62 0 1 0 -184 0 Z M -46 0 a 46 28 0 1 0 92 0 a 46 28 0 1 0 -92 0 Z" fill="url(#bow)" stroke={T.dark} strokeWidth={3} />
                <path d="M -70 -24 a 80 50 0 0 1 110 -24" fill="none" stroke="#FFF8E8" strokeOpacity={0.5} strokeWidth={6} strokeLinecap="round" />
              </svg>
            )}
          </div>
        </AbsoluteFill>
      )}
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};

// keys: a brass rail on a porcelain wall; each key drops onto its hook and swings to rest above a paper tag
const KeysShot: React.FC<{shot: Extract<Shot, {kind: 'keys'}>}> = ({shot}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const GAP = 720, railY = 300, zoom = shot.zoom ?? 1;
  const items = shot.items.map((it, i) => ({...it, x: i * GAP, t: frame - rel(it.at)}));
  // camera: glides (in-out, 16 fr) to centre each new key as it drops
  let cam = 0;
  items.forEach((it, i) => {
    if (i > 0) cam = lerp(cam, it.x, interpolate(it.t, [-6, 10], [0, 1], {...clamp, easing: INOUT}));
  });
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${zoom})`, transformOrigin: `${W / 2}px ${railY}px`}}>
        <div style={{position: 'absolute', left: -2000, width: W + 4000, top: railY - 9, height: 18, borderRadius: 9, background: `linear-gradient(to bottom, #EFE6D2, ${T.accent} 55%, ${T.dark})`, boxShadow: '0 10px 18px rgba(40,30,20,0.18)'}} />
        {items.map((it, i) => {
          const x = W / 2 + (it.x - cam);
          const drop = interpolate(it.t, [0, 9], [-520, 0], {...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0)});
          // damped swing after it catches the hook
          const sw = it.t < 9 ? 0 : 9 * Math.exp(-(it.t - 9) / 14) * Math.sin((it.t - 9) / 3.2);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x - 10, top: railY - 4, width: 20, height: 44, borderRadius: '0 0 10px 10px', border: `5px solid ${T.dark}`, borderTop: 'none'}} />
              {it.t >= 0 && (
                <div style={{position: 'absolute', left: x, top: railY + 34, width: 0, height: 0, transform: `translateY(${drop}px) rotate(${sw}deg)`, transformOrigin: '0 0'}}>
                  {/* the key hangs bow-up: drawn along +x, turned 90 degrees about the bow */}
                  <div style={{position: 'absolute', left: 0, top: 0, transform: 'rotate(90deg) scale(0.6)', transformOrigin: '0 0'}}>
                    <div style={{position: 'absolute', left: -12, top: -130}}><KeyArt id={`kk${i}`} /></div>
                  </div>
                  <div style={{position: 'absolute', left: -1, top: 40, width: 2, height: 400, background: hexA(T.ink, 0.4), transform: 'rotate(-10deg)', transformOrigin: '0 0'}} />
                  <div style={{position: 'absolute', left: -340, top: 420, width: 540, padding: 22, boxSizing: 'border-box', background: '#FCFBF8', borderRadius: 6, transform: 'rotate(-4deg)', boxShadow: '0 22px 40px rgba(40,30,20,0.22), 0 2px 4px rgba(40,30,20,0.18)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
                    <div style={{position: 'absolute', top: 12, left: '50%', marginLeft: -9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${T.accent}`, boxSizing: 'border-box'}} />
                    <Img src={staticFile(it.src)} style={{marginTop: 34, width: 496, height: 420, objectFit: 'cover'}} />
                    <div style={{fontFamily: PLAYFAIR, fontStyle: 'italic', fontWeight: 700, fontSize: 72, color: T.ink, lineHeight: 1.05, textAlign: 'center'}}>{it.label}</div>
                    <div style={{...TRACKED(22, 0.3), color: T.dark, marginBottom: 8}}>{it.sub}</div>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};

// keyhole: the picture seen through a keyhole on navy, slowly widening; from `open` it opens out to the full frame
const KeyholeShot: React.FC<{shot: Extract<Shot, {kind: 'keyhole'}>; len: number}> = ({shot, len}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const open = shot.open !== undefined ? f(shot.open) - f(shot.at) : Infinity;
  const grow = frame >= open ? interpolate(frame, [open, open + 14], [1, 14], {...clamp, easing: Easing.bezier(0.6, 0, 0.9, 0.6)}) : 1;
  const r = interpolate(frame, [0, Math.min(len, open)], [150, 200], clamp) * grow;
  const cx = W / 2, cy = H * 0.38;
  // a circle with a flared slot under it, both drawn the same way round so they add up
  const hole = `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z M ${cx - r * 0.42} ${cy + r * 0.55} L ${cx + r * 0.42} ${cy + r * 0.55} L ${cx + r * 0.78} ${cy + r * 2.6} L ${cx - r * 0.78} ${cy + r * 2.6} Z`;
  const pic: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.focusX ?? 0.5) * 100}% 50%`, filter: T.grade, transform: `scale(${interpolate(frame, [0, len], [1.08, 1.0], clamp)})`};
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      <AbsoluteFill style={{clipPath: `path('${hole}')`}}>
        {shot.video ? <OffthreadVideo src={staticFile(shot.src)} startFrom={shot.startFrom ?? 0} muted style={pic} /> : <Img src={staticFile(shot.src)} style={pic} />}
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={hole} fill="none" stroke={T.accent} strokeOpacity={0.7} strokeWidth={3} />
      </svg>
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};

// keycut: the teeth of a brass key are cut one per step; the camera starts on the bit and eases back to the whole key
const KeycutShot: React.FC<{shot: Extract<Shot, {kind: 'keycut'}>; len: number}> = ({shot}) => {
  const frame = useCurrentFrame();
  const T = useTheme();
  const rel = (sec: number) => f(sec) - f(shot.at);
  const cuts = shot.cuts.map(rel);
  const cut = KEY_DEPTH.map((_, i) => interpolate(frame, [cuts[i] ?? 1e9, (cuts[i] ?? 1e9) + 5], [0, 1], {...clamp, easing: EXPO_OUT}));
  const last = cuts[cuts.length - 1] ?? 0;
  const back = interpolate(frame, [last + 6, last + 26], [0, 1], {...clamp, easing: INOUT});
  const S = lerp(2.9, 1.6, back);
  const focusX = lerp(485 + interpolate(frame, [cuts[0] ?? 0, last], [-80, 80], clamp), 300, back);
  const cur = cuts.reduce((k, c, i) => (frame >= c ? i : k), -1);
  return (
    <AbsoluteFill style={{background: useGround(shot), overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: W / 2 - focusX * S, top: H * 0.48 - 20 * S, transform: `scale(${S})`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: -110}}><KeyArt cut={cut} id="cutkey" /></div>
      </div>
      {cur >= 0 && (
        <div key={cur} style={{position: 'absolute', top: H * 0.74, left: 0, right: 0, display: 'flex', justifyContent: 'center', color: T.paper, ...rise(frame - cuts[cur])}}>
          <div style={TRACKED(34, 0.36)}>{`${cur + 1} · ${shot.labels[cur] ?? ''}`}</div>
        </div>
      )}
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};
