import React from 'react';

interface UniqueUkSkylineGraphicProps {
  variant?: 'rail' | 'banner';
  showBrandText?: boolean;
}

export const UniqueUkSkylineGraphic: React.FC<UniqueUkSkylineGraphicProps> = ({
  variant = 'rail',
  showBrandText = true,
}) => {
  return (
    <svg
      viewBox="0 0 320 176"
      className={
        variant === 'rail'
          ? 'w-full h-auto'
          : 'w-full max-w-[340px] h-auto'
      }
      role="img"
      aria-label="mols.network Multiple Open Listing Service architectural emblem"
    >
      <defs>
        <linearGradient id="skyBlueGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93B4E6" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Soft backdrop arch */}
      <path
        d="M 28 144 A 132 118 0 0 1 292 144 Z"
        fill="url(#skyBlueGrad)"
      />

      {showBrandText && (
        <g>
          <text
            x="160"
            y="26"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontSize="20"
            fontWeight="600"
            letterSpacing="1.6"
          >
            mols.network
          </text>
          <text
            x="160"
            y="38"
            textAnchor="middle"
            fill="#BAE6FD"
            fontFamily="'DM Sans', sans-serif"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.5"
          >
            MULTIPLE OPEN LISTING SERVICE
          </text>
          <line
            x1="96"
            y1="43"
            x2="224"
            y2="43"
            stroke="#93C5FD"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
        </g>
      )}

      {/* Left Georgian Townhouse */}
      <rect
        x="34"
        y="70"
        width="66"
        height="74"
        fill="#1D4477"
        stroke="#93C5FD"
        strokeWidth="1.4"
      />
      <polygon
        points="30,70 67,48 104,70"
        fill="#25548F"
        stroke="#BFDBFE"
        strokeWidth="1.4"
      />
      <rect x="44" y="80" width="16" height="22" rx="1" fill="#EFF6FF" fillOpacity="0.88" />
      <rect x="74" y="80" width="16" height="22" rx="1" fill="#EFF6FF" fillOpacity="0.88" />
      <rect x="44" y="110" width="16" height="20" rx="1" fill="#BFDBFE" fillOpacity="0.7" />
      <path d="M 74 144 L 74 118 A 8 8 0 0 1 90 118 L 90 144 Z" fill="#60A5FA" />

      {/* Center Tall Mansion / Stucco Facade */}
      <rect
        x="108"
        y="52"
        width="84"
        height="92"
        fill="#25548F"
        stroke="#DBEAFE"
        strokeWidth="1.5"
      />
      <rect
        x="104"
        y="46"
        width="92"
        height="7"
        fill="#3B82F6"
        fillOpacity="0.6"
        stroke="#DBEAFE"
        strokeWidth="1.2"
      />
      <path d="M 120 94 L 120 68 A 9 9 0 0 1 138 68 L 138 94 Z" fill="#FFFFFF" fillOpacity="0.92" />
      <path d="M 162 94 L 162 68 A 9 9 0 0 1 180 68 L 180 94 Z" fill="#FFFFFF" fillOpacity="0.92" />
      <rect x="120" y="104" width="18" height="24" fill="#DBEAFE" fillOpacity="0.85" />
      <rect x="162" y="104" width="18" height="24" fill="#DBEAFE" fillOpacity="0.85" />
      <rect
        x="142"
        y="110"
        width="16"
        height="34"
        fill="#102B4E"
        stroke="#93C5FD"
        strokeWidth="1.2"
      />

      {/* Right Contemporary Docklands Loft */}
      <rect
        x="200"
        y="76"
        width="82"
        height="68"
        fill="#183A68"
        stroke="#93C5FD"
        strokeWidth="1.4"
      />
      <rect
        x="212"
        y="86"
        width="58"
        height="44"
        fill="#EFF6FF"
        fillOpacity="0.88"
        stroke="#60A5FA"
        strokeWidth="1.2"
      />
      <line x1="231" y1="86" x2="231" y2="130" stroke="#1E3A8A" strokeWidth="1.2" />
      <line x1="251" y1="86" x2="251" y2="130" stroke="#1E3A8A" strokeWidth="1.2" />
      <line x1="212" y1="108" x2="270" y2="108" stroke="#1E3A8A" strokeWidth="1.2" />

      {/* Stylized River Thames Blue Wave */}
      <path
        d="M 12 154 Q 64 144, 116 154 T 220 154 T 308 152"
        fill="none"
        stroke="#60A5FA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M 28 163 Q 88 155, 148 163 T 292 161"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
};
