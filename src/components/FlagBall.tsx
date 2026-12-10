import { memo, useState, useEffect } from 'react';
import { COUNTRY_NAMES } from '../game/countries';

interface CountryballProps {
  iso2: string;
  size: number;
  hat?: string; // hat/prop emoji or SVG id
  accessory?: 'none' | 'hat' | 'glasses' | 'helmet' | 'pilot' | 'sailor' | 'ushanka' | 'sombrero' | 'beret' | 'tophat' | 'conical' | 'keffiyeh' | 'tank' | 'jet' | 'ship';
  className?: string;
}

const HAT_PATHS: Record<string, React.ReactNode> = {
  ushanka: (
    <g>
      {/* Russian ushanka hat */}
      <ellipse cx="0" cy="-38" rx="30" ry="10" fill="#8B5A2B" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -28 -40 Q 0 -60 28 -40 L 28 -32 L -28 -32 Z" fill="#8B5A2B" stroke="#1a1a1a" strokeWidth="2" />
      <ellipse cx="-28" cy="-36" rx="7" ry="9" fill="#D2A96A" stroke="#1a1a1a" strokeWidth="1.5" />
      <ellipse cx="28" cy="-36" rx="7" ry="9" fill="#D2A96A" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  glasses: (
    <g>
      <line x1="-20" y1="-2" x2="20" y2="-2" stroke="#1a1a1a" strokeWidth="2.5" />
      <rect x="-24" y="-8" width="18" height="12" rx="3" fill="#222" stroke="#1a1a1a" strokeWidth="2" />
      <rect x="6" y="-8" width="18" height="12" rx="3" fill="#222" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  helmet: (
    <g>
      <path d="M -26 -8 Q -26 -38 0 -38 Q 26 -38 26 -8 Z" fill="#4A5568" stroke="#1a1a1a" strokeWidth="2.5" />
      <line x1="-28" y1="-8" x2="28" y2="-8" stroke="#1a1a1a" strokeWidth="3" />
    </g>
  ),
  pilot: (
    <g>
      <path d="M -24 -10 Q -24 -40 0 -40 Q 24 -40 24 -10" fill="#8B5A2B" stroke="#1a1a1a" strokeWidth="2.5" />
      <ellipse cx="0" cy="-24" rx="18" ry="10" fill="#C9955C" stroke="#1a1a1a" strokeWidth="2" opacity="0.7" />
      <line x1="-22" y1="-16" x2="22" y2="-16" stroke="#1a1a1a" strokeWidth="2" />
      <circle cx="-14" cy="-16" r="4" fill="#5BB8E8" stroke="#1a1a1a" strokeWidth="1.5" />
      <circle cx="14" cy="-16" r="4" fill="#5BB8E8" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  sailor: (
    <g>
      <ellipse cx="0" cy="-36" rx="26" ry="6" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -24 -38 Q 0 -52 24 -38 L 24 -34 L -24 -34 Z" fill="#1F3A6E" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  sombrero: (
    <g>
      <ellipse cx="0" cy="-32" rx="38" ry="8" fill="#D9A441" stroke="#1a1a1a" strokeWidth="2.5" />
      <path d="M -14 -32 Q -14 -50 0 -50 Q 14 -50 14 -32" fill="#D9A441" stroke="#1a1a1a" strokeWidth="2.5" />
    </g>
  ),
  beret: (
    <g>
      <path d="M -24 -20 Q -30 -42 0 -42 Q 30 -42 24 -20 Q 0 -28 -24 -20 Z" fill="#2E4B8F" stroke="#1a1a1a" strokeWidth="2.5" />
    </g>
  ),
  tophat: (
    <g>
      <ellipse cx="0" cy="-34" rx="26" ry="6" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="2" />
      <rect x="-16" y="-58" width="32" height="24" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="2" rx="2" />
      <rect x="-16" y="-42" width="32" height="6" fill="#E5484D" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  conical: (
    <g>
      <path d="M -26 -30 L 0 -54 L 26 -30 Z" fill="#E8C56A" stroke="#1a1a1a" strokeWidth="2.5" />
      <line x1="-26" y1="-30" x2="26" y2="-30" stroke="#1a1a1a" strokeWidth="2.5" />
    </g>
  ),
  keffiyeh: (
    <g>
      <path d="M -26 -12 Q -28 -40 0 -40 Q 28 -40 26 -12 L 20 -12 Q 22 -34 0 -34 Q -22 -34 -20 -12 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -26 -12 Q -20 -2 -12 -6 M 26 -12 Q 20 -2 12 -6" stroke="#1a1a1a" strokeWidth="2" fill="none" />
      <circle cx="0" cy="-38" r="4" fill="#1a1a1a" />
    </g>
  ),
  headband: (
    <g>
      <path d="M -26 -14 Q 0 -34 26 -14 L 26 -20 Q 0 -40 -26 -20 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
      <rect x="-26" y="-22" width="52" height="6" fill="#E5484D" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  chefhat: (
    <g>
      <ellipse cx="0" cy="-40" rx="22" ry="14" fill="#fff" stroke="#1a1a1a" strokeWidth="2.5" />
      <rect x="-18" y="-40" width="36" height="16" fill="#fff" stroke="#1a1a1a" strokeWidth="2.5" />
      <rect x="-20" y="-28" width="40" height="7" rx="3" fill="#E8E8E8" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  ranger: (
    <g>
      <path d="M -24 -26 Q -24 -44 0 -44 Q 24 -44 24 -26 L 24 -22 L -24 -22 Z" fill="#B03A2E" stroke="#1a1a1a" strokeWidth="2.5" />
      <ellipse cx="0" cy="-22" rx="30" ry="5" fill="#B03A2E" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  carnival: (
    <g>
      <path d="M -20 -26 L 0 -50 L 20 -26 Z" fill="#FFC93C" stroke="#1a1a1a" strokeWidth="2.5" />
      <path d="M -22 -26 Q 0 -46 22 -26" fill="none" stroke="#1a1a1a" strokeWidth="2.5" />
      <circle cx="0" cy="-48" r="4" fill="#E5484D" stroke="#1a1a1a" strokeWidth="1.5" />
      <circle cx="-14" cy="-32" r="3" fill="#4C9BE8" stroke="#1a1a1a" strokeWidth="1.5" />
      <circle cx="14" cy="-32" r="3" fill="#58B368" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  turban: (
    <g>
      <ellipse cx="0" cy="-28" rx="24" ry="14" fill="#F5F5F5" stroke="#1a1a1a" strokeWidth="2.5" />
      <path d="M -22 -30 Q 0 -48 22 -30" fill="none" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -18 -26 Q 0 -40 18 -26" fill="none" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  fez: (
    <g>
      <path d="M -14 -28 L 14 -28 L 16 -50 L -16 -50 Z" fill="#C0392B" stroke="#1a1a1a" strokeWidth="2.5" />
      <ellipse cx="0" cy="-50" rx="16" ry="4" fill="#E74C3C" stroke="#1a1a1a" strokeWidth="2" />
      <circle cx="0" cy="-56" r="3" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="1" />
    </g>
  ),
  pharaoh: (
    <g>
      <path d="M -22 -10 Q -22 -40 0 -40 Q 22 -40 22 -10 L 26 -10 L 26 -2 L -26 -2 L -26 -10 Z" fill="#E8C56A" stroke="#1a1a1a" strokeWidth="2.5" />
      <path d="M 0 -40 L 0 -52" stroke="#1a1a1a" strokeWidth="3" />
      <circle cx="0" cy="-54" r="3.5" fill="#2E4B8F" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  corkhat: (
    <g>
      <path d="M -20 -24 Q -20 -40 0 -40 Q 20 -40 20 -24 L 24 -22 Q 0 -30 -24 -22 Z" fill="#B98A5A" stroke="#1a1a1a" strokeWidth="2.5" />
      <line x1="-18" y1="-30" x2="-18" y2="-16" stroke="#8B5A2B" strokeWidth="3" />
      <line x1="0" y1="-34" x2="0" y2="-20" stroke="#8B5A2B" strokeWidth="3" />
      <line x1="18" y1="-30" x2="18" y2="-16" stroke="#8B5A2B" strokeWidth="3" />
    </g>
  ),
  matador: (
    <g>
      <path d="M -16 -26 Q -34 -30 -30 -14 Q -20 -20 -16 -26" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -14 -28 Q -26 -46 -12 -44 Q -18 -36 -14 -28" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="2" />
      <circle cx="-12" cy="-46" r="4" fill="#E5484D" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
  hachimaki: (
    <g>
      <path d="M -26 -14 Q 0 -36 26 -14 L 26 -20 Q 0 -42 -26 -20 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
      <circle cx="0" cy="-26" r="6" fill="#E5484D" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  dutchcap: (
    <g>
      <path d="M -20 -24 Q -20 -42 0 -42 Q 20 -42 20 -24 Z" fill="#F5F5F5" stroke="#1a1a1a" strokeWidth="2.5" />
      <path d="M -22 -24 L 22 -24 L 18 -16 L -18 -16 Z" fill="#E5484D" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -18 -16 L 18 -16 L 14 -8 L -14 -8 Z" fill="#4C9BE8" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  alpine: (
    <g>
      <path d="M -22 -22 Q -22 -40 0 -40 Q 22 -40 22 -22 L 26 -20 L -26 -20 Z" fill="#7A5230" stroke="#1a1a1a" strokeWidth="2.5" />
      <rect x="-26" y="-24" width="52" height="5" fill="#5B3A1F" stroke="#1a1a1a" strokeWidth="2" />
    </g>
  ),
  tank: (
    <g transform="translate(30, 20)">
      <rect x="-14" y="-6" width="28" height="10" rx="4" fill="#4A5568" stroke="#1a1a1a" strokeWidth="2" />
      <rect x="-9" y="-13" width="14" height="8" rx="2" fill="#5B6B7E" stroke="#1a1a1a" strokeWidth="2" />
      <line x1="5" y1="-10" x2="16" y2="-10" stroke="#1a1a1a" strokeWidth="3" />
    </g>
  ),
  jet: (
    <g transform="translate(32, -16)">
      <path d="M -14 0 L 10 0 L 14 -3 L 10 2 L -14 2 Z" fill="#8898A8" stroke="#1a1a1a" strokeWidth="2" />
      <path d="M -4 0 L -8 8 M -4 0 L -2 8" stroke="#1a1a1a" strokeWidth="2" fill="none" />
    </g>
  ),
  ship: (
    <g transform="translate(32, 22)">
      <path d="M -14 2 L 14 2 L 10 8 L -10 8 Z" fill="#5B4A3A" stroke="#1a1a1a" strokeWidth="2" />
      <rect x="-2" y="-8" width="3" height="10" fill="#1a1a1a" />
      <path d="M 1 -8 L 10 -3 L 1 -3 Z" fill="#E5484D" stroke="#1a1a1a" strokeWidth="1.5" />
    </g>
  ),
};

export const HERO_BALLS: Array<{ iso2: string; custom?: string; accessory?: string }> = [
  { iso2: 'ru' },
  { iso2: 'us' },
  { iso2: 'br' },
  { iso2: 'in' },
  { iso2: 'cn' },
  { iso2: 'sa' },
  { iso2: 'au' },
  { iso2: 'gl', custom: 'grouse' },
];

interface FlagBallProps {
  iso2: string;
  size: number;
  className?: string;
  showEyes?: boolean;
  accessory?: string;
  animated?: boolean;
  custom?: string; // special hand-drawn ball (no flag image)
}

export const FlagBall = memo(function FlagBall({ iso2, size, showEyes = true, accessory, className, animated = true, custom }: FlagBallProps) {
  const [error, setError] = useState(false);
  useEffect(() => setError(false), [iso2]);
  const drawnSize = Math.round(size * 0.7);
  const isProp = accessory && ['tank', 'jet', 'ship'].includes(accessory);
  const hat = accessory && !isProp ? <g transform="translate(0, -14)">{HAT_PATHS[accessory]}</g> : null;
  const prop = isProp ? HAT_PATHS[accessory] : null;
  return (
    <div
      style={{ width: drawnSize, height: drawnSize, position: 'relative' }}
      className={`${animated ? 'bounce-soft' : ''} ${className ?? ''}`}
    >
      <svg
        width={drawnSize}
        height={drawnSize}
        viewBox="-50 -50 100 100"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <defs>
          <clipPath id={`ball-${iso2}`}>
            <circle cx="0" cy="0" r="46" />
          </clipPath>
        </defs>
        {custom === 'grouse' ? (
          <g clipPath={`url(#ball-${iso2})`}>
            <circle cx="0" cy="0" r="46" fill="#fff" />
            <rect x="-50" y="-46" width="100" height="15" fill="#2E5B9E" />
            <rect x="-50" y="-31" width="100" height="15" fill="#E5484D" />
          </g>
        ) : !error && (
          <image
            href={`https://flagcdn.com/w160/${iso2}.png`}
            x="-46"
            y="-46"
            width="92"
            height="92"
            clipPath={`url(#ball-${iso2})`}
            preserveAspectRatio="xMidYMid slice"
            onError={() => setError(true)}
          />
        )}
        {custom !== 'grouse' && error && <circle cx="0" cy="0" r="46" fill="#DDD" />}
        {custom === 'grouse' && (
          <g fill="#1a1a1a" stroke="#1a1a1a">
            <path d="M -6 18 Q -30 4 -26 -6 Q -14 -2 -6 12 Z" strokeWidth="1.5" />
            <ellipse cx="2" cy="20" rx="14" ry="10" strokeWidth="1.5" />
            <path d="M 10 14 Q 14 6 18 8 Q 22 10 20 16 Q 16 20 10 14 Z" strokeWidth="1.5" />
            <path d="M 20 9 L 27 11 L 20 13 Z" strokeWidth="1" />
            <line x1="-2" y1="29" x2="-2" y2="34" strokeWidth="2" />
            <line x1="8" y1="29" x2="8" y2="34" strokeWidth="2" />
            <circle cx="18" cy="7" r="2.5" fill="#E5484D" strokeWidth="1" />
          </g>
        )}
        <circle cx="0" cy="0" r="46" fill="none" stroke="#1a1a1a" strokeWidth="3.5" />
        {showEyes && (
          <g>
            <ellipse cx="-12" cy="-6" rx="6" ry="8" fill="#fff" stroke="#1a1a1a" strokeWidth="1.5" />
            <ellipse cx="12" cy="-6" rx="6" ry="8" fill="#fff" stroke="#1a1a1a" strokeWidth="1.5" />
            <circle cx="-10" cy="-4" r="3" fill="#1a1a1a" />
            <circle cx="14" cy="-4" r="3" fill="#1a1a1a" />
          </g>
        )}
        {hat}
        {prop}
      </svg>
    </div>
  );
});

export default FlagBall;
