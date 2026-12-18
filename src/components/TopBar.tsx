import React from 'react';
import { useNetwork } from '../context/NetworkContext';
import { AppArea } from '../types';
import { MlsBrandLogo } from './MlsBrandLogo';

export const TopBar: React.FC = () => {
  const {
    appArea,
    setAppArea,
    setSelectedPublicPropertyId,
    setSelectedGuideId,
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
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigateTo('public')}
          className="whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] rounded min-w-0"
        >
          <MlsBrandLogo variant={isLandlordArea ? 'light' : 'dark'} />
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3 sm:gap-5"
        >
          <button
            type="button"
            onClick={() => navigateTo('public')}
            className={`py-1.5 text-sm sm:text-base whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] ${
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

          <button
            type="button"
            onClick={() => navigateTo('landlords')}
            className={`py-1.5 text-sm sm:text-base whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] ${
              isLandlordArea
                ? 'border-[#1D70B8] text-[#1D70B8] font-bold'
                : isAgentArea
                ? 'border-transparent text-blue-100 hover:text-white hover:border-white font-semibold'
                : 'border-transparent text-blue-200 hover:text-white hover:border-sky-300 font-medium'
            }`}
          >
            List as Landlord
          </button>

          <button
            type="button"
            onClick={() => navigateTo('agent')}
            className={`py-1.5 px-3 rounded-md text-sm sm:text-base whitespace-nowrap shrink-0 font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDD00] ${
              isAgentArea
                ? 'bg-[#FFDD00] text-black'
                : isLandlordArea
                ? 'bg-[#0B1F3A] text-[#FFDD00] hover:bg-black'
                : 'bg-[#FFDD00] text-black hover:bg-yellow-300'
            }`}
          >
            Agent Portal
          </button>
        </nav>
      </div>
    </header>
  );
};
