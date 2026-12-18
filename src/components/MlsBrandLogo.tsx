import React from 'react';

interface MlsBrandLogoProps {
  variant?: 'light' | 'dark';
}

export const MlsBrandLogo: React.FC<MlsBrandLogoProps> = ({
  variant = 'light',
}) => {
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#102B4E]';
  const subtitleColor =
    variant === 'dark' ? 'text-sky-200/90' : 'text-blue-700';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 64 64"
        className="w-10 h-10 shrink-0 rounded-lg shadow-xs"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="12" fill="#0F294A" />
        <path
          d="M 8 47 A 24 22 0 0 1 56 47 Z"
          fill="#3B82F6"
          fillOpacity="0.22"
        />
        <text
          x="32"
          y="16.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.1"
        >
          MOLS
        </text>
        <rect
          x="9"
          y="30"
          width="13"
          height="17"
          fill="#1D4477"
          stroke="#93C5FD"
          strokeWidth="1.3"
        />
        <polygon
          points="8,30 15.5,24 23,30"
          fill="#25548F"
          stroke="#BFDBFE"
          strokeWidth="1.2"
        />
        <rect x="12" y="34" width="3" height="4" fill="#EFF6FF" />
        <path d="M 16 47 L 16 41 A 2 2 0 0 1 20 41 L 20 47 Z" fill="#60A5FA" />

        <rect
          x="24"
          y="24"
          width="16"
          height="23"
          fill="#25548F"
          stroke="#DBEAFE"
          strokeWidth="1.4"
        />
        <rect x="23" y="22" width="18" height="2.5" fill="#60A5FA" />
        <path d="M 27 35 L 27 29 A 2 2 0 0 1 31 29 L 31 35 Z" fill="#FFFFFF" />
        <path d="M 33 35 L 33 29 A 2 2 0 0 1 37 29 L 37 35 Z" fill="#FFFFFF" />
        <rect
          x="30"
          y="38"
          width="4"
          height="9"
          fill="#0F294A"
          stroke="#93C5FD"
          strokeWidth="1"
        />

        <rect
          x="42"
          y="32"
          width="13"
          height="15"
          fill="#183A68"
          stroke="#93C5FD"
          strokeWidth="1.3"
        />
        <rect
          x="44.5"
          y="35"
          width="8"
          height="8"
          fill="#EFF6FF"
          stroke="#60A5FA"
          strokeWidth="1"
        />

        <path
          d="M 7 53 Q 19 49, 32 53 T 57 52"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-xl sm:text-[22px] font-semibold tracking-tight ${titleColor}`}
        >
          mols.network
        </span>
        <span
          className={`text-[9.5px] sm:text-[10px] font-sans font-medium uppercase tracking-[0.13em] mt-0.5 ${subtitleColor}`}
        >
          Multiple Open Listing Service
        </span>
      </span>
    </span>
  );
};
