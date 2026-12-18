import React, { useEffect, useState } from 'react';
import { Check, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useConsentLocation } from '../context/ConsentLocationContext';
import { useNetwork } from '../context/NetworkContext';

export const GdprBanner: React.FC = () => {
  const { appArea } = useNetwork();
  const {
    preferences,
    bannerVisible,
    preferencesModalOpen,
    setPreferencesModalOpen,
    acceptAll,
    rejectNonEssential,
    saveCustomPreferences,
  } = useConsentLocation();

  const [locationAndIp, setLocationAndIp] = useState(preferences.locationAndIp);
  const [mapsEnhancements, setMapsEnhancements] = useState(
    preferences.mapsEnhancements
  );

  useEffect(() => {
    setLocationAndIp(preferences.locationAndIp);
    setMapsEnhancements(preferences.mapsEnhancements);
  }, [preferences, preferencesModalOpen]);

  if (!bannerVisible && !preferencesModalOpen) return null;

  const isPartnerTheme = appArea === 'agent' || appArea === 'landlords';
  const primaryBtnClass = isPartnerTheme
    ? 'bg-gradient-to-r from-[#6B1385] to-[#BE185D] hover:opacity-95 text-white'
    : 'bg-[#163A6B] hover:bg-[#102B4E] text-white';
  const accentTextClass = isPartnerTheme ? 'text-[#581C87]' : 'text-[#102B4E]';
  const borderAccentClass = isPartnerTheme
    ? 'border-purple-200'
    : 'border-blue-200';

  return (
    <>
      {/* Granular GDPR & Location Preferences Modal */}
      {preferencesModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gdpr-prefs-title"
        >
          <div
            className={`w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border ${borderAccentClass} shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col`}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${
                    isPartnerTheme
                      ? 'bg-purple-100 text-[#581C87]'
                      : 'bg-blue-50 text-[#163A6B]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="gdpr-prefs-title"
                    className={`font-display text-xl font-semibold ${accentTextClass}`}
                  >
                    UK GDPR &amp; Location Privacy
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreferencesModalOpen(false)}
                aria-label="Close privacy preferences"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto text-xs text-slate-600 leading-relaxed">
              <p>
                Under UK GDPR and PECR, choose how <strong>mols.network</strong>{' '}
                may store preferences and process browser location data.
                You can update or withdraw consent at any time from the footer.
              </p>

              {/* Toggle 1: Strictly Necessary */}
              <div className="border border-slate-200 rounded-xl p-3.5 flex items-start justify-between gap-3 bg-slate-50/60">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Strictly Necessary Storage
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Saves your consent choice and keeps navigation, viewings,
                    and collaboration state working.
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Always On
                </span>
              </div>

              {/* Toggle 2: IP & Location Detection */}
              <label className="border border-slate-200 rounded-xl p-3.5 flex items-start justify-between gap-3 cursor-pointer hover:border-slate-300">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Automatic IP &amp; Location Recognition
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Recognises your approximate IP city/postcode and optional
                    GPS location to centre UK lettings and local neighbourhood
                    results.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={locationAndIp}
                  onChange={(e) => setLocationAndIp(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#163A6B] shrink-0"
                />
              </label>

              {/* Toggle 3: Google Maps Platform */}
              <label className="border border-slate-200 rounded-xl p-3.5 flex items-start justify-between gap-3 cursor-pointer hover:border-slate-300">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Interactive Maps &amp; Local Place Layers
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Enables Google Maps postcode autocomplete, transit overlays,
                    and nearby schools/clinics search. Subject to{' '}
                    <a
                      href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-700"
                    >
                      Google Privacy Policy
                    </a>{' '}
                    and{' '}
                    <a
                      href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-700"
                    >
                      Google Maps Terms
                    </a>
                    .
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={mapsEnhancements}
                  onChange={(e) => setMapsEnhancements(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#163A6B] shrink-0"
                />
              </label>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={rejectNonEssential}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                Essential Only
              </button>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() =>
                    saveCustomPreferences({
                      locationAndIp,
                      mapsEnhancements,
                    })
                  }
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
                >
                  Save Choices
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${primaryBtnClass}`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Accept All</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Compact Bottom GDPR Consent Banner */
        <div
          role="region"
          aria-label="Cookie and GDPR consent banner"
          className="fixed bottom-0 inset-x-0 z-50 px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
        >
          <div
            className={`max-w-[1360px] mx-auto bg-white/95 backdrop-blur-md border ${borderAccentClass} rounded-2xl shadow-2xl p-4 sm:p-5 pointer-events-auto`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`w-9 h-9 rounded-xl shrink-0 inline-flex items-center justify-center ${
                    isPartnerTheme
                      ? 'bg-purple-100 text-[#581C87]'
                      : 'bg-blue-50 text-[#163A6B]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p
                      className={`text-xs sm:text-sm font-semibold ${accentTextClass}`}
                    >
                      Your Privacy, Location &amp; GDPR Choices
                    </p>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed max-w-3xl">
                    We use essential storage to keep the portal working, and
                    with your consent use automatic IP &amp; location detection
                    plus Google Maps Platform features to show nearby UK
                    homes and local amenities.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreferencesModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Manage GDPR</span>
                </button>
                <button
                  type="button"
                  onClick={rejectNonEssential}
                  className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${primaryBtnClass}`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Accept All</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
