import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  LayoutGrid,
  Lock,
  Map as MapIcon,
  MapPin,
  Search,
  UserPlus,
} from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing, PropertyType } from '../../types';
import { PropertyImage } from '../PropertyImage';
import { AgentMonogram } from '../AgentMonogram';
import { CommissionSplitBar } from '../CommissionSplitBar';
import {
  InteractivePropertyMap,
  SearchedMapLocation,
  UK_OUTWARD_COORDS,
} from '../InteractivePropertyMap';
import { IntroductionModal } from './IntroductionModal';
import { formatBedrooms, formatCurrencyPcm } from '../../utils/format';
import { useAutocompleteSuggestions } from '../../hooks/useAutocompleteSuggestions';

const AUTOCOMPLETE_OPTS = {
  includedRegionCodes: ['gb'],
};

export const NetworkSearchView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    setAgentSection,
    setAppArea,
    setSelectedPublicPropertyId,
  } = useNetwork();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | PropertyType>('All');
  const [showRestricted, setShowRestricted] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [introTarget, setIntroTarget] = useState<PropertyListing | null>(null);
  const [searchedLocation, setSearchedLocation] =
    useState<SearchedMapLocation | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchWrapperRef = useRef<HTMLDivElement | null>(null);

  const { suggestions, resetSession } = useAutocompleteSuggestions(
    query,
    AUTOCOMPLETE_OPTS
  );

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchedLocation(null);
      return;
    }
    const outward = trimmed.split(/\s+/)[0]?.toUpperCase();
    if (outward && UK_OUTWARD_COORDS[outward]) {
      const match = UK_OUTWARD_COORDS[outward];
      setSearchedLocation({
        lat: match.lat,
        lng: match.lng,
        label: match.label,
        postcode: outward,
      });
    }
  }, [query]);

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;
    const text = prediction.text?.text || '';
    const outwardMatch = text.toUpperCase().match(/\b([A-Z]{1,2}\d[A-Z\d]?)\b/);
    setQuery(outwardMatch ? outwardMatch[1] : text);
    setDropdownOpen(false);
    setViewMode('map');

    try {
      const place = prediction.toPlace();
      await place.fetchFields({
        fields: ['location', 'formattedAddress', 'displayName'],
      });
      if (place.location) {
        setSearchedLocation({
          lat: place.location.lat(),
          lng: place.location.lng(),
          label: place.formattedAddress || place.displayName || text,
          postcode: outwardMatch?.[1],
        });
      }
    } finally {
      resetSession();
    }
  };

  const partnerProperties = useMemo(() => {
    return properties.filter((prop) => {
      if (prop.listingAgentId === activeAgentId) return false;

      const isPermitted =
        prop.sharingPermissionGranted &&
        (prop.sharingScope === 'Open Network' ||
          (prop.sharingScope === 'Selected Partners' &&
            prop.selectedPartnerIds.includes(activeAgentId)));

      if (!showRestricted && !isPermitted) return false;
      if (typeFilter !== 'All' && prop.propertyType !== typeFilter) return false;

      const q = query.trim().toLowerCase();
      if (q) {
        const listingAgency = (
          agents[prop.listingAgentId]?.agencyName ?? ''
        ).toLowerCase();
        const hay =
          `${prop.area} ${prop.city} ${prop.postcode} ${prop.addressLine} ${prop.title} ${listingAgency}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, activeAgentId, showRestricted, typeFilter, query, agents]);

  const checkPermitted = (prop: PropertyListing) =>
    prop.sharingPermissionGranted &&
    (prop.sharingScope === 'Open Network' ||
      (prop.sharingScope === 'Selected Partners' &&
        prop.selectedPartnerIds.includes(activeAgentId)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#3B0764]">
            Shared Network
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Partner inventory · Every listing states the partner commission offered
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-purple-100/80 border border-purple-200 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              viewMode === 'grid'
                ? 'bg-gradient-to-r from-[#581C87] to-[#BE185D] text-white shadow-sm'
                : 'text-purple-900 hover:bg-white/60'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              viewMode === 'map'
                ? 'bg-gradient-to-r from-[#581C87] to-[#BE185D] text-white shadow-sm'
                : 'text-purple-900 hover:bg-white/60'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Area Map</span>
          </button>
        </div>
      </div>

      {/* Compact Filter Bar with UK Postcode Autocomplete */}
      <div className="bg-white border border-purple-200 rounded-xl p-3 flex flex-col md:flex-row md:items-center gap-2.5 shadow-xs">
        <div ref={searchWrapperRef} className="relative flex-1">
          <Search className="w-4 h-4 text-purple-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder="Search UK postcode, area, or agency..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />

          {dropdownOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 z-40 bg-white border border-purple-200 rounded-xl shadow-lg overflow-hidden max-h-60 overflow-y-auto">
              {suggestions.map((sug, idx) => (
                <button
                  key={`net-sug-${sug.placePrediction?.placeId ?? idx}`}
                  type="button"
                  onClick={() => handleSelectSuggestion(sug)}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-purple-50 flex items-center gap-2 border-b border-purple-100 last:border-b-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                  <span className="truncate font-medium text-slate-900">
                    {sug.placePrediction?.text?.text}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'All' | PropertyType)}
          className="px-3 py-2 text-sm border border-purple-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
        >
          <option value="All">All Types</option>
          <option value="House">House</option>
          <option value="Flat">Flat</option>
          <option value="Apartment">Apartment</option>
          <option value="Studio">Studio</option>
          <option value="Maisonette">Maisonette</option>
        </select>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer whitespace-nowrap px-2">
          <input
            type="checkbox"
            checked={showRestricted}
            onChange={(e) => setShowRestricted(e.target.checked)}
            className="rounded border-purple-300 text-pink-600 focus:ring-pink-500"
          />
          <span>Show Private</span>
        </label>
      </div>

      {viewMode === 'map' ? (
        <InteractivePropertyMap
          properties={partnerProperties}
          mode="agent"
          activeAgentId={activeAgentId}
          searchedLocation={searchedLocation}
          onSelectProperty={(prop) => {
            if (checkPermitted(prop)) {
              setIntroTarget(prop);
            } else {
              setSelectedPublicPropertyId(prop.id);
              setAppArea('public');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {partnerProperties.map((prop) => {
            const listingAgent = agents[prop.listingAgentId];
            const isPermitted = checkPermitted(prop);

            return (
              <div
                key={prop.id}
                className="bg-white border border-purple-200 rounded-xl overflow-hidden flex flex-col sm:flex-row shadow-xs hover:border-pink-300 transition-colors"
              >
                <div className="relative sm:w-44 shrink-0 bg-purple-50">
                  <PropertyImage
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-full h-full aspect-[4/3] sm:aspect-auto"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2E0854]/90 to-transparent p-2.5 text-white">
                    <p className="font-mono text-sm font-semibold tabular-nums">
                      {formatCurrencyPcm(prop.rentPcm)}
                    </p>
                  </div>
                </div>

                <div className="flex-1 p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500">
                        {prop.reference} · {formatBedrooms(prop.bedrooms)}
                      </span>
                      <span
                        className={`font-semibold ${
                          isPermitted ? 'text-purple-700' : 'text-slate-500'
                        }`}
                      >
                        {isPermitted ? prop.sharingScope : 'Private'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-sans text-sm font-semibold text-slate-900">
                        {prop.addressLine}
                      </h2>
                      <span className="font-mono text-[11px] font-semibold text-pink-700 bg-pink-50 border border-pink-200 px-2 py-0.5 rounded-md tabular-nums">
                        {prop.proposedSplitIntroducing}% Partner Commission
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs pt-0.5">
                      <AgentMonogram
                        agentId={prop.listingAgentId}
                        label={listingAgent?.agencyName}
                      />
                      <span className="font-medium text-slate-800 truncate">
                        {listingAgent?.agencyName ?? 'Verified Network Agency'}
                      </span>
                      <span
                        title="Landlord contact shielded"
                        className="inline-flex text-slate-400 shrink-0"
                      >
                        <Lock className="w-3 h-3" />
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <CommissionSplitBar
                      listingPercent={prop.proposedSplitListing}
                      introducingPercent={prop.proposedSplitIntroducing}
                      compact
                    />
                    {!isPermitted && (
                      <p className="text-[11px] text-slate-500">
                        Offered commission split ready if listing agent opens sharing
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-purple-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPublicPropertyId(prop.id);
                        setAppArea('public');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-purple-900 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>

                    <button
                      type="button"
                      disabled={!isPermitted}
                      onClick={() => setIntroTarget(prop)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
                    >
                      {isPermitted ? (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Introduce</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Locked</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {introTarget && (
        <IntroductionModal
          property={introTarget}
          onClose={() => setIntroTarget(null)}
          onSuccess={() => {
            setIntroTarget(null);
            setAgentSection('introductions');
          }}
        />
      )}
    </div>
  );
};
