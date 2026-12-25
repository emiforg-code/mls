import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowRight,
  Bus,
  Compass,
  Dumbbell,
  GraduationCap,
  Heart,
  LocateFixed,
  Lock,
  MapPin,
  ShoppingBag,
  Stethoscope,
  Train,
} from 'lucide-react';
import { AgentId, PropertyListing } from '../types';
import { useNetwork } from '../context/NetworkContext';
import { useConsentLocation } from '../context/ConsentLocationContext';
import { PropertyImage } from './PropertyImage';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';

export interface SearchedMapLocation {
  lat: number;
  lng: number;
  label: string;
  postcode?: string;
}

interface InteractivePropertyMapProps {
  properties: PropertyListing[];
  mode: 'public' | 'agent';
  activeAgentId?: AgentId;
  searchedLocation?: SearchedMapLocation | null;
  onSelectProperty: (property: PropertyListing) => void;
}

interface PropertyMapMeta {
  lat: number;
  lng: number;
  zone: string;
  station: string;
}

type AmenityCategoryId = 'transit' | 'schools' | 'clinics' | 'shops' | 'sports';

interface AmenityCategoryConfig {
  id: AmenityCategoryId;
  label: string;
  shortTag: string;
  includedTypes: string[];
  radius: number;
  bgClass: string;
  activeChipClass: string;
  badgeTextClass: string;
}

interface NearbyPlaceItem {
  id: string;
  categoryId: AmenityCategoryId;
  displayName: string;
  typeLabel: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  attributions: { provider: string; providerURI: string | null }[];
}

type ActiveInfoState =
  | {
      kind: 'property';
      property: PropertyListing;
      meta: PropertyMapMeta;
      anchor: google.maps.marker.AdvancedMarkerElement;
    }
  | {
      kind: 'amenity';
      item: NearbyPlaceItem;
      anchor: google.maps.marker.AdvancedMarkerElement;
    }
  | null;

const AMENITY_CATEGORIES: AmenityCategoryConfig[] = [
  {
    id: 'transit',
    label: 'Metro & Bus Stops',
    shortTag: 'Transit',
    includedTypes: [
      'subway_station',
      'light_rail_station',
      'train_station',
      'bus_stop',
      'bus_station',
    ],
    radius: 1400,
    bgClass: 'bg-sky-600 text-white border-white',
    activeChipClass: 'bg-sky-600 text-white border-sky-700 shadow-xs',
    badgeTextClass: 'text-sky-700',
  },
  {
    id: 'schools',
    label: 'Schools & Nurseries',
    shortTag: 'School',
    includedTypes: [
      'school',
      'primary_school',
      'secondary_school',
      'preschool',
      'child_care_agency',
    ],
    radius: 1600,
    bgClass: 'bg-amber-600 text-white border-white',
    activeChipClass: 'bg-amber-600 text-white border-amber-700 shadow-xs',
    badgeTextClass: 'text-amber-700',
  },
  {
    id: 'clinics',
    label: 'Clinics & Health',
    shortTag: 'Clinic',
    includedTypes: [
      'medical_clinic',
      'doctor',
      'hospital',
      'pharmacy',
      'dental_clinic',
    ],
    radius: 1800,
    bgClass: 'bg-rose-600 text-white border-white',
    activeChipClass: 'bg-rose-600 text-white border-rose-700 shadow-xs',
    badgeTextClass: 'text-rose-700',
  },
  {
    id: 'shops',
    label: 'Shops & Groceries',
    shortTag: 'Shop',
    includedTypes: [
      'supermarket',
      'grocery_store',
      'convenience_store',
      'shopping_mall',
    ],
    radius: 1500,
    bgClass: 'bg-emerald-600 text-white border-white',
    activeChipClass: 'bg-emerald-600 text-white border-emerald-700 shadow-xs',
    badgeTextClass: 'text-emerald-700',
  },
  {
    id: 'sports',
    label: 'Sport, Golf & Gym',
    shortTag: 'Sport',
    includedTypes: [
      'gym',
      'fitness_center',
      'sports_complex',
      'golf_course',
      'swimming_pool',
    ],
    radius: 3500,
    bgClass: 'bg-violet-600 text-white border-white',
    activeChipClass: 'bg-violet-600 text-white border-violet-700 shadow-xs',
    badgeTextClass: 'text-violet-700',
  },
];

