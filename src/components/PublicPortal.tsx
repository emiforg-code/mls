import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Heart,
  LayoutGrid,
  LocateFixed,
  Lock,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useNetwork } from '../context/NetworkContext';
import { useConsentLocation } from '../context/ConsentLocationContext';
import { PropertyType } from '../types';
import { PropertyImage } from './PropertyImage';
import { PublicPropertyDetail } from './PublicPropertyDetail';
import { ViewingSchedulerModal } from './ViewingSchedulerModal';
import {
  InteractivePropertyMap,
  SearchedMapLocation,
  UK_OUTWARD_COORDS,
} from './InteractivePropertyMap';
import { UniqueUkSkylineGraphic } from './UniqueUkSkylineGraphic';
import { AgentMonogram } from './AgentMonogram';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';
import { MAX_ADVERTISED_RENT_PCM } from '../utils/tenancyLaws';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';

const PROPERTY_TYPES: ('All' | PropertyType)[] = [
  'All',
  'House',
  'Flat',
  'Apartment',
  'Studio',
  'Maisonette',
];

const QUICK_AREAS = [
  { label: 'Paddington & Bayswater · W2', query: 'W2' },
  { label: 'Chelsea & South Ken · SW3', query: 'SW3' },
  { label: 'South Kensington · SW7', query: 'SW7' },
  { label: 'Canary Wharf · E14', query: 'E14' },
  { label: 'Nine Elms · SW11', query: 'SW11' },
  { label: 'Clapham · SW4', query: 'SW4' },
  { label: 'Islington · N1', query: 'N1' },
  { label: 'West Didsbury · M20', query: 'M20' },
];

const AUTOCOMPLETE_OPTS = {
  includedRegionCodes: ['gb'],
};

function extractPostcodeOrAreaToken(input: string): string {
  const ukOutwardMatch = input
    .toUpperCase()
    .match(/\b([A-Z]{1,2}\d[A-Z\d]?)\b/);
  if (ukOutwardMatch) return ukOutwardMatch[1];
  return input.trim();
}

