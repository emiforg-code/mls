import React from 'react';
import { PropertyType } from '../types';

interface PropertyFloorplanSvgProps {
  propertyType: PropertyType;
  bedrooms: number;
  areaLabel: string;
}

export const PropertyFloorplanSvg: React.FC<PropertyFloorplanSvgProps> = ({
  propertyType,
  bedrooms,
  areaLabel,
}) => {
  const approxSqFt =
    propertyType === 'Studio'
      ? '465 sq ft (43.2 sq m)'
      : bedrooms >= 4
      ? '1,890 sq ft (175.6 sq m)'
      : bedrooms === 3
      ? '1,340 sq ft (124.5 sq m)'
      : '920 sq ft (85.5 sq m)';

  return (
    <div className="w-full aspect-[4/3] bg-[#F0F5FC] border border-blue-200 rounded-2xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs">
        <span className="font-display text-lg font-semibold text-[#13345E]">
          Interior Room Plan · {propertyType}
        </span>
        <span className="font-mono text-blue-800 tabular-nums font-medium">
          {approxSqFt}
        </span>
      </div>

      <svg
        viewBox="0 0 480 280"
        className="w-full h-full max-h-[260px] my-2"
        role="img"
        aria-label={`Furnished-style layout plan for ${propertyType} in ${areaLabel}`}
      >
        <rect
          x="20"
          y="16"
          width="440"
          height="248"
          rx="4"
          fill="#FFFFFF"
          stroke="#13345E"
          strokeWidth="3"
        />

        {propertyType === 'Studio' ? (
          <>
            <rect x="20" y="16" width="280" height="248" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="300" y="16" width="160" height="138" fill="#DBEAFE" fillOpacity="0.65" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="300" y="154" width="160" height="110" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="1.4" />

            {/* Sofa + Coffee Table Silhouette */}
            <rect x="52" y="152" width="110" height="34" rx="5" fill="#93B4E6" fillOpacity="0.6" stroke="#1E40AF" strokeWidth="1.2" />
            <rect x="78" y="200" width="58" height="22" rx="3" fill="#BFDBFE" stroke="#1E40AF" strokeWidth="1" />

            {/* Kitchen Island */}
            <rect x="56" y="40" width="140" height="28" rx="3" fill="#7E94BA" fillOpacity="0.45" stroke="#1E40AF" strokeWidth="1.2" />

            {/* Bed Silhouette */}
            <rect x="326" y="34" width="108" height="72" rx="4" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1.2" />
            <rect x="332" y="40" width="42" height="18" rx="2" fill="#BFDBFE" />
            <rect x="382" y="40" width="42" height="18" rx="2" fill="#BFDBFE" />

            <text x="160" y="122" textAnchor="middle" className="fill-[#13345E] text-[13px] font-semibold">
              Living &amp; Kitchen
            </text>
            <text x="160" y="138" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono">
              6.4m × 4.9m
            </text>
            <text x="380" y="132" textAnchor="middle" className="fill-[#13345E] text-[12px] font-semibold">
              Sleeping Alcove
            </text>
            <text x="380" y="214" textAnchor="middle" className="fill-[#13345E] text-[12px] font-semibold">
              Shower Room
            </text>
          </>
        ) : (
          <>
            <rect x="20" y="16" width="230" height="140" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="250" y="16" width="210" height="140" fill="#DBEAFE" fillOpacity="0.55" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="20" y="156" width="175" height="108" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="195" y="156" width="160" height="108" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="1.4" />
            <rect x="355" y="156" width="105" height="108" fill="#E0ECFF" stroke="#3B82F6" strokeWidth="1.4" />

            {/* Living Sofa Silhouette */}
            <rect x="44" y="102" width="112" height="28" rx="4" fill="#93B4E6" fillOpacity="0.55" stroke="#1E40AF" strokeWidth="1" />
            {/* Dining Table Silhouette */}
            <rect x="308" y="96" width="94" height="36" rx="4" fill="#93B4E6" fillOpacity="0.55" stroke="#1E40AF" strokeWidth="1" />
            {/* Bed Silhouette */}
            <rect x="36" y="170" width="76" height="54" rx="3" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1" />

            <text x="135" y="64" textAnchor="middle" className="fill-[#13345E] text-[13px] font-semibold">
              Reception Room
            </text>
            <text x="135" y="82" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono">
              5.4m × 4.2m
            </text>

            <text x="355" y="64" textAnchor="middle" className="fill-[#13345E] text-[13px] font-semibold">
              Kitchen &amp; Dining
            </text>
            <text x="355" y="82" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono">
              4.8m × 4.2m
            </text>

            <text x="128" y="244" textAnchor="middle" className="fill-[#13345E] text-[12px] font-semibold">
              Principal Bedroom
            </text>
            <text x="275" y="206" textAnchor="middle" className="fill-[#13345E] text-[12px] font-semibold">
              {bedrooms >= 3 ? `Bedrooms 2–${bedrooms}` : 'Bedroom 2'}
            </text>
            <text x="275" y="224" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono">
              3.6m × 3.2m
            </text>
            <text x="407" y="208" textAnchor="middle" className="fill-[#13345E] text-[12px] font-semibold">
              Bathroom
            </text>
          </>
        )}

        <line x1="70" y1="16" x2="180" y2="16" stroke="#1D4ED8" strokeWidth="4" />
        <line x1="300" y1="16" x2="410" y2="16" stroke="#1D4ED8" strokeWidth="4" />
      </svg>

      <div className="flex items-center justify-between text-[11px] text-slate-600">
        <span>Indicative furnished layout · Not to scale</span>
        <span className="font-medium text-[#13345E]">{areaLabel}</span>
      </div>
    </div>
  );
};