const PROPERTY_GEO_META: Record<string, PropertyMapMeta> = {
  'prop-1': {
    lat: 51.4945,
    lng: -0.1829,
    zone: 'SW7',
    station: 'South Kensington · 3 min walk',
  },
  'prop-2': {
    lat: 51.4543,
    lng: -0.1419,
    zone: 'SW4',
    station: 'Clapham South · 5 min walk',
  },
  'prop-3': {
    lat: 51.5015,
    lng: -0.0173,
    zone: 'E14',
    station: 'Canary Wharf · 2 min walk',
  },
  'prop-4': {
    lat: 51.5453,
    lng: -0.1003,
    zone: 'N1',
    station: 'Highbury & Islington · 6 min walk',
  },
  'prop-5': {
    lat: 51.5256,
    lng: -0.0799,
    zone: 'EC2A',
    station: 'Shoreditch High St · 4 min walk',
  },
  'prop-6': {
    lat: 53.4248,
    lng: -2.2446,
    zone: 'M20',
    station: 'Burton Rd Metrolink · 4 min walk',
  },
};

export const UK_OUTWARD_COORDS: Record<
  string,
  { lat: number; lng: number; label: string; station: string }
> = {
  SW7: {
    lat: 51.4945,
    lng: -0.1829,
    label: 'South Kensington · SW7',
    station: 'South Kensington Underground',
  },
  SW3: {
    lat: 51.4875,
    lng: -0.1687,
    label: 'Chelsea · SW3',
    station: 'Sloane Square Underground',
  },
  SW4: {
    lat: 51.4543,
    lng: -0.1419,
    label: 'Clapham · SW4',
    station: 'Clapham Common Underground',
  },
  SW1A: {
    lat: 51.5014,
    lng: -0.1419,
    label: 'Westminster · SW1A',
    station: 'Westminster Underground',
  },
  E14: {
    lat: 51.5015,
    lng: -0.0173,
    label: 'Canary Wharf · E14',
    station: 'Canary Wharf Underground',
  },
  N1: {
    lat: 51.5453,
    lng: -0.1003,
    label: 'Islington · N1',
    station: 'Highbury & Islington Station',
  },
  EC2A: {
    lat: 51.5256,
    lng: -0.0799,
    label: 'Shoreditch · EC2A',
    station: 'Shoreditch High St Overground',
  },
  M20: {
    lat: 53.4248,
    lng: -2.2446,
    label: 'West Didsbury · M20',
    station: 'West Didsbury Metrolink',
  },
  M1: {
    lat: 53.4774,
    lng: -2.2309,
    label: 'Manchester City · M1',
    station: 'Manchester Piccadilly',
  },
  W8: {
    lat: 51.5014,
    lng: -0.1937,
    label: 'Kensington · W8',
    station: 'High Street Kensington',
  },
  W1: {
    lat: 51.5142,
    lng: -0.1494,
    label: 'Mayfair & Marylebone · W1',
    station: 'Bond Street Underground',
  },
  SE1: {
    lat: 51.5045,
    lng: -0.0865,
    label: 'Southwark & London Bridge · SE1',
    station: 'London Bridge Station',
  },
  WC2: {
    lat: 51.5117,
    lng: -0.1233,
    label: 'Covent Garden · WC2',
    station: 'Covent Garden Underground',
  },
  NW1: {
    lat: 51.5315,
    lng: -0.1434,
    label: 'Camden & Regent’s Park · NW1',
    station: 'Camden Town Underground',
  },
  W2: {
    lat: 51.5152,
    lng: -0.1755,
    label: 'Paddington & Bayswater · W2',
    station: 'Paddington Station (Elizabeth Line)',
  },
  W6: {
    lat: 51.4912,
    lng: -0.2237,
    label: 'Hammersmith & Fulham · W6',
    station: 'Hammersmith Underground',
  },
  SW11: {
    lat: 51.4791,
    lng: -0.1445,
    label: 'Nine Elms & Battersea · SW11',
    station: 'Battersea Power Station Underground',
  },
  NW8: {
    lat: 51.5297,
    lng: -0.167,
    label: 'Marylebone & St John’s Wood · NW8',
    station: 'St John’s Wood Underground',
  },
  EC4M: {
    lat: 51.5129,
    lng: -0.0934,
    label: 'City of London · EC4M',
    station: 'Mansion House & St Paul’s Underground',
  },
};

function resolvePropertyGeo(prop: PropertyListing, index: number): PropertyMapMeta {
  const outward = prop.postcode.trim().split(' ')[0]?.toUpperCase() || 'UK';
  const match = UK_OUTWARD_COORDS[outward];

  if (typeof prop.lat === 'number' && typeof prop.lng === 'number') {
    return {
      lat: prop.lat,
      lng: prop.lng,
      zone: outward,
      station: match?.station ?? `${prop.area} · ${outward}`,
    };
  }

  if (PROPERTY_GEO_META[prop.id]) {
    return PROPERTY_GEO_META[prop.id];
  }

  const jitterLat = ((index % 5) - 2) * 0.0022;
  const jitterLng = (((index + 2) % 5) - 2) * 0.0028;

  if (match) {
    return {
      lat: match.lat + jitterLat,
      lng: match.lng + jitterLng,
      zone: outward,
      station: match.station,
    };
  }

  if (prop.city.toLowerCase().includes('manchester') || outward.startsWith('M')) {
    return {
      lat: 53.455 + jitterLat,
      lng: -2.242 + jitterLng,
      zone: outward,
      station: `${prop.area} Metrolink Stop`,
    };
  }

  return {
    lat: 51.5074 + jitterLat,
    lng: -0.1278 + jitterLng,
    zone: outward,
    station: `${prop.area} Station`,
  };
}

