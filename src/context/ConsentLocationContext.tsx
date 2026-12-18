import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface GdprPreferences {
  essential: true;
  locationAndIp: boolean;
  mapsEnhancements: boolean;
}

export type GdprConsentStatus =
  | 'unset'
  | 'accepted'
  | 'essential_only'
  | 'custom';

export interface DetectedVisitorLocation {
  source: 'ip' | 'gps' | 'timezone';
  ip?: string;
  city: string;
  region?: string;
  country: string;
  countryCode: string;
  postcode?: string;
  lat: number;
  lng: number;
  isUk: boolean;
}

interface StoredConsent {
  status: GdprConsentStatus;
  preferences: GdprPreferences;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'mols_gdpr_consent_v1';

const DEFAULT_PREFERENCES: GdprPreferences = {
  essential: true,
  locationAndIp: true,
  mapsEnhancements: true,
};

function isCoordinateInUk(lat: number, lng: number, countryCode?: string): boolean {
  if (countryCode && countryCode.toUpperCase() === 'GB') return true;
  return lat >= 49.8 && lat <= 60.9 && lng >= -8.6 && lng <= 1.8;
}

function inferLocationFromTimezone(): DetectedVisitorLocation {
  let tz = 'Europe/London';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London';
  } catch {
    tz = 'Europe/London';
  }

  if (tz.includes('London') || tz.includes('Belfast')) {
    return {
      source: 'timezone',
      city: 'London',
      region: 'Greater London',
      country: 'United Kingdom',
      countryCode: 'GB',
      lat: 51.5074,
      lng: -0.1278,
      isUk: true,
    };
  }

  const cityPart = tz.split('/').pop()?.replace(/_/g, ' ') || 'London';
  return {
    source: 'timezone',
    city: cityPart,
    country: tz.startsWith('Europe/') ? 'Europe' : 'International',
    countryCode: tz.startsWith('Europe/London') ? 'GB' : 'INT',
    lat: 51.5074,
    lng: -0.1278,
    isUk: false,
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 3800
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

async function detectVisitorIpLocation(): Promise<DetectedVisitorLocation> {
  // Provider 1: GeoJS (fast HTTPS CORS)
  try {
    const data = await fetchJsonWithTimeout<{
      ip?: string;
      city?: string;
      region?: string;
      country?: string;
      country_code?: string;
      latitude?: string;
      longitude?: string;
    }>('https://get.geojs.io/v1/ip/geo.json');

    const lat = Number(data.latitude);
    const lng = Number(data.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const countryCode = (data.country_code || '').toUpperCase();
      return {
        source: 'ip',
        ip: data.ip,
        city: data.city || data.region || 'Detected Area',
        region: data.region,
        country: data.country || countryCode || 'Detected Region',
        countryCode,
        lat,
        lng,
        isUk: isCoordinateInUk(lat, lng, countryCode),
      };
    }
  } catch {
    // Cascade to next provider
  }

  // Provider 2: ipwho.is (includes postal code on many UK ISPs)
  try {
    const data = await fetchJsonWithTimeout<{
      success?: boolean;
      ip?: string;
      city?: string;
      region?: string;
      country?: string;
      country_code?: string;
      postal?: string;
      latitude?: number;
      longitude?: number;
    }>('https://ipwho.is/');

    if (
      data.success !== false &&
      typeof data.latitude === 'number' &&
      typeof data.longitude === 'number'
    ) {
      const countryCode = (data.country_code || '').toUpperCase();
      return {
        source: 'ip',
        ip: data.ip,
        city: data.city || data.region || 'Detected Area',
        region: data.region,
        country: data.country || countryCode || 'Detected Region',
        countryCode,
        postcode: data.postal || undefined,
        lat: data.latitude,
        lng: data.longitude,
        isUk: isCoordinateInUk(data.latitude, data.longitude, countryCode),
      };
    }
  } catch {
    // Cascade to next provider
  }

  // Provider 3: ipapi.co
  try {
    const data = await fetchJsonWithTimeout<{
      ip?: string;
      city?: string;
      region?: string;
      country_name?: string;
      country_code?: string;
      postal?: string;
      latitude?: number;
      longitude?: number;
    }>('https://ipapi.co/json/');

    if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
      const countryCode = (data.country_code || '').toUpperCase();
      return {
        source: 'ip',
        ip: data.ip,
        city: data.city || data.region || 'Detected Area',
        region: data.region,
        country: data.country_name || countryCode || 'Detected Region',
        countryCode,
        postcode: data.postal || undefined,
        lat: data.latitude,
        lng: data.longitude,
        isUk: isCoordinateInUk(data.latitude, data.longitude, countryCode),
      };
    }
  } catch {
    // Fall back gracefully to browser timezone
  }

  return inferLocationFromTimezone();
}

interface ConsentLocationContextValue {
  consentStatus: GdprConsentStatus;
  preferences: GdprPreferences;
  bannerVisible: boolean;
  preferencesModalOpen: boolean;
  setPreferencesModalOpen: (open: boolean) => void;
  openPrivacySettings: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  saveCustomPreferences: (next: Omit<GdprPreferences, 'essential'>) => void;
  detectedLocation: DetectedVisitorLocation | null;
  detectingLocation: boolean;
  gpsError: string | null;
  requestPreciseGpsLocation: () => Promise<DetectedVisitorLocation | null>;
  refreshIpLocation: () => Promise<DetectedVisitorLocation | null>;
}

const ConsentLocationContext =
  createContext<ConsentLocationContextValue | null>(null);

function readStoredConsent(): StoredConsent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (!parsed || !parsed.status || !parsed.preferences) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const ConsentLocationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const initialStored = readStoredConsent();