export const PublicPortal: React.FC = () => {
  const {
    properties,
    agents,
    selectedPublicPropertyId,
    setSelectedPublicPropertyId,
    openGuideArticle,
    firebaseUser,
    savedItemsById,
    savedPropertyIds,
    compareIds,
    savedSearches,
    saveSearchAlert,
    toggleSavedProperty,
    toggleCompareProperty,
    openTenantHub,
  } = useNetwork();

  const {
    preferences: gdprPrefs,
    detectedLocation,
    detectingLocation,
    gpsError,
    requestPreciseGpsLocation,
  } = useConsentLocation();

  const placesLib = useMapsLibrary('places');

  const [locationQuery, setLocationQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | PropertyType>('All');
  const [minBedrooms, setMinBedrooms] = useState<string>('any');
  const [maxRent, setMaxRent] = useState<string>('any');
  const [viewMode, setViewMode] = useState<'all' | 'grid' | 'map'>('all');
  const [searchedLocation, setSearchedLocation] =
    useState<SearchedMapLocation | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareToast, setCompareToast] = useState<string | null>(null);
  const [tourSchedulerOpen, setTourSchedulerOpen] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  const searchWrapperRef = useRef<HTMLDivElement | null>(null);
  const userTouchedLocationRef = useRef(false);

  // Hydrate search filters when launched from a Saved Search Alert in Applicant Hub
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem('mols_apply_search_v1');
      if (!raw) return;
      window.sessionStorage.removeItem('mols_apply_search_v1');
      const parsed = JSON.parse(raw) as {
        locationQuery?: string;
        propertyType?: 'All' | PropertyType;
        minBedrooms?: number;
        maxRentPcm?: number;
      };
      userTouchedLocationRef.current = true;
      if (typeof parsed.locationQuery === 'string') {
        setLocationQuery(parsed.locationQuery);
      }
      if (parsed.propertyType) {
        setSelectedType(parsed.propertyType);
      }
      if (typeof parsed.minBedrooms === 'number') {
        if (parsed.minBedrooms < 0) setMinBedrooms('any');
        else if (parsed.minBedrooms === 0) setMinBedrooms('studio');
        else setMinBedrooms(String(parsed.minBedrooms));
      }
      if (typeof parsed.maxRentPcm === 'number' && parsed.maxRentPcm < MAX_ADVERTISED_RENT_PCM) {
        const tiers = [3000, 4000, 5000, 6500, 7500];
        const matchTier = tiers.find((t) => parsed.maxRentPcm! <= t) ?? 7500;
        setMaxRent(String(matchTier));
      }
    } catch {
      // ignore malformed session storage
    }
  }, []);

  const {
    suggestions,
    isLoading: suggestionsLoading,
    resetSession,
  } = useAutocompleteSuggestions(locationQuery, AUTOCOMPLETE_OPTS);

  // Close autocomplete dropdown on outside click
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

  // Automatically centre map on recognised UK IP/GPS location when available
  useEffect(() => {
    if (!gdprPrefs.locationAndIp) {
      if (!userTouchedLocationRef.current) {
        setSearchedLocation(null);
      }
      return;
    }
    if (
      detectedLocation &&
      detectedLocation.isUk &&
      !userTouchedLocationRef.current &&
      locationQuery.trim() === ''
    ) {
      setSearchedLocation({
        lat: detectedLocation.lat,
        lng: detectedLocation.lng,
        label: detectedLocation.postcode
          ? `${detectedLocation.city} · ${detectedLocation.postcode}`
          : `${detectedLocation.city}, UK`,
        postcode: detectedLocation.postcode,
      });
    }
  }, [detectedLocation, gdprPrefs.locationAndIp, locationQuery]);

  // Auto-load known UK outward postcodes automatically when typed into search bar
  useEffect(() => {
    const trimmed = locationQuery.trim();
    if (!trimmed) {
      if (userTouchedLocationRef.current) {
        setSearchedLocation(null);
      }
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
  }, [locationQuery]);

  const localPostcodeMatches = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    if (!q) return [];
    return Object.entries(UK_OUTWARD_COORDS)
      .filter(
        ([code, info]) =>
          code.toLowerCase().includes(q) ||
          info.label.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [locationQuery]);

  const publicProperties = useMemo(
    () =>
      properties.filter(
        (p) =>
          p.publicListed &&
          p.adminStatus === 'Verified' &&
          p.rentPcm <= MAX_ADVERTISED_RENT_PCM
      ),
    [properties]
  );

  const filteredProperties = useMemo(() => {
    return publicProperties.filter((prop) => {
      const q = locationQuery.trim().toLowerCase();
      if (q) {
        const haystack =
          `${prop.area} ${prop.city} ${prop.postcode} ${prop.addressLine} ${prop.title}`.toLowerCase();
        const extracted = extractPostcodeOrAreaToken(q).toLowerCase();
        const firstSegment = q.split(',')[0]?.trim() || q;
        if (
          !haystack.includes(q) &&
          !haystack.includes(extracted) &&
          !haystack.includes(firstSegment)
        ) {
          return false;
        }
      }

      if (selectedType !== 'All' && prop.propertyType !== selectedType) {
        return false;
      }

      if (minBedrooms === 'studio') {
        if (prop.bedrooms !== 0) return false;
      } else if (minBedrooms !== 'any') {
        const min = Number(minBedrooms);
        if (prop.bedrooms < min) return false;
      }

      if (maxRent !== 'any') {
        const cap = Number(maxRent);
        if (prop.rentPcm > cap) return false;
      }

      return true;
    });
  }, [publicProperties, locationQuery, selectedType, minBedrooms, maxRent]);

  const tourTargetProperties = useMemo(() => {
    const targetIds =
      compareIds.length > 0 ? compareIds : savedPropertyIds.slice(0, 4);
    return targetIds
      .map((id) => publicProperties.find((p) => p.id === id))
      .filter((p): p is (typeof publicProperties)[number] => Boolean(p));
  }, [compareIds, savedPropertyIds, publicProperties]);

  const handleCardCompare = async (
    e: React.MouseEvent,
    propertyId: string
  ) => {
    e.stopPropagation();
    const res = await toggleCompareProperty(propertyId);
    if (!res.ok && res.reason) {
      setCompareToast(res.reason);
      window.setTimeout(() => setCompareToast(null), 2600);
    }
  };

  const handleSaveCurrentSearchAlert = async () => {
    const areaPart = locationQuery.trim() || 'All UK Areas';
    const typePart = selectedType === 'All' ? 'Homes' : `${selectedType}s`;
    const bedPart =
      minBedrooms === 'any'
        ? ''
        : minBedrooms === 'studio'
        ? ' · Studio'
        : ` · ${minBedrooms}+ Beds`;
    const rentLimit =
      maxRent === 'any' ? MAX_ADVERTISED_RENT_PCM : Number(maxRent) || MAX_ADVERTISED_RENT_PCM;
    const rentPart =
      maxRent === 'any' ? '' : ` · ≤ £${rentLimit.toLocaleString('en-GB')}`;

    const label = `${areaPart} · ${typePart}${bedPart}${rentPart}`.slice(0, 80);
    const parsedBeds =
      minBedrooms === 'any'
        ? -1
        : minBedrooms === 'studio'
        ? 0
        : Number(minBedrooms) || -1;

    const res = await saveSearchAlert({
      label,
      locationQuery: locationQuery.trim(),
      propertyType: selectedType,
      minBedrooms: parsedBeds,
      maxRentPcm: rentLimit,
      petFriendlyOnly: false,
      alertsEnabled: true,
    });

    if (res.ok) {
      setAlertFeedback(`Saved alert: ${label}`);
    } else if (res.error) {
      setAlertFeedback(res.error);
    }
    window.setTimeout(() => setAlertFeedback(null), 3500);
  };

  const selectedProperty = selectedPublicPropertyId
    ? properties.find((p) => p.id === selectedPublicPropertyId) ?? null
    : null;

  if (selectedProperty) {
    return (
      <PublicPropertyDetail
        property={selectedProperty}
        onBack={() => setSelectedPublicPropertyId(null)}
      />
    );
  }

  const hasActiveFilters =
    locationQuery !== '' ||
    selectedType !== 'All' ||
    minBedrooms !== 'any' ||
    maxRent !== 'any' ||
    searchedLocation !== null;

  const resetFilters = () => {
    userTouchedLocationRef.current = true;
    setLocationQuery('');
    setSelectedType('All');
    setMinBedrooms('any');
    setMaxRent('any');
    setSearchedLocation(null);
    setDropdownOpen(false);
    resetSession();
  };

  const revealMapOnScreen = () => {
    if (viewMode === 'grid') {
      setViewMode('all');
    }
    window.setTimeout(() => {
      document
        .getElementById('neighbourhood-map-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleUseCurrentLocation = async () => {
    userTouchedLocationRef.current = true;
    const gpsLoc = await requestPreciseGpsLocation();
    if (gpsLoc) {
      setSearchedLocation({
        lat: gpsLoc.lat,
        lng: gpsLoc.lng,
        label: gpsLoc.postcode
          ? `${gpsLoc.city} · ${gpsLoc.postcode}`
          : `${gpsLoc.city}${gpsLoc.countryCode ? `, ${gpsLoc.countryCode}` : ''}`,
        postcode: gpsLoc.postcode,
      });
      revealMapOnScreen();
    } else if (detectedLocation) {
      setSearchedLocation({
        lat: detectedLocation.lat,
        lng: detectedLocation.lng,
        label: `${detectedLocation.city}${detectedLocation.countryCode ? `, ${detectedLocation.countryCode}` : ''}`,
        postcode: detectedLocation.postcode,
      });
      revealMapOnScreen();
    }
  };

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;

    const text = prediction.text?.text || '';
    const token = extractPostcodeOrAreaToken(text);
    setLocationQuery(token.length >= 2 && token.length <= 8 ? token : text);
    setDropdownOpen(false);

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
          postcode: token.length <= 8 ? token : undefined,
        });
        revealMapOnScreen();
      }
    } catch {
      const outward = text.toUpperCase().match(/\b([A-Z]{1,2}\d[A-Z\d]?)\b/)?.[1];
      if (outward && UK_OUTWARD_COORDS[outward]) {
        const match = UK_OUTWARD_COORDS[outward];
        setSearchedLocation({
          lat: match.lat,
          lng: match.lng,
          label: match.label,
          postcode: outward,
        });
        revealMapOnScreen();
      }
    } finally {
      resetSession();
    }
  };

  const handleSelectQuickPostcode = (
    code: string,
    coords: { lat: number; lng: number; label: string }
  ) => {
    setLocationQuery(code);
    setSearchedLocation({
      lat: coords.lat,
      lng: coords.lng,
      label: coords.label,
      postcode: code,
    });
    setDropdownOpen(false);
    revealMapOnScreen();
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    const trimmed = locationQuery.trim();
    if (!trimmed) return;

    const outward = trimmed.split(/\s+/)[0]?.toUpperCase();
    if (outward && UK_OUTWARD_COORDS[outward]) {
      const match = UK_OUTWARD_COORDS[outward];
      setSearchedLocation({
        lat: match.lat,
        lng: match.lng,
        label: match.label,
        postcode: outward,
      });
      revealMapOnScreen();
      return;
    }

    if (suggestions.length > 0) {
      await handleSelectSuggestion(suggestions[0]);
      return;
    }

    if (placesLib) {
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
        const { suggestions: quickRes } =
          await AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: trimmed,
            includedRegionCodes: ['gb'],
            sessionToken: new AutocompleteSessionToken(),
          });
        if (quickRes.length > 0) {
          await handleSelectSuggestion(quickRes[0]);
        }
      } catch {
        // Fallback handled gracefully by keeping filtered results
      }
    }
  };

  return (
    <div className="bg-[#F4F7FB]">
      {/* Full-Width Editorial Header Image (Fluid Height for Mobile, iPad & Desktop) */}
      <section className="relative overflow-hidden border-b border-blue-200 bg-[#102B4E]">
        <img
          src="/assets/aistudio/header_blue_12d25cb4.jpeg"
          alt="Sunlit UK residential kitchen and living space in soft coastal blue"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Measured Blue-Slate Gradient Scrim for Crisp White Editorial Serif Legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2444]/95 via-[#0D2444]/50 to-[#0D2444]/35" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-10 min-h-[380px] sm:min-h-[440px] flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-blue-100">
            <span className="tracking-wide font-medium">
              London &amp; Manchester · UK Residential Lettings
            </span>
          </div>

          <div className="space-y-4 sm:space-y-5">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-sm tracking-[0.14em] sm:tracking-[0.16em] text-blue-100 font-medium uppercase">
                mols.network · Multiple Open Listing Service
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-medium text-white tracking-tight leading-[1.06] mt-1.5 [text-wrap:balance]">
                Curated homes to let across the UK
              </h1>
            </div>

            {/* Integrated Search Bar with Live UK Postcode Autocomplete + Auto Location */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white/95 backdrop-blur-md border border-blue-200/80 rounded-2xl p-3 sm:p-3.5 shadow-lg space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
                <div
                  ref={searchWrapperRef}
                  className="sm:col-span-2 lg:col-span-5 relative"
                >
                  <Search className="w-4 h-4 text-[#163A6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="search-location"
                    type="text"
                    aria-label="UK postcode or area"
                    autoComplete="off"
                    value={locationQuery}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      userTouchedLocationRef.current = true;
                      setLocationQuery(e.target.value);
                      setDropdownOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setDropdownOpen(false);
                    }}
                    placeholder="UK postcode or area (e.g. SW7, SW1A, M20)..."
                    className="w-full pl-9 pr-20 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-[11px] font-semibold bg-[#163A6B] text-white rounded-md hover:bg-[#102B4E]"
                  >
                    Locate
                  </button>

                  {dropdownOpen &&
                    (suggestions.length > 0 ||
                      localPostcodeMatches.length > 0 ||
                      suggestionsLoading) && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-blue-200 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto">
                        {suggestionsLoading && (
                          <div className="px-3.5 py-2 text-xs text-slate-500">
                            Searching UK postcodes &amp; areas...
                          </div>
                        )}

                        {suggestions.map((sug, idx) => {
                          const mainText =
                            sug.placePrediction?.text?.text || 'UK Location';
                          return (
                            <button
                              key={`g-${sug.placePrediction?.placeId ?? idx}`}
                              type="button"
                              onClick={() => {
                                userTouchedLocationRef.current = true;
                                void handleSelectSuggestion(sug);
                              }}
                              className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-blue-50 flex items-center gap-2 border-b border-slate-100 last:border-b-0"
                            >
                              <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                              <span className="font-medium text-slate-900 truncate">
                                {mainText}
                              </span>
                            </button>
                          );
                        })}

                        {localPostcodeMatches.length > 0 && (
                          <div className="bg-blue-50/50 border-t border-blue-100">
                            <p className="px-3.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-blue-800">
                              Quick UK Postcode Areas
                            </p>
                            {localPostcodeMatches.map(([code, info]) => (
                              <button
                                key={`local-${code}`}
                                type="button"
                                onClick={() => {
                                  userTouchedLocationRef.current = true;
                                  handleSelectQuickPostcode(code, info);
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs hover:bg-blue-100/70 flex items-center justify-between gap-2"
                              >
                                <span className="font-medium text-slate-900">
                                  {info.label}
                                </span>
                                <span className="font-mono text-[11px] font-semibold text-blue-700">
                                  {code}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Property type"
                    value={selectedType}
                    onChange={(e) =>
                      setSelectedType(e.target.value as 'All' | PropertyType)
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type === 'All' ? 'All Types' : type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Bedrooms"
                    value={minBedrooms}
                    onChange={(e) => setMinBedrooms(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="any">Any Beds</option>
                    <option value="studio">Studio</option>
                    <option value="1">1+ Bed</option>
                    <option value="2">2+ Beds</option>
                    <option value="3">3+ Beds</option>
                    <option value="4">4+ Beds</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2">
                  <select
                    aria-label="Maximum monthly rent"
                    value={maxRent}
                    onChange={(e) => setMaxRent(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="any">Any Rent (Max £7,500)</option>
                    <option value="3000">Up to £3,000</option>
                    <option value="4000">Up to £4,000</option>
                    <option value="5000">Up to £5,000</option>
                    <option value="6500">Up to £6,500</option>
                    <option value="7500">Up to £7,500</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      aria-label="Reset search filters"
                      className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-[#163A6B] hover:bg-blue-100 shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Optional GPS Map Centring & Save Search Alert Actions */}
              <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveCurrentSearchAlert()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#163A6B] bg-white border border-blue-200 rounded-md hover:bg-blue-50 whitespace-nowrap"
                  >
                    <Bell className="w-3 h-3" />
                    <span>Save Search Alert</span>
                  </button>
                  {savedSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={() => openTenantHub('alerts')}
                      className="text-[11px] font-semibold text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Manage Alerts ({savedSearches.length}) →
                    </button>
                  )}
                  {alertFeedback && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <Check className="w-3 h-3" />
                      <span>{alertFeedback}</span>
                    </span>
                  )}
                  {gpsError && (
                    <span className="text-[11px] text-amber-700">{gpsError}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleUseCurrentLocation()}
                  disabled={detectingLocation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap ml-auto"
                >
                  <LocateFixed className="w-3 h-3" />
                  <span>Use My GPS Location</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Main Content with Blue Side Rail + Editorial Property Grid + Full-Width Map */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {viewMode === 'map' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E]">
                  Interactive Neighbourhood Map
                </h2>
                <p className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                  Showing {filteredProperties.length} of{' '}
                  {publicProperties.length} available homes
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-blue-100/80 rounded-lg max-w-full overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setViewMode('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-[#163A6B] hover:bg-white/60 whitespace-nowrap shrink-0"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Homes &amp; Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-[#163A6B] hover:bg-white/60 whitespace-nowrap shrink-0"
                >
                  <span>Grid Only</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors bg-[#163A6B] text-white shadow-sm whitespace-nowrap shrink-0"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Map Only</span>
                </button>
              </div>
            </div>

            {filteredProperties.length === 0 && !searchedLocation ? (
              <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center">
                <p className="font-display text-xl font-semibold text-slate-900">
                  No matching properties found
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                >
                  Show All Homes
                </button>
              </div>
            ) : (
              <div id="neighbourhood-map-section">
                <InteractivePropertyMap
                  properties={filteredProperties}
                  mode="public"
                  searchedLocation={searchedLocation}
                  onSelectProperty={(p) => setSelectedPublicPropertyId(p.id)}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Blue Side Rail (Collapsible on Mobile & iPad Portrait, Always Open on Desktop) */}
              <aside className="lg:col-span-3 bg-gradient-to-b from-[#13345E] to-[#1D4E89] text-white rounded-2xl p-4 sm:p-5 space-y-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] tracking-[0.14em] text-blue-200 uppercase font-medium">
                      UK Neighbourhoods
                    </p>
                    <h2 className="font-display text-2xl font-medium text-white mt-0.5">
                      Explore by area
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    aria-expanded={mobileFiltersOpen}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 border border-blue-300/30 text-xs font-semibold text-white"
                  >
                    <span>{mobileFiltersOpen ? 'Hide' : 'Areas'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileFiltersOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <div
                  className={`${
                    mobileFiltersOpen ? 'block' : 'hidden'
                  } lg:block space-y-5`}
                >
                  {/* Unique Architectural Graphic */}
                  <div className="hidden sm:block bg-[#0F294A]/50 border border-blue-300/20 rounded-xl p-3">
                    <UniqueUkSkylineGraphic variant="rail" />
                  </div>

                  {/* Quick Area Filters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {QUICK_AREAS.map((item) => {
                      const active =
                        locationQuery.toLowerCase() === item.query.toLowerCase();
                      return (
                        <button
                          key={item.query}
                          type="button"
                          onClick={() => {
                            userTouchedLocationRef.current = true;
                            setLocationQuery(active ? '' : item.query);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                            active
                              ? 'bg-white text-[#102B4E] font-semibold'
                              : 'bg-white/10 text-blue-50 hover:bg-white/20'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <MapPin className="w-3.5 h-3.5 shrink-0 opacity-80" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ArrowRight className="w-3 h-3 shrink-0 opacity-70" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Property Type Pills in Blue Rail */}
                  <div className="pt-4 border-t border-blue-300/20 space-y-2.5">
                    <p className="text-[11px] tracking-[0.12em] text-blue-200 uppercase font-medium">
                      Home Styles
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-2 gap-1.5">
                      {PROPERTY_TYPES.map((type) => {
                        const active = selectedType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setSelectedType(type)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors text-center ${
                              active
                                ? 'bg-sky-300 text-[#0F294A] font-semibold'
                                : 'bg-[#0F294A]/50 text-blue-100 hover:bg-[#0F294A]/80'
                            }`}
                          >
                            {type === 'All' ? 'All Homes' : type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Map Jump in Blue Side Rail */}
                  <div className="pt-4 border-t border-blue-300/20">
                    <button
                      type="button"
                      onClick={() => {
                        if (viewMode === 'grid') setViewMode('all');
                        setTimeout(() => {
                          document
                            .getElementById('neighbourhood-map-section')
                            ?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start',
                            });
                        }, 50);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold bg-sky-400/20 border border-sky-300/40 text-white hover:bg-sky-400/30 transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <MapIcon className="w-3.5 h-3.5 text-sky-200" />
                        <span>Jump to Live UK Map</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-sky-200" />
                    </button>
                  </div>
                </div>
              </aside>

              {/* Right Main Collection */}
              <div className="lg:col-span-9 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E]">
                      Available Rental Properties
                    </h2>
                    <p className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                      Showing {filteredProperties.length} of{' '}
                      {publicProperties.length} available homes
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-blue-100/80 rounded-lg max-w-full overflow-x-auto no-scrollbar">
                    <button
                      type="button"
                      onClick={() => setViewMode('all')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        viewMode === 'all'
                          ? 'bg-[#163A6B] text-white shadow-sm'
                          : 'text-[#163A6B] hover:bg-white/60'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Homes &amp; Map</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        viewMode === 'grid'
                          ? 'bg-[#163A6B] text-white shadow-sm'
                          : 'text-[#163A6B] hover:bg-white/60'
                      }`}
                    >
                      <span>Grid Only</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('map')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-[#163A6B] hover:bg-white/60 whitespace-nowrap shrink-0"
                    >
                      <MapIcon className="w-3.5 h-3.5" />
                      <span>Map Only</span>
                    </button>
                  </div>
                </div>

                {filteredProperties.length === 0 ? (
                  <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center">
                    <p className="font-display text-xl font-semibold text-slate-900">
                      {searchedLocation
                        ? `No listings currently listed at ${searchedLocation.label}`
                        : 'No matching properties found'}
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                    >
                      Show All Homes
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                    {filteredProperties.map((prop) => {
                      const listingAgent = agents[prop.listingAgentId];
                      const isSaved = Boolean(savedItemsById[prop.id]);
                      const isComparing = compareIds.includes(prop.id);
                      return (
                        <article
                          key={prop.id}
                          onClick={() => setSelectedPublicPropertyId(prop.id)}
                          className="group bg-white border border-blue-100 rounded-2xl overflow-hidden cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg hover:border-blue-300 flex flex-col"
                        >
                          {/* Editorial Photo Card */}
                          <div className="relative overflow-hidden bg-slate-100">
                            <PropertyImage
                              src={prop.imageUrl}
                              alt={`${prop.title} — ${prop.area}`}
                              className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0D2444]/85 via-transparent to-[#0D2444]/45" />

                            <div className="absolute top-3 left-3.5 right-24 text-white">
                              <h3 className="font-display text-xl font-medium leading-tight drop-shadow-sm">
                                {prop.area} {prop.propertyType}
                              </h3>
                              <p className="text-[11px] tracking-[0.12em] uppercase text-blue-100 mt-0.5">
                                {prop.city} · {formatCurrencyPcm(prop.rentPcm)}
                              </p>
                            </div>

                            {/* Save & Compare Controls */}
                            <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleSavedProperty(prop.id);
                                }}
                                aria-label={
                                  isSaved ? 'Remove from saved' : 'Save home'
                                }
                                title={
                                  isSaved ? 'Remove from saved' : 'Save home'
                                }
                                className={`p-2 rounded-lg shadow-sm transition-colors ${
                                  isSaved
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-white/95 text-[#102B4E] hover:text-rose-600'
                                }`}
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    isSaved ? 'fill-white' : ''
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={(e) =>
                                  void handleCardCompare(e, prop.id)
                                }
                                aria-label={
                                  isComparing
                                    ? 'Remove from comparison'
                                    : 'Add to comparison'
                                }
                                title={
                                  isComparing
                                    ? 'In comparison (max 4)'
                                    : 'Compare side by side'
                                }
                                className={`p-2 rounded-lg shadow-sm transition-colors ${
                                  isComparing
                                    ? 'bg-[#163A6B] text-white'
                                    : 'bg-white/95 text-[#102B4E] hover:bg-blue-50'
                                }`}
                              >
                                <Scale className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
                              <span className="font-mono font-medium">
                                {formatBedrooms(prop.bedrooms)} · {prop.postcode}
                              </span>
                              <span className="font-medium underline underline-offset-4">
                                View
                              </span>
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                            <div>
                              <h4 className="font-sans text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                                {prop.addressLine}
                              </h4>
                              <p className="text-xs text-slate-500 mt-0.5 truncate">
                                {prop.title}
                              </p>
                            </div>

                            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {firebaseUser ? (
                                  <>
                                    <AgentMonogram
                                      agentId={prop.listingAgentId}
                                      label={listingAgent?.agencyName}
                                    />
                                    <span className="text-xs text-slate-700 font-medium truncate">
                                      {listingAgent?.agencyName ??
                                        'Verified Network Agency'}
                                    </span>
                                    {listingAgent?.status === 'Approved' && (
                                      <span
                                        title="Verified UK/Network Agency"
                                        className="inline-flex shrink-0"
                                      >
                                        <ShieldCheck
                                          aria-label="Verified Office"
                                          className="w-3.5 h-3.5 text-emerald-600"
                                        />
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 inline-flex items-center justify-center shrink-0">
                                      <Lock className="w-3 h-3 text-slate-500" />
                                    </span>
                                    <span className="text-xs text-slate-600 font-medium truncate">
                                      Agency &amp; agent visible after sign-in
                                    </span>
                                  </>
                                )}
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {viewMode !== 'grid' &&
              (filteredProperties.length > 0 || Boolean(searchedLocation)) && (
                <div
                  id="neighbourhood-map-section"
                  className="pt-6 border-t border-blue-200/80 space-y-4"
                >
                  <h3 className="font-display text-2xl font-semibold text-[#102B4E]">
                    Explore London &amp; Manchester Lettings
                  </h3>
                  <InteractivePropertyMap
                    properties={filteredProperties}
                    mode="public"
                    searchedLocation={searchedLocation}
                    onSelectProperty={(p) => setSelectedPublicPropertyId(p.id)}
                  />
                </div>
              )}
          </>
        )}

        {/* UK Renting & Landlord Advice Guides Preview */}
        <div className="pt-8 border-t border-blue-200/80 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Renters’ Desk · Advice &amp; Guides
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] mt-0.5">
                Schools, deposits, movers, connections &amp; landlord rules
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openGuideArticle(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163A6B] hover:underline"
            >
              <span>All Guides &amp; Visual Q&amp;A</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                id: 'school-network',
                kicker: 'Schools & Area · 5 min read',
                title: 'School Catchments & Family Moves',
                summary:
                  'Ofsted distance tie-breakers, admissions cut-offs, and Tube/Metrolink commutes.',
                img: '/assets/aistudio/photo_house3_aafa2cac.jpeg',
                alt: 'London brick townhouse and courtyard garden',
              },
              {
                id: 'deposits-and-inventory',
                kicker: 'Deposits & Money · 4 min read',
                title: 'Deposits, 5-Week Caps & Inventories',
                summary:
                  'TDS/DPS registration rules, zero admin fees, and check-in evidence tips.',
                img: '/assets/aistudio/home33_d6e43c89.jpeg',
                alt: 'Period London reception room with chandelier and velvet upholstery',
              },
              {
                id: 'home-connections',
                kicker: 'Movers & Connections · 5 min read',
                title: 'Removals, Broadband & Utility Setup',
                summary:
                  'Day-one meter photos, parking bay suspensions, full-fibre Wi-Fi, and Council Tax.',
                img: '/assets/aistudio/houses_f7cf2121.jpeg',
                alt: 'Bespoke navy kitchen with marble island and brass pendant lamps',
              },
              {
                id: 'landlord-requirements',
                kicker: 'Landlord Requirements · 6 min read',
                title: 'Gas, EICR, EPC & Legal Checklists',
                summary:
                  'Mandatory CP12, electrical testing, smoke/CO alarms, and Right to Rent rules.',
                img: '/assets/aistudio/kensngton_house_e94e1ad6.jpeg',
                alt: 'Sunlit London living room with steel-framed garden doors',
              },
            ].map((card) => (
              <article
                key={card.id}
                onClick={() => openGuideArticle(card.id)}
                className="group bg-white border border-blue-100 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="overflow-hidden bg-slate-100">
                  <PropertyImage
                    src={card.img}
                    alt={card.alt}
                    className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    <p className="text-[11px] text-slate-500">{card.kicker}</p>
                    <h3 className="font-sans text-sm font-semibold text-[#102B4E] group-hover:text-blue-700 mt-1">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {card.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#163A6B] pt-1">
                    <span>Read guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {compareToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#0E2646] text-white text-xs font-semibold shadow-lg">
          {compareToast}
        </div>
      )}

      {(savedPropertyIds.length > 0 || compareIds.length > 0) && (
        <div className="sticky bottom-0 z-30 bg-[#0E2646]/95 backdrop-blur-md text-white border-t border-blue-700/60 shadow-lg">
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => openTenantHub('saved')}
                className="inline-flex items-center gap-1.5 font-semibold hover:text-sky-200 whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                <span className="tabular-nums">
                  {savedPropertyIds.length} Saved
                </span>
              </button>
              <span className="text-blue-400/70" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => openTenantHub('compare')}
                className="inline-flex items-center gap-1.5 font-semibold hover:text-sky-200 whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5 text-sky-300" />
                <span className="tabular-nums">
                  Compare ({compareIds.length}/4)
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {compareIds.length >= 2 && (
                <button
                  type="button"
                  onClick={() => openTenantHub('compare')}
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 font-semibold whitespace-nowrap"
                >
                  <span>Compare Side by Side</span>
                </button>
              )}
              {tourTargetProperties.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTourSchedulerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-400 text-[#0E2646] hover:bg-sky-300 font-semibold whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    Book Viewing
                    {tourTargetProperties.length > 1
                      ? ` Tour (${tourTargetProperties.length})`
                      : ''}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ViewingSchedulerModal
        open={tourSchedulerOpen}
        initialProperties={tourTargetProperties}
        onClose={() => setTourSchedulerOpen(false)}
      />
    </div>
  );
};