function getCategoryIcon(categoryId: AmenityCategoryId) {
  switch (categoryId) {
    case 'transit':
      return <Bus className="w-3.5 h-3.5 shrink-0" />;
    case 'schools':
      return <GraduationCap className="w-3.5 h-3.5 shrink-0" />;
    case 'clinics':
      return <Stethoscope className="w-3.5 h-3.5 shrink-0" />;
    case 'shops':
      return <ShoppingBag className="w-3.5 h-3.5 shrink-0" />;
    case 'sports':
      return <Dumbbell className="w-3.5 h-3.5 shrink-0" />;
  }
}

interface PropertyMarkerItemProps {
  property: PropertyListing;
  meta: PropertyMapMeta;
  isSelected: boolean;
  isPrivate: boolean;
  isAgentTheme: boolean;
  onSelect: (
    property: PropertyListing,
    markerEl: google.maps.marker.AdvancedMarkerElement | null
  ) => void;
}

const PropertyMarkerItem: React.FC<PropertyMarkerItemProps> = ({
  property,
  meta,
  isSelected,
  isPrivate,
  isAgentTheme,
  onSelect,
}) => {
  const [markerEl, setMarkerEl] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const refCallback = useCallback(
    (m: google.maps.marker.AdvancedMarkerElement | null) => {
      setMarkerEl(m);
    },
    []
  );

  const selectedBg = isAgentTheme
    ? 'bg-[#3B0764] text-white scale-110 ring-2 ring-pink-300'
    : 'bg-[#0E2646] text-white scale-110 ring-2 ring-sky-300';
  const defaultBg = isPrivate
    ? 'bg-slate-200 text-slate-700 border border-slate-400 hover:bg-slate-300'
    : isAgentTheme
    ? 'bg-gradient-to-r from-[#6B1385] to-[#BE185D] text-white border border-white/80 hover:opacity-95'
    : 'bg-blue-600 text-white border border-white/80 hover:bg-blue-700';

  return (
    <AdvancedMarker
      ref={refCallback}
      position={{ lat: meta.lat, lng: meta.lng }}
      zIndex={isSelected ? 40 : 15}
      title={`${property.area} · ${formatCurrencyPcm(property.rentPcm)}`}
      onClick={() => onSelect(property, markerEl)}
    >
      <div
        className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold shadow-md transition-transform duration-150 flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
          isSelected ? selectedBg : defaultBg
        }`}
      >
        {isPrivate && <Lock className="w-3 h-3 shrink-0" />}
        <span>£{property.rentPcm.toLocaleString('en-GB')}</span>
        {isAgentTheme ? (
          <span className="px-1 py-0.2 bg-white/20 rounded text-[10px]">
            {property.proposedSplitIntroducing}%
          </span>
        ) : (
          <span className="opacity-85 text-[10px]">{meta.zone}</span>
        )}
      </div>
    </AdvancedMarker>
  );
};

interface AmenityMarkerItemProps {
  item: NearbyPlaceItem;
  category: AmenityCategoryConfig;
  isSelected: boolean;
  onSelect: (
    item: NearbyPlaceItem,
    markerEl: google.maps.marker.AdvancedMarkerElement | null
  ) => void;
}

const AmenityMarkerItem: React.FC<AmenityMarkerItemProps> = ({
  item,
  category,
  isSelected,
  onSelect,
}) => {
  const [markerEl, setMarkerEl] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const refCallback = useCallback(
    (m: google.maps.marker.AdvancedMarkerElement | null) => {
      setMarkerEl(m);
    },
    []
  );

  return (
    <AdvancedMarker
      ref={refCallback}
      position={{ lat: item.lat, lng: item.lng }}
      zIndex={isSelected ? 35 : 8}
      title={`${item.displayName} (${item.typeLabel})`}
      onClick={() => onSelect(item, markerEl)}
    >
      <div
        className={`p-1.5 rounded-full border-2 shadow-md cursor-pointer transition-transform ${
          category.bgClass
        } ${isSelected ? 'scale-125 ring-2 ring-slate-900/40' : 'hover:scale-110'}`}
      >
        {getCategoryIcon(item.categoryId)}
      </div>
    </AdvancedMarker>
  );
};

const TransitLayerController: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const map = useMap();
  const transitLayerRef = useRef<google.maps.TransitLayer | null>(null);

  useEffect(() => {
    if (!map) return;
    if (!transitLayerRef.current) {
      transitLayerRef.current = new google.maps.TransitLayer();
    }
    transitLayerRef.current.setMap(enabled ? map : null);

    return () => {
      transitLayerRef.current?.setMap(null);
    };
  }, [map, enabled]);

  return null;
};

interface CameraControllerProps {
  targetCamera: {
    center: { lat: number; lng: number };
    zoom: number;
    nonce: number;
  } | null;
  fitNonce: number;
  points: { lat: number; lng: number }[];
}

const CameraController: React.FC<CameraControllerProps> = ({
  targetCamera,
  fitNonce,
  points,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !targetCamera) return;
    map.panTo(targetCamera.center);
    map.setZoom(targetCamera.zoom);
  }, [map, targetCamera]);

  useEffect(() => {
    if (!map || fitNonce === 0 || points.length === 0) return;
    if (points.length === 1) {
      map.panTo(points[0]);
      map.setZoom(14);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    points.forEach((pt) => bounds.extend(pt));
    map.fitBounds(bounds, 56);
  }, [map, fitNonce, points]);

  return null;
};

const HAS_MAPS_KEY = Boolean(
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? ''
);

export const InteractivePropertyMap: React.FC<InteractivePropertyMapProps> = ({
  properties,
  mode,
  activeAgentId,
  searchedLocation,
  onSelectProperty,
}) => {
  const {
    agents,
    firebaseUser,
    savedItemsById,
    toggleSavedProperty,
  } = useNetwork();
  const {
    preferences,
    openPrivacySettings,
    detectedLocation,
    requestPreciseGpsLocation,
    detectingLocation,
  } = useConsentLocation();
  const isApiLoaded = useApiIsLoaded();
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const isAgentTheme = mode === 'agent';
  const [userPinLocation, setUserPinLocation] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);

  const [selectedId, setSelectedId] = useState<string>(properties[0]?.id ?? '');
  const [activeInfo, setActiveInfo] = useState<ActiveInfoState>(null);
  const [targetCamera, setTargetCamera] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
    nonce: number;
  } | null>(null);
  const [fitNonce, setFitNonce] = useState<number>(0);

  // Transit layer (bus stops with numbers + metro/tube routes) enabled by default
  const [showTransitLayer, setShowTransitLayer] = useState<boolean>(true);

  // On-demand Nearby Search categories
  const [activeCategories, setActiveCategories] = useState<AmenityCategoryId[]>(
    []
  );
  const [amenityResultsByKey, setAmenityResultsByKey] = useState<
    Record<string, NearbyPlaceItem[]>
  >({});
  const [loadingCategories, setLoadingCategories] = useState<
    AmenityCategoryId[]
  >([]);
  const [amenityErrors, setAmenityErrors] = useState<Record<string, string>>(
    {}
  );

  const nearbyCacheRef = useRef<Record<string, NearbyPlaceItem[]>>({});
  const failedCacheRef = useRef<Set<string>>(new Set());
  const inFlightKeysRef = useRef<Set<string>>(new Set());

  const geoByPropertyId = useMemo(() => {
    const mapData: Record<string, PropertyMapMeta> = {};
    properties.forEach((prop, idx) => {
      mapData[prop.id] = resolvePropertyGeo(prop, idx);
    });
    return mapData;
  }, [properties]);

  const selectedProp =
    properties.find((p) => p.id === selectedId) ?? properties[0];
  const selectedMeta = selectedProp
    ? geoByPropertyId[selectedProp.id]
    : undefined;

  // Pan/zoom automatically whenever searchedLocation changes
  useEffect(() => {
    if (!searchedLocation) return;
    setActiveInfo(null);
    setTargetCamera({
      center: { lat: searchedLocation.lat, lng: searchedLocation.lng },
      zoom: 14,
      nonce: Date.now(),
    });
  }, [searchedLocation]);

  // Center used for Nearby Search: searched UK postcode if active, else selected property, else Central London
  const activeSearchCenter = useMemo(() => {
    if (searchedLocation) {
      return { lat: searchedLocation.lat, lng: searchedLocation.lng };
    }
    if (selectedMeta) {
      return { lat: selectedMeta.lat, lng: selectedMeta.lng };
    }
    return { lat: 51.505, lng: -0.108 };
  }, [searchedLocation, selectedMeta]);

  const focusAreaLabel = useMemo(() => {
    if (searchedLocation) return searchedLocation.label;
    if (selectedProp) return `${selectedProp.area} · ${selectedProp.postcode}`;
    return 'Central London';
  }, [searchedLocation, selectedProp]);

  // Fetch nearby amenities ONLY for toggled categories when GDPR mapsEnhancements is enabled (cached & error-latched)
  useEffect(() => {
    if (
      !isApiLoaded ||
      !placesLib ||
      !preferences.mapsEnhancements ||
      activeCategories.length === 0
    ) {
      return;
    }

    const { Place, SearchNearbyRankPreference } = placesLib;
    const centerLat = activeSearchCenter.lat;
    const centerLng = activeSearchCenter.lng;
    const locKey = `${centerLat.toFixed(3)},${centerLng.toFixed(3)}`;

    activeCategories.forEach((categoryId) => {
      const cacheKey = `${categoryId}:${locKey}`;
      if (
        nearbyCacheRef.current[cacheKey] ||
        failedCacheRef.current.has(cacheKey) ||
        inFlightKeysRef.current.has(cacheKey)
      ) {
        return;
      }

      const config = AMENITY_CATEGORIES.find((c) => c.id === categoryId);
      if (!config) return;

      inFlightKeysRef.current.add(cacheKey);
      setLoadingCategories((prev) =>
        prev.includes(categoryId) ? prev : [...prev, categoryId]
      );

      const request: google.maps.places.SearchNearbyRequest = {
        fields: [
          'id',
          'displayName',
          'location',
          'formattedAddress',
          'primaryTypeDisplayName',
        ],
        locationRestriction: {
          center: { lat: centerLat, lng: centerLng },
          radius: config.radius,
        },
        includedTypes: config.includedTypes,
        maxResultCount: 10,
        rankPreference: SearchNearbyRankPreference.DISTANCE,
        language: 'en-GB',
        region: 'gb',
        internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
      };

      Place.searchNearby(request)
        .then(({ places }) => {
          const items: NearbyPlaceItem[] = places
            .filter((p) => Boolean(p.location))
            .map((p, idx) => ({
              id: p.id || `${categoryId}-${idx}`,
              categoryId,
              displayName: p.displayName || config.shortTag,
              typeLabel: p.primaryTypeDisplayName || config.shortTag,
              formattedAddress: p.formattedAddress || '',
              lat: p.location!.lat(),
              lng: p.location!.lng(),
              attributions: (p.attributions || [])
                .filter((a) => Boolean(a.provider))
                .map((a) => ({
                  provider: a.provider || '',
                  providerURI: a.providerURI ?? null,
                })),
            }));

          nearbyCacheRef.current[cacheKey] = items;
          setAmenityResultsByKey((prev) => ({
            ...prev,
            [cacheKey]: items,
          }));
        })
        .catch(() => {
          failedCacheRef.current.add(cacheKey);
          setAmenityErrors((prev) => ({
            ...prev,
            [categoryId]: `Could not load ${config.label.toLowerCase()} here.`,
          }));
        })
        .finally(() => {
          inFlightKeysRef.current.delete(cacheKey);
          setLoadingCategories((prev) => prev.filter((c) => c !== categoryId));
        });
    });
  }, [
    isApiLoaded,
    placesLib,
    preferences.mapsEnhancements,
    activeCategories,
    activeSearchCenter,
  ]);

  const activeLocKey = `${activeSearchCenter.lat.toFixed(
    3
  )},${activeSearchCenter.lng.toFixed(3)}`;

  const visibleAmenities = useMemo(() => {
    const combined: NearbyPlaceItem[] = [];
    const seenIds = new Set<string>();
    activeCategories.forEach((catId) => {
      const key = `${catId}:${activeLocKey}`;
      const list = amenityResultsByKey[key] ?? [];
      list.forEach((item) => {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          combined.push(item);
        }
      });
    });
    return combined;
  }, [activeCategories, activeLocKey, amenityResultsByKey]);

  const londonCount = useMemo(
    () =>
      properties.filter((p) => p.city.toLowerCase().includes('london')).length,
    [properties]
  );

  const manchesterCount = useMemo(
    () =>
      properties.filter((p) => p.city.toLowerCase().includes('manchester'))
        .length,
    [properties]
  );

  const allPoints = useMemo(() => {
    const pts = properties.map((p) => {
      const meta = geoByPropertyId[p.id];
      return { lat: meta.lat, lng: meta.lng };
    });
    if (searchedLocation) {
      pts.push({ lat: searchedLocation.lat, lng: searchedLocation.lng });
    }
    return pts;
  }, [properties, geoByPropertyId, searchedLocation]);

  const focusLondon = () => {
    setActiveInfo(null);
    setTargetCamera({
      center: { lat: 51.505, lng: -0.105 },
      zoom: 12,
      nonce: Date.now(),
    });
  };

  const focusManchester = () => {
    setActiveInfo(null);
    setTargetCamera({
      center: { lat: 53.435, lng: -2.2446 },
      zoom: 12,
      nonce: Date.now(),
    });
  };

  const handleFocusNearMe = async () => {
    setActiveInfo(null);
    const gps = await requestPreciseGpsLocation();
    const target = gps ?? detectedLocation;
    if (target) {
      setUserPinLocation({
        lat: target.lat,
        lng: target.lng,
        label: target.city || 'Your Location',
      });
      setTargetCamera({
        center: { lat: target.lat, lng: target.lng },
        zoom: 14,
        nonce: Date.now(),
      });
    }
  };

  const toggleCategory = (categoryId: AmenityCategoryId) => {
    setActiveErrorsReset(categoryId);
    setActiveCategories((prev) => {
      const exists = prev.includes(categoryId);
      const next = exists
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId];
      if (!exists) {
        // Focus closely around searched location or selected property when turning on local amenities
        setTargetCamera({
          center: activeSearchCenter,
          zoom: 14,
          nonce: Date.now(),
        });
      }
      return next;
    });
  };

  const setActiveErrorsReset = (categoryId: AmenityCategoryId) => {
    setAmenityErrors((prev) => {
      if (!prev[categoryId]) return prev;
      const copy = { ...prev };
      delete copy[categoryId];
      return copy;
    });
  };

  const handleToggleAllAmenities = () => {
    if (activeCategories.length === AMENITY_CATEGORIES.length) {
      setActiveCategories([]);
    } else {
      setAmenityErrors({});
      setActiveCategories(AMENITY_CATEGORIES.map((c) => c.id));
      setShowTransitLayer(true);
      setTargetCamera({
        center: activeSearchCenter,
        zoom: 14,
        nonce: Date.now(),
      });
    }
  };

  const handleSelectPin = useCallback(
    (
      prop: PropertyListing,
      markerEl: google.maps.marker.AdvancedMarkerElement | null
    ) => {
      setSelectedId(prop.id);
      const meta = geoByPropertyId[prop.id];
      if (meta && markerEl) {
        setActiveInfo({
          kind: 'property',
          property: prop,
          meta,
          anchor: markerEl,
        });
      }
      if (meta) {
        setTargetCamera({
          center: { lat: meta.lat, lng: meta.lng },
          zoom: 14,
          nonce: Date.now(),
        });
      }
    },
    [geoByPropertyId]
  );

  const handleSelectAmenity = useCallback(
    (
      item: NearbyPlaceItem,
      markerEl: google.maps.marker.AdvancedMarkerElement | null
    ) => {
      if (markerEl) {
        setActiveInfo({
          kind: 'amenity',
          item,
          anchor: markerEl,
        });
      }
      setTargetCamera({
        center: { lat: item.lat, lng: item.lng },
        zoom: 15,
        nonce: Date.now(),
      });
    },
    []
  );

  if (properties.length === 0 && !searchedLocation) {
    return (
      <div
        className={`bg-white rounded-2xl p-10 text-center text-sm text-slate-600 border ${
          isAgentTheme ? 'border-purple-200' : 'border-blue-200'
        }`}
      >
        No matching properties on the UK map.
      </div>
    );
  }

  const mapFailed =
    !HAS_MAPS_KEY ||
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  const borderClass = isAgentTheme ? 'border-purple-200' : 'border-blue-200';
  const toolbarBgClass = isAgentTheme
    ? 'bg-gradient-to-r from-[#3B0764] via-[#581C87] to-[#9D174D]'
    : 'bg-[#0E2646]';
  const subBarBgClass = isAgentTheme
    ? 'bg-purple-50/70 border-purple-100'
    : 'bg-blue-50/70 border-blue-100';

  return (
    <div
      className={`w-full bg-white border ${borderClass} rounded-2xl overflow-hidden flex flex-col shadow-sm`}
    >
      {/* Map Toolbar */}
      <div
        className={`px-3 sm:px-4 py-3 ${toolbarBgClass} text-white flex flex-wrap items-center justify-between gap-2 text-xs`}
      >
        <div className="flex items-center gap-2 font-medium min-w-0">
          <Compass
            className={`w-4 h-4 shrink-0 ${
              isAgentTheme ? 'text-pink-200' : 'text-sky-300'
            }`}
          />
          <span className="truncate">{focusAreaLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleFocusNearMe()}
            disabled={detectingLocation}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white font-semibold transition-colors disabled:opacity-60"
          >
            <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            <span>Near Me</span>
          </button>
          <button
            type="button"
            onClick={focusLondon}
            className="px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white font-medium transition-colors"
          >
            London ({londonCount})
          </button>
          <button
            type="button"
            onClick={focusManchester}
            className="px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white font-medium transition-colors"
          >
            Manchester ({manchesterCount})
          </button>
          {allPoints.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveInfo(null);
                setFitNonce((n) => n + 1);
              }}
              className="px-2.5 py-1.5 rounded-md bg-white/25 border border-white/30 hover:bg-white/35 text-white font-semibold transition-colors"
            >
              Fit All ({properties.length})
            </button>
          )}
        </div>
      </div>

      {/* Local Amenities, Schools, Clinics, Shops, Transit & Sport Filter Bar */}
      <div
        className={`px-3 sm:px-4 py-2.5 ${subBarBgClass} border-b flex items-center gap-1.5 text-xs overflow-x-auto sm:flex-wrap no-scrollbar`}
      >
        <button
          type="button"
          onClick={() => setShowTransitLayer((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            showTransitLayer
              ? isAgentTheme
                ? 'bg-[#581C87] text-white border-[#581C87]'
                : 'bg-[#163A6B] text-white border-[#163A6B]'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
          title="Show Tube lines, Overground, Metrolink & bus stops with route numbers"
        >
          <Train className="w-3.5 h-3.5 shrink-0" />
          <span>Bus &amp; Metro Lines</span>
        </button>

        <span className="text-slate-300 mx-0.5 shrink-0" aria-hidden="true">
          |
        </span>

        {AMENITY_CATEGORIES.map((cat) => {
          const active = activeCategories.includes(cat.id);
          const loading = loadingCategories.includes(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? cat.activeChipClass
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              {getCategoryIcon(cat.id)}
              <span>{cat.label}</span>
              {loading && (
                <span className="text-[10px] opacity-80">...</span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleToggleAllAmenities}
          className={`sm:ml-auto px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            activeCategories.length === AMENITY_CATEGORIES.length
              ? 'bg-slate-800 text-white border-slate-800'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
          }`}
        >
          {activeCategories.length === AMENITY_CATEGORIES.length
            ? 'Hide All Pins'
            : 'Show All Amenities'}
        </button>
      </div>

      {/* Map Canvas */}
      <div className="relative w-full h-[380px] sm:h-[500px] lg:h-[600px] bg-[#EBF1FA]">
          {mapFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <MapPin className="w-8 h-8 text-blue-700" />
              <p className="font-display text-xl font-semibold text-[#102B4E]">
                Interactive Map Unavailable
              </p>
              <p className="text-xs text-slate-600 max-w-md">
                Google Maps could not be initialized right now. Select any home
                below to inspect full property details.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {properties.map((prop) => (
                  <button
                    key={prop.id}
                    type="button"
                    onClick={() => setSelectedId(prop.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      selectedProp?.id === prop.id
                        ? 'bg-[#0E2646] text-white border-[#0E2646]'
                        : 'bg-white text-[#102B4E] border-blue-200 hover:border-blue-400'
                    }`}
                  >
                    £{prop.rentPcm.toLocaleString('en-GB')} · {prop.postcode}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {!isApiLoaded && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#EBF1FA]/90 text-xs font-medium text-[#102B4E]">
                  Loading UK Google Map...
                </div>
              )}

              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={
                  searchedLocation
                    ? { lat: searchedLocation.lat, lng: searchedLocation.lng }
                    : { lat: 51.505, lng: -0.108 }
                }
                defaultZoom={searchedLocation ? 14 : 11}
                gestureHandling="greedy"
                mapTypeControl={true}
                streetViewControl={true}
                fullscreenControl={true}
                zoomControl={true}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
              >
                <TransitLayerController
                  enabled={showTransitLayer && preferences.mapsEnhancements}
                />
                <CameraController
                  targetCamera={targetCamera}
                  fitNonce={fitNonce}
                  points={allPoints}
                />

                {/* Searched UK Postcode Location Marker */}
                {searchedLocation && (
                  <AdvancedMarker
                    position={{
                      lat: searchedLocation.lat,
                      lng: searchedLocation.lng,
                    }}
                    zIndex={50}
                    title={`Searched location: ${searchedLocation.label}`}
                  >
                    <div className="px-2.5 py-1 rounded-full bg-pink-600 text-white border-2 border-white shadow-lg flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{searchedLocation.postcode || searchedLocation.label}</span>
                    </div>
                  </AdvancedMarker>
                )}

                {/* User GPS/Near-Me Marker when triggered directly from map toolbar */}
                {userPinLocation && !searchedLocation && (
                  <AdvancedMarker
                    position={{
                      lat: userPinLocation.lat,
                      lng: userPinLocation.lng,
                    }}
                    zIndex={50}
                    title={`Your location: ${userPinLocation.label}`}
                  >
                    <div className="px-2.5 py-1 rounded-full bg-emerald-600 text-white border-2 border-white shadow-lg flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap">
                      <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                      <span>{userPinLocation.label}</span>
                    </div>
                  </AdvancedMarker>
                )}

                {/* Rental Property Markers */}
                {properties.map((prop) => {
                  const meta = geoByPropertyId[prop.id];
                  const isSelected = selectedProp?.id === prop.id;
                  const isPrivate =
                    mode === 'agent' &&
                    (!prop.sharingPermissionGranted ||
                      prop.sharingScope === 'Private' ||
                      (prop.sharingScope === 'Selected Partners' &&
                        activeAgentId !== undefined &&
                        !prop.selectedPartnerIds.includes(activeAgentId)));

                  return (
                    <PropertyMarkerItem
                      key={prop.id}
                      property={prop}
                      meta={meta}
                      isSelected={isSelected}
                      isPrivate={isPrivate}
                      isAgentTheme={isAgentTheme}
                      onSelect={handleSelectPin}
                    />
                  );
                })}

                {/* Nearby Local Amenities Markers (Schools, Nurseries, Clinics, Shops, Bus/Metro, Sport/Golf/Gym) */}
                {visibleAmenities.map((item) => {
                  const cat = AMENITY_CATEGORIES.find(
                    (c) => c.id === item.categoryId
                  );
                  if (!cat) return null;
                  const isSelected =
                    activeInfo?.kind === 'amenity' &&
                    activeInfo.item.id === item.id;
                  return (
                    <AmenityMarkerItem
                      key={`${item.categoryId}-${item.id}`}
                      item={item}
                      category={cat}
                      isSelected={isSelected}
                      onSelect={handleSelectAmenity}
                    />
                  );
                })}

                {/* InfoWindow for Clicked Property or Amenity */}
                {activeInfo && (
                  <InfoWindow
                    anchor={activeInfo.anchor}
                    maxWidth={270}
                    onCloseClick={() => setActiveInfo(null)}
                  >
                    {activeInfo.kind === 'property' ? (
                      <div className="p-0.5 space-y-2 text-slate-900 w-[215px] sm:w-[245px]">
                        <PropertyImage
                          src={activeInfo.property.imageUrl}
                          alt={activeInfo.property.title}
                          className="w-full h-28 rounded-lg"
                        />
                        <div className="space-y-1">
                          <p
                            className={`font-mono text-xs font-bold ${
                              isAgentTheme ? 'text-[#581C87]' : 'text-[#0E2646]'
                            }`}
                          >
                            {formatCurrencyPcm(activeInfo.property.rentPcm)} ·{' '}
                            {activeInfo.meta.zone}
                          </p>
                          <p className="text-xs font-semibold leading-snug">
                            {activeInfo.property.addressLine}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {formatBedrooms(activeInfo.property.bedrooms)} ·{' '}
                            {activeInfo.property.propertyType} ·{' '}
                            {firebaseUser
                              ? agents[activeInfo.property.listingAgentId]?.agencyName
                              : 'Agency visible after sign-in'}
                          </p>
                          {isAgentTheme && (
                            <p className="text-[11px] font-mono font-semibold text-pink-700 bg-pink-50 px-1.5 py-0.5 rounded">
                              Partner Commission Offered:{' '}
                              {activeInfo.property.proposedSplitIntroducing}%
                            </p>
                          )}
                          <div className="pt-1 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectProperty(activeInfo.property)}
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold hover:underline ${
                                isAgentTheme ? 'text-purple-700' : 'text-blue-700'
                              }`}
                            >
                              <span>
                                {mode === 'public'
                                  ? 'Open Home Details'
                                  : 'Introduce / Inspect'}
                              </span>
                              <ArrowRight className="w-3 h-3" />
                            </button>

                            {mode === 'public' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void toggleSavedProperty(activeInfo.property.id)
                                }
                                aria-label="Save home"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-rose-600"
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    savedItemsById[activeInfo.property.id]
                                      ? 'fill-rose-600 text-rose-600'
                                      : ''
                                  }`}
                                />
                                <span>
                                  {savedItemsById[activeInfo.property.id]
                                    ? 'Saved'
                                    : 'Save'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-1 space-y-1 text-slate-900">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {activeInfo.item.typeLabel}
                        </p>
                        <p className="text-xs font-semibold leading-snug">
                          {activeInfo.item.displayName}
                        </p>
                        {activeInfo.item.formattedAddress && (
                          <p className="text-[11px] text-slate-600 leading-snug">
                            {activeInfo.item.formattedAddress}
                          </p>
                        )}
                        {activeInfo.item.attributions.length > 0 && (
                          <p className="text-[10px] text-slate-500 pt-0.5">
                            Source:{' '}
                            {activeInfo.item.attributions
                              .map((a) => a.provider)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                    )}
                  </InfoWindow>
                )}
              </GoogleMap>
            </>
          )}
        </div>

      {/* GDPR note if optional map layers were turned off */}
      {!preferences.mapsEnhancements && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          <span>
            Optional transit &amp; local place layers are paused in your GDPR
            preferences.
          </span>
          <button
            type="button"
            onClick={openPrivacySettings}
            className="font-semibold text-blue-700 hover:underline"
          >
            Manage GDPR Settings
          </button>
        </div>
      )}

      {/* Error Notices if any category failed */}
      {Object.values(amenityErrors).length > 0 && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-900">
          {Object.values(amenityErrors).join(' · ')}
        </div>
      )}
    </div>
  );
};
