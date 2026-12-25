import React from 'react';
import { Heart, Scale, UserCheck } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AppArea } from '../types';
import { MlsBrandLogo } from './MlsBrandLogo';

export const TopBar: React.FC = () => {
  const {
    appArea,
    setAppArea,
    setSelectedPublicPropertyId,
    setSelectedGuideId,
    savedPropertyIds,
    compareIds,
    openTenantHub,
    firebaseUser,
  } = useNetwork();

  const navigateTo = (area: AppArea) => {
    setAppArea(area);
    if (area === 'public') {
      setSelectedPublicPropertyId(null);
    }
    if (area === 'guides') {
      setSelectedGuideId(null);
    }
  };

  const isLandlordArea = appArea === 'landlords';
  const isAgentArea = appArea === 'agent';
  const isTenantArea = appArea === 'tenant';

  return (
    <header
      className={`sticky top-0 z-40 border-b shadow-sm transition-colors duration-200 ${
        isLandlordArea
          ? 'bg-white text-black border-b-4 border-[#1D70B8]'
          : isAgentArea
          ? 'bg-[#0B1F3A] text-white border-b-4 border-[#FFDD00]'
          : 'bg-[#0E2646] text-white border-blue-800/80'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => navigateTo('public')}
          className="whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] rounded min-w-0"
        >
          <MlsBrandLogo variant={isLandlordArea ? 'light' : 'dark'} />
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3 sm:gap-6 shrink-0"
        >
          <button
            type="button"
            onClick={() => navigateTo('public')}
            className={`py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] cursor-pointer ${
              appArea === 'public'
                ? 'border-sky-300 text-white font-semibold'
                : isLandlordArea
                ? 'border-transparent text-black hover:text-[#1D70B8] hover:border-[#1D70B8] font-bold'
                : isAgentArea
                ? 'border-transparent text-[#FFDD00] hover:text-white hover:border-[#FFDD00] font-bold'
                : 'border-transparent text-blue-200 hover:text-white hover:border-blue-400/60 font-medium'
            }`}
          >
            {appArea === 'public' ? 'Find a Home' : '← Find a Home'}
          </button>

          {!isAgentArea && !isLandlordArea && (
            <>
              <button
                type="button"
                onClick={() => openTenantHub('saved')}
                className={`inline-flex items-center gap-1.5 py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 cursor-pointer ${
                  isTenantArea
                    ? 'border-sky-300 text-white font-semibold'
                    : 'border-transparent text-blue-100 hover:text-white hover:border-blue-400/60 font-medium'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 shrink-0 ${
                    savedPropertyIds.length > 0 ? 'fill-rose-400 text-rose-400' : ''
                  }`}
                />
                <span className="tabular-nums">
                  Saved ({savedPropertyIds.length})
                </span>
              </button>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => openTenantHub('compare')}
                  className="hidden sm:inline-flex items-center gap-1.5 py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 border-transparent text-blue-100 hover:text-white hover:border-blue-400/60 font-medium transition-colors cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 shrink-0" />
                  <span className="tabular-nums">
                    Compare ({compareIds.length}/4)
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openTenantHub(firebaseUser ? 'viewings' : 'passport')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/20 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{firebaseUser ? 'My Account' : 'Applicant Hub'}</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
