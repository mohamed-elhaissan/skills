// Contact sheet of a folder of stills, to pick pictures by eye. Render with:
// npx remotion still src/index.ts Sheet out/sheet.jpg
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const SHEET_FILES = [
  'celicioso-1.jpg', 'cheat-pool-puente-romano-2.jpg', 'chiringuito-table.jpg', 'cortijo-jerez-1.jpg', 'coya-03.jpg', 'custom-boat-exterior.jpg',
  'gallery-ibiza-1.jpg', 'gym-1.jpg', 'hero-projects.jpg', 'hero-studio.jpg', 'higueron-living.jpg', 'home-hero-1.jpg',
  'home-hero-2.jpg', 'home-hero-3.jpg', 'home-hero-4.jpg', 'home-hero-5.jpg', 'home-hero-6.jpg', 'lomas-virrey-1.jpg',
  'mare-nostrum-bedroom.png', 'marea-bar.jpg', 'maribel-dining.jpg', 'maribel-room-13.jpg', 'nobu-hotel-hab.jpg', 'nobu-marbella-dining.jpg',
  'nobu-mk-dining-eve.jpg', 'nobu-pool-piscina.jpg', 'ocean-clinic-1.jpg', 'patio-sur-1.jpg', 'puente-romano-reception.jpg', 'puerto-banus-living-wide.jpg',
  'puntarena-dining-hall.jpg', 'sea-grill-terrace.jpg', 'tai-pan-1.jpg', 'villa-anil-exterior.jpg', 'villa-aurea-1.jpg', 'villa-pereza-aerial.jpg',
];

export const Sheet: React.FC = () => (
  <AbsoluteFill style={{background: '#111', display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', padding: 6, gap: 6}}>
    {SHEET_FILES.map((n) => (
      <div key={n} style={{width: 172, height: 310, display: 'flex', flexDirection: 'column'}}>
        <Img src={staticFile(`holmquist/img/${n}`)} style={{width: 172, height: 280, objectFit: 'cover'}} />
        <div style={{color: '#fff', fontSize: 13, fontFamily: 'sans-serif', lineHeight: '30px', overflow: 'hidden', whiteSpace: 'nowrap'}}>{n.replace(/\.(jpg|png)$/, '')}</div>
      </div>
    ))}
  </AbsoluteFill>
);