  const [consentStatus, setConsentStatus] = useState<GdprConsentStatus>(
    initialStored?.status ?? 'unset'
  );
  const [preferences, setPreferences] = useState<GdprPreferences>(
    initialStored?.preferences ?? DEFAULT_PREFERENCES
  );
  const [bannerVisible, setBannerVisible] = useState<boolean>(
    !initialStored
  );
  const [preferencesModalOpen, setPreferencesModalOpen] = useState(false);

  const [detectedLocation, setDetectedLocation] =
    useState<DetectedVisitorLocation | null>(null);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const persistConsent = useCallback(
    (status: GdprConsentStatus, prefs: GdprPreferences) => {
      try {
        const payload: StoredConsent = {
          status,
          preferences: prefs,
          updatedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(
          CONSENT_STORAGE_KEY,
          JSON.stringify(payload)
        );
      } catch {
        // Ignore storage quota errors in restricted browsing modes
      }
    },
    []
  );

  const refreshIpLocation = useCallback(async () => {
    setDetectingLocation(true);
    setGpsError(null);
    try {
      const loc = await detectVisitorIpLocation();
      setDetectedLocation(loc);
      return loc;
    } finally {
      setDetectingLocation(false);
    }
  }, []);

  // Automatically recognise visitor IP & approximate location on initial load
  // unless the user explicitly chose Essential Only / disabled locationAndIp
  useEffect(() => {
    const allowed =
      consentStatus === 'unset' ? true : preferences.locationAndIp;
    if (!allowed) {
      setDetectedLocation(null);
      return;
    }
    void refreshIpLocation();
  }, [consentStatus, preferences.locationAndIp, refreshIpLocation]);

  const requestPreciseGpsLocation = useCallback(async () => {
    setGpsError(null);
    if (!('geolocation' in navigator)) {
      setGpsError('Browser geolocation is unavailable on this device.');
      return null;
    }

    setDetectingLocation(true);
    return new Promise<DetectedVisitorLocation | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const inUk = isCoordinateInUk(lat, lng);
          const next: DetectedVisitorLocation = {
            source: 'gps',
            ip: detectedLocation?.ip,
            city: inUk
              ? detectedLocation?.isUk
                ? detectedLocation.city
                : 'Current UK Location'
              : detectedLocation?.city || 'Current GPS Location',
            region: detectedLocation?.region,
            country: inUk
              ? 'United Kingdom'
              : detectedLocation?.country || 'Detected GPS',
            countryCode: inUk ? 'GB' : detectedLocation?.countryCode || 'GPS',
            lat,
            lng,
            isUk: inUk,
          };
          setDetectedLocation(next);
          setDetectingLocation(false);

          // Automatically mark location preference enabled if previously unset
          if (consentStatus === 'unset' || !preferences.locationAndIp) {
            const nextPrefs: GdprPreferences = {
              essential: true,
              locationAndIp: true,
              mapsEnhancements: preferences.mapsEnhancements,
            };
            setPreferences(nextPrefs);
            setConsentStatus('custom');
            persistConsent('custom', nextPrefs);
            setBannerVisible(false);
          }

          resolve(next);
        },
        (err) => {
          setDetectingLocation(false);
          if (err.code === err.PERMISSION_DENIED) {
            setGpsError('Location permission denied — using IP area instead.');
          } else {
            setGpsError('Could not read GPS coordinates right now.');
          }
          resolve(null);
        },
        {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 180000,
        }
      );
    });
  }, [consentStatus, detectedLocation, persistConsent, preferences]);

  const acceptAll = useCallback(() => {
    const next: GdprPreferences = {
      essential: true,
      locationAndIp: true,
      mapsEnhancements: true,
    };
    setConsentStatus('accepted');
    setPreferences(next);
    setBannerVisible(false);
    setPreferencesModalOpen(false);
    persistConsent('accepted', next);
    void refreshIpLocation();
  }, [persistConsent, refreshIpLocation]);

  const rejectNonEssential = useCallback(() => {
    const next: GdprPreferences = {
      essential: true,
      locationAndIp: false,
      mapsEnhancements: false,
    };
    setConsentStatus('essential_only');
    setPreferences(next);
    setDetectedLocation(null);
    setBannerVisible(false);
    setPreferencesModalOpen(false);
    persistConsent('essential_only', next);
  }, [persistConsent]);

  const saveCustomPreferences = useCallback(
    (partial: Omit<GdprPreferences, 'essential'>) => {
      const next: GdprPreferences = {
        essential: true,
        locationAndIp: partial.locationAndIp,
        mapsEnhancements: partial.mapsEnhancements,
      };
      setConsentStatus('custom');
      setPreferences(next);
      if (!next.locationAndIp) {
        setDetectedLocation(null);
      } else {
        void refreshIpLocation();
      }
      setBannerVisible(false);
      setPreferencesModalOpen(false);
      persistConsent('custom', next);
    },
    [persistConsent, refreshIpLocation]
  );

  const openPrivacySettings = useCallback(() => {
    setPreferencesModalOpen(true);
    setBannerVisible(true);
  }, []);

  return (
    <ConsentLocationContext.Provider
      value={{
        consentStatus,
        preferences,
        bannerVisible,
        preferencesModalOpen,
        setPreferencesModalOpen,
        openPrivacySettings,
        acceptAll,
        rejectNonEssential,
        saveCustomPreferences,
        detectedLocation,
        detectingLocation,
        gpsError,
        requestPreciseGpsLocation,
        refreshIpLocation,
      }}
    >
      {children}
    </ConsentLocationContext.Provider>
  );
};

export function useConsentLocation(): ConsentLocationContextValue {
  const ctx = useContext(ConsentLocationContext);
  if (!ctx) {
    throw new Error(
      'useConsentLocation must be used within ConsentLocationProvider'
    );
  }
  return ctx;
}
