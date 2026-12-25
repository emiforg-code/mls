import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  BookmarkCheck,
  Calendar,
  Check,
  FileCheck2,
  Heart,
  LogOut,
  MapPin,
  PawPrint,
  Play,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  UserCheck,
  Video,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import {
  HouseholdType,
  PropertyListing,
  PropertyType,
  ShortlistPriority,
  ShortlistStatus,
  TenantApplicantProfile,
  TenantEmploymentStatus,
  TenantSavedSearch,
  TenantViewingFormat,
  TenantViewingRequest,
} from '../types';
import { PropertyImage } from './PropertyImage';
import { PropertyCompareMatrix } from './PropertyCompareMatrix';
import { ViewingSchedulerModal } from './ViewingSchedulerModal';
import { TenancyOfferModal } from './TenancyOfferModal';
import { formatBedrooms, formatCurrencyPcm, formatDateShortUK } from '../utils/format';
import {
  calculateMaxSecurityDeposit,
  MAX_ADVERTISED_RENT_PCM,
} from '../utils/tenancyLaws';
import {
  findMatchesForSavedSearches,
  propertyMatchesSavedSearch,
} from '../utils/searchMatches';

const SHORTLIST_STATUS_OPTIONS: ShortlistStatus[] = [
  'Shortlisted',
  'Viewing Requested',
  'Applied',
  'Ruled Out',
];

const PRIORITY_OPTIONS: ShortlistPriority[] = ['Top Pick', 'Shortlist', 'Backup'];

interface SavedHomeCardProps {
  property: PropertyListing;
  onSchedule: (prop: PropertyListing) => void;
  onApply: (prop: PropertyListing) => void;
  onInspect: (propertyId: string) => void;
  isSelectedForTour: boolean;
  onToggleTourSelect: (propertyId: string) => void;
}

const SavedHomeCard: React.FC<SavedHomeCardProps> = ({
  property,
  onSchedule,
  onApply,
  onInspect,
  isSelectedForTour,
  onToggleTourSelect,
}) => {
  const {
    savedItemsById,
    compareIds,
    toggleSavedProperty,
    toggleCompareProperty,
    updateSavedItemDetails,
    tenantProfile,
  } = useNetwork();

  const savedItem = savedItemsById[property.id];
  const isComparing = compareIds.includes(property.id);

  const [noteDraft, setNoteDraft] = useState(savedItem?.personalNote ?? '');
  const [commuteDraft, setCommuteDraft] = useState(savedItem?.commuteLabel ?? '');
  const [priorityDraft, setPriorityDraft] = useState<ShortlistPriority>(
    savedItem?.priority ?? 'Shortlist'
  );
  const [statusDraft, setStatusDraft] = useState<ShortlistStatus>(
    savedItem?.shortlistStatus ?? 'Shortlisted'
  );
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [compareLimitMsg, setCompareLimitMsg] = useState<string | null>(null);

  useEffect(() => {
    setNoteDraft(savedItem?.personalNote ?? '');
    setCommuteDraft(savedItem?.commuteLabel ?? '');
    setPriorityDraft(savedItem?.priority ?? 'Shortlist');
    setStatusDraft(savedItem?.shortlistStatus ?? 'Shortlisted');
  }, [savedItem]);

  const depositInfo = calculateMaxSecurityDeposit(
    property.rentPcm,
    property.depositWeeks
  );

  const handleSaveMeta = async () => {
    await updateSavedItemDetails(property.id, {
      personalNote: noteDraft,
      commuteLabel: commuteDraft,
      priority: priorityDraft,
      shortlistStatus: statusDraft,
    });
    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 1800);
  };

  const handleCompareClick = async () => {
    setCompareLimitMsg(null);
    const res = await toggleCompareProperty(property.id);
    if (!res.ok && res.reason) {
      setCompareLimitMsg(res.reason);
    }
  };

  const monthlyBudgetDiff =
    tenantProfile.maxBudgetPcm > 0
      ? tenantProfile.maxBudgetPcm - property.rentPcm
      : 0;

  return (
    <article className="bg-white border border-blue-200 rounded-2xl overflow-hidden flex flex-col lg:flex-row">
      {/* Photo Column */}
      <div className="lg:w-72 shrink-0 relative bg-slate-100">
        <PropertyImage
          src={property.imageUrl}
          alt={`${property.title} in ${property.area}`}
          className="w-full h-52 lg:h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2444]/85 via-transparent to-[#0D2444]/35 pointer-events-none" />

        <label className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 text-[11px] font-semibold text-[#102B4E] cursor-pointer shadow-sm">
          <input
            type="checkbox"
            checked={isSelectedForTour}
            onChange={() => onToggleTourSelect(property.id)}
            className="rounded border-slate-300 text-[#163A6B]"
          />
          <span>Add to Tour</span>
        </label>

        <button
          type="button"
          onClick={() => void toggleSavedProperty(property.id)}
          aria-label="Remove from saved homes"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-rose-600 hover:bg-rose-50 shadow-sm"
        >
          <Heart className="w-4 h-4 fill-rose-600" />
        </button>

        <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
          <p className="font-mono text-lg font-semibold tabular-nums">
            {formatCurrencyPcm(property.rentPcm)}
          </p>
          <p className="text-[11px] text-blue-100">
            Max deposit £{depositInfo.maxAmount.toLocaleString('en-GB')} ({depositInfo.weeks} wks)
          </p>
        </div>
      </div>

      {/* Details & Applicant Notes Column */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-blue-700">
                {property.area} · {property.postcode} · {formatBedrooms(property.bedrooms)} ·{' '}
                {property.furnishing}
              </p>
              <button
                type="button"
                onClick={() => onInspect(property.id)}
                className="font-display text-2xl font-semibold text-[#102B4E] hover:text-blue-700 text-left mt-0.5"
              >
                {property.addressLine}
              </button>
              <p className="text-xs text-slate-500 mt-0.5">
                {property.title} · Available {property.availableFrom}
                {tenantProfile.maxBudgetPcm > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span
                      className={
                        monthlyBudgetDiff >= 0
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {monthlyBudgetDiff >= 0
                        ? `Within £${tenantProfile.maxBudgetPcm.toLocaleString('en-GB')} budget`
                        : `£${Math.abs(monthlyBudgetDiff).toLocaleString('en-GB')} over budget`}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => void handleCompareClick()}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex-1 sm:flex-initial ${
                  isComparing
                    ? 'bg-[#163A6B] text-white border-[#163A6B]'
                    : 'bg-white text-[#163A6B] border-blue-200 hover:bg-blue-50'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{isComparing ? 'In Compare' : 'Compare'}</span>
              </button>
              <button
                type="button"
                onClick={() => onApply(property)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 flex-1 sm:flex-initial"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Submit Offer</span>
              </button>
              <button
                type="button"
                onClick={() => onSchedule(property)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] w-full sm:w-auto"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Schedule Viewing</span>
              </button>
            </div>
          </div>

          {compareLimitMsg && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
              {compareLimitMsg}
            </p>
          )}

          {/* Applicant Notes, Shortlist Pipeline Stage & Commute Memo */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Priority
              </label>
              <select
                value={priorityDraft}
                onChange={(e) => {
                  const val = e.target.value as ShortlistPriority;
                  setPriorityDraft(val);
                  void updateSavedItemDetails(property.id, { priority: val });
                }}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Shortlist Status
              </label>
              <select
                value={statusDraft}
                onChange={(e) => {
                  const val = e.target.value as ShortlistStatus;
                  setStatusDraft(val);
                  void updateSavedItemDetails(property.id, {
                    shortlistStatus: val,
                  });
                }}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {SHORTLIST_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Commute / School Memo
              </label>
              <input
                type="text"
                value={commuteDraft}
                onChange={(e) => setCommuteDraft(e.target.value)}
                maxLength={120}
                placeholder="e.g. 18 mins Tube to Bank"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div className="md:col-span-12 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                maxLength={400}
                placeholder="Private viewing notes (e.g. Ask about bike storage and south-facing balcony)..."
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => void handleSaveMeta()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 shrink-0"
              >
                {noteSavedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save Notes</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export const TenantAccountPortal: React.FC = () => {
  const {
    properties,
    tenantHubTab,
    setTenantHubTab,
    savedItemsById,
    savedPropertyIds,
    compareIds,
    savedSearches,
    saveSearchAlert,
    deleteSearchAlert,
    tenantViewings,
    tenantApplications,
    tenantProfile,
    tenantSyncing,
    firebaseUser,
    authLoading,
    authError,
    signInWithGoogle,
    signOutAgent,
    toggleSavedProperty,
    toggleCompareProperty,
    saveTenantProfile,
    updateTenantViewing,
    updateTenantApplication,
    setAppArea,
    setSelectedPublicPropertyId,
  } = useNetwork();

  const [shortlistFilter, setShortlistFilter] = useState<'All' | ShortlistStatus>(
    'All'
  );
  const [tourSelectionIds, setTourSelectionIds] = useState<string[]>([]);
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [schedulerProperties, setSchedulerProperties] = useState<PropertyListing[]>(
    []
  );
  const [offerTargetProperty, setOfferTargetProperty] =
    useState<PropertyListing | null>(null);

  // Saved Search Alerts builder state
  const [alertFormOpen, setAlertFormOpen] = useState(false);
  const [alertLabel, setAlertLabel] = useState('');
  const [alertLocation, setAlertLocation] = useState(
    tenantProfile.preferredAreas || ''
  );
  const [alertType, setAlertType] = useState<'All' | PropertyType>('All');
  const [alertMinBeds, setAlertMinBeds] = useState<number>(-1);
  const [alertMaxRent, setAlertMaxRent] = useState<number>(
    tenantProfile.maxBudgetPcm || 4000
  );
  const [alertPetsOnly, setAlertPetsOnly] = useState(tenantProfile.hasPets);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  // Viewing Tracker state
  const [viewingFilter, setViewingFilter] = useState<
    'All' | 'Active' | 'Closed'
  >('All');
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('11:30');
  const [rescheduleFormat, setRescheduleFormat] =
    useState<TenantViewingFormat>('In-Person');

  // Passport form state
  const [passportDraft, setPassportDraft] =
    useState<TenantApplicantProfile>(tenantProfile);
  const [passportSaved, setPassportSaved] = useState(false);
  const [passportError, setPassportError] = useState<string | null>(null);

  useEffect(() => {
    setPassportDraft(tenantProfile);
  }, [tenantProfile]);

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

  const savedProperties = useMemo(() => {
    const priorityWeight: Record<ShortlistPriority, number> = {
      'Top Pick': 0,
      Shortlist: 1,
      Backup: 2,
    };

    return savedPropertyIds
      .map((id) => publicProperties.find((p) => p.id === id))
      .filter((p): p is PropertyListing => Boolean(p))
      .filter((p) => {
        if (shortlistFilter === 'All') return true;
        return savedItemsById[p.id]?.shortlistStatus === shortlistFilter;
      })
      .sort((a, b) => {
        const pa = priorityWeight[savedItemsById[a.id]?.priority ?? 'Shortlist'];
        const pb = priorityWeight[savedItemsById[b.id]?.priority ?? 'Shortlist'];
        return pa - pb;
      });
  }, [savedPropertyIds, publicProperties, shortlistFilter, savedItemsById]);

  const recommendedUnsaved = useMemo(
    () =>
      publicProperties
        .filter((p) => !savedItemsById[p.id])
        .filter(
          (p) =>
            p.rentPcm <= (tenantProfile.maxBudgetPcm || MAX_ADVERTISED_RENT_PCM) &&
            p.bedrooms >= (tenantProfile.minBedrooms || 0)
        )
        .slice(0, 3),
    [publicProperties, savedItemsById, tenantProfile]
  );

  const filteredViewings = useMemo(() => {
    return tenantViewings.filter((v) => {
      if (viewingFilter === 'Active') {
        return v.status !== 'Cancelled' && v.status !== 'Completed';
      }
      if (viewingFilter === 'Closed') {
        return v.status === 'Cancelled' || v.status === 'Completed';
      }
      return true;
    });
  }, [tenantViewings, viewingFilter]);

  const activeViewingCount = useMemo(
    () =>
      tenantViewings.filter(
        (v) => v.status !== 'Cancelled' && v.status !== 'Completed'
      ).length,
    [tenantViewings]
  );

  const activeOfferCount = useMemo(
    () =>
      tenantApplications.filter(
        (a) => a.status !== 'Withdrawn' && a.status !== 'Declined'
      ).length,
    [tenantApplications]
  );

  const instantMatches = useMemo(
    () => findMatchesForSavedSearches(publicProperties, savedSearches),
    [publicProperties, savedSearches]
  );

  const activeAlertsCount = useMemo(
    () => savedSearches.filter((s) => s.alertsEnabled).length,
    [savedSearches]
  );

  const handleCreateSearchAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertFeedback(null);
    const derivedLabel =
      alertLabel.trim() ||
      `${alertMinBeds <= 0 ? 'Any' : `${alertMinBeds}+ Bed`} · ${
        alertLocation.trim() || 'UK Rentals'
      }`;
    const res = await saveSearchAlert({
      label: derivedLabel,
      locationQuery: alertLocation.trim(),
      propertyType: alertType,
      minBedrooms: alertMinBeds,
      maxRentPcm: Math.min(
        MAX_ADVERTISED_RENT_PCM,
        Math.max(300, Number(alertMaxRent) || 4000)
      ),
      petFriendlyOnly: alertPetsOnly,
      alertsEnabled: true,
    });
    if (!res.ok) {
      setAlertFeedback(res.error || 'Could not save search alert.');
      return;
    }
    setAlertLabel('');
    setAlertFormOpen(false);
    setAlertFeedback(`Alert "${derivedLabel}" saved and live-matched below.`);
    window.setTimeout(() => setAlertFeedback(null), 2600);
  };

  const launchSavedSearchInPortal = (search: TenantSavedSearch) => {
    try {
      window.sessionStorage.setItem(
        'mols_apply_search_v1',
        JSON.stringify({
          locationQuery: search.locationQuery,
          propertyType: search.propertyType,
          minBedrooms: search.minBedrooms,
          maxRentPcm: search.maxRentPcm,
        })
      );
    } catch {
      // ignore storage errors
    }
    setSelectedPublicPropertyId(null);
    setAppArea('public');
  };

  const inspectProperty = (propertyId: string) => {
    setSelectedPublicPropertyId(propertyId);
    setAppArea('public');
  };

  const openSchedulerFor = (propsList: PropertyListing[]) => {
    if (propsList.length === 0) return;
    setSchedulerProperties(propsList.slice(0, 4));
    setSchedulerOpen(true);
  };

  const toggleTourSelection = (propertyId: string) => {
    setTourSelectionIds((prev) => {
      if (prev.includes(propertyId)) {
        return prev.filter((id) => id !== propertyId);
      }
      if (prev.length >= 4) return prev;
      return [...prev, propertyId];
    });
  };

  const startTourFromSelected = () => {
    const list = tourSelectionIds
      .map((id) => publicProperties.find((p) => p.id === id))
      .filter((p): p is PropertyListing => Boolean(p));
    openSchedulerFor(list);
  };

  const beginReschedule = (v: TenantViewingRequest) => {
    setRescheduleId(v.id);
    setRescheduleDate(v.preferredDate);
    setRescheduleTime(v.timeSlot);
    setRescheduleFormat(v.viewingFormat);
  };

  const confirmReschedule = async (viewingId: string) => {
    await updateTenantViewing(viewingId, {
      preferredDate: rescheduleDate,
      timeSlot: rescheduleTime,
      viewingFormat: rescheduleFormat,
      status: 'Rescheduled',
    });
    setRescheduleId(null);
  };

  const handlePassportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassportError(null);
    const res = await saveTenantProfile(passportDraft);
    if (!res.ok) {
      setPassportError(res.error || 'Could not save Applicant Passport.');
      return;
    }
    setPassportSaved(true);
    window.setTimeout(() => setPassportSaved(false), 2200);
  };

  const monthlyRentCeiling30x =
    passportDraft.annualHouseholdIncome > 0
      ? Math.min(
          MAX_ADVERTISED_RENT_PCM,
          Math.floor(passportDraft.annualHouseholdIncome / 30)
        )
      : 0;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Account Identity Banner */}
      <section className="bg-white border border-blue-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Tenant Applicant Account · mols.network
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#102B4E]">
            {firebaseUser
              ? `${tenantProfile.displayName}’s Home Shortlist & Viewings`
              : 'Your Shortlist, Comparison & Viewing Hub'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Save favourite rentals, compare statutory deposit and Day-1 move-in cash side by
            side, and schedule multi-home viewing tours with a reusable Applicant Passport.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {firebaseUser ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <p className="font-semibold text-[#102B4E] flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{firebaseUser.email}</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {tenantSyncing ? 'Syncing changes...' : 'Synced across your devices'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOutAgent()}
                disabled={authLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-start lg:items-end gap-1.5">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={authLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E] disabled:opacity-60"
              >
                <UserCheck className="w-4 h-4" />
                <span>
                  {authLoading
                    ? 'Connecting...'
                    : 'Sign In with Google to Save Account'}
                </span>
              </button>
              <span className="text-[11px] text-slate-500">
                Your saved homes &amp; notes merge automatically on sign-in.
              </span>
            </div>
          )}
        </div>
      </section>

      {authError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {authError}
        </div>
      )}

      {/* Full-Width Key Figures Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-blue-100 rounded-xl p-4">
          <p className="text-xs text-slate-500">Saved Homes</p>
          <p className="font-mono text-2xl font-semibold text-[#102B4E] tabular-nums mt-1">
            {savedPropertyIds.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Up to 30 shortlisted</p>
        </div>

        <button
          type="button"
          onClick={() => setTenantHubTab('alerts')}
          className="bg-white border border-blue-100 hover:border-blue-300 rounded-xl p-4 text-left transition-colors"
        >
          <p className="text-xs text-slate-500">Alert Matches</p>
          <p className="font-mono text-2xl font-semibold text-[#163A6B] tabular-nums mt-1">
            {instantMatches.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {activeAlertsCount} active search {activeAlertsCount === 1 ? 'alert' : 'alerts'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTenantHubTab('compare')}
          className="bg-white border border-blue-100 hover:border-blue-300 rounded-xl p-4 text-left transition-colors"
        >
          <p className="text-xs text-slate-500">Compare Matrix</p>
          <p className="font-mono text-2xl font-semibold text-[#163A6B] tabular-nums mt-1">
            {compareIds.length}/4
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Rent, deposit &amp; Day-1 cash
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTenantHubTab('viewings')}
          className="bg-white border border-blue-100 hover:border-blue-300 rounded-xl p-4 text-left transition-colors"
        >
          <p className="text-xs text-slate-500">Viewings &amp; Offers</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {activeViewingCount + activeOfferCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {activeViewingCount} viewings · {activeOfferCount} formal offers
          </p>
        </button>
      </section>

      {/* Primary Hub Tab Bar */}
      <nav
        aria-label="Tenant Applicant Workspace"
        className="flex items-center gap-1 p-1.5 bg-blue-100/80 rounded-xl overflow-x-auto no-scrollbar"
      >
        {(
          [
            {
              id: 'saved',
              label: `Saved Homes (${savedPropertyIds.length})`,
              icon: <Heart className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              id: 'alerts',
              label: `Search Alerts (${savedSearches.length})`,
              icon: <Bell className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              id: 'compare',
              label: `Compare Matrix (${compareIds.length}/4)`,
              icon: <Scale className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              id: 'viewings',
              label: `Viewings & Offers (${tenantViewings.length + tenantApplications.length})`,
              icon: <Calendar className="w-3.5 h-3.5 shrink-0" />,
            },
            {
              id: 'passport',
              label: 'Applicant Passport',
              icon: <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTenantHubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tenantHubTab === tab.id
                ? 'bg-[#163A6B] text-white shadow-sm'
                : 'text-[#163A6B] hover:bg-white/70'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* TAB 1: SAVED HOMES */}
      {tenantHubTab === 'saved' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto no-scrollbar">
              {(['All', ...SHORTLIST_STATUS_OPTIONS] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setShortlistFilter(status)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    shortlistFilter === status
                      ? 'bg-white text-[#102B4E] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {tourSelectionIds.length > 0 && (
                <button
                  type="button"
                  onClick={startTourFromSelected}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    Schedule Viewing Tour ({tourSelectionIds.length})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setAppArea('public')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#163A6B] bg-white border border-blue-200 rounded-lg hover:bg-blue-50"
              >
                <span>Browse More Homes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {savedProperties.length === 0 ? (
            <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center space-y-4">
              <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Heart className="w-5 h-5" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                  {shortlistFilter === 'All'
                    ? 'No Saved Homes Yet'
                    : `No Homes Marked “${shortlistFilter}”`}
                </h2>
                <p className="text-sm text-slate-600">
                  {shortlistFilter === 'All'
                    ? 'Tap the Heart button on any home to build your shortlist, jot down viewing notes, compare costs, or book a multi-home viewing tour.'
                    : 'Switch filter to All or shortlist more properties from the UK rental catalogue.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (shortlistFilter !== 'All') {
                    setShortlistFilter('All');
                  } else {
                    setAppArea('public');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E]"
              >
                <span>
                  {shortlistFilter !== 'All'
                    ? 'Show All Saved Homes'
                    : 'Explore Available Rentals'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedProperties.map((prop) => (
                <SavedHomeCard
                  key={prop.id}
                  property={prop}
                  onSchedule={(p) => openSchedulerFor([p])}
                  onApply={(p) => setOfferTargetProperty(p)}
                  onInspect={inspectProperty}
                  isSelectedForTour={tourSelectionIds.includes(prop.id)}
                  onToggleTourSelect={toggleTourSelection}
                />
              ))}
            </div>
          )}

          {/* Recommended Matches Based on Applicant Passport */}
          {recommendedUnsaved.length > 0 && (
            <div className="pt-4 border-t border-blue-200/80 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                    Homes Matching Your Budget &amp; Bedroom Criteria
                  </h2>
                  <p className="text-xs text-slate-600">
                    Up to {formatCurrencyPcm(tenantProfile.maxBudgetPcm)} ·{' '}
                    {tenantProfile.minBedrooms === 0
                      ? 'Studio+'
                      : `${tenantProfile.minBedrooms}+ Bedrooms`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedUnsaved.map((prop) => (
                  <article
                    key={prop.id}
                    className="bg-white border border-blue-100 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="relative">
                      <PropertyImage
                        src={prop.imageUrl}
                        alt={prop.title}
                        className="w-full aspect-[4/3]"
                      />
                      <button
                        type="button"
                        onClick={() => void toggleSavedProperty(prop.id)}
                        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 text-xs font-semibold text-[#102B4E] hover:text-rose-600 shadow-sm"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#102B4E] tabular-nums">
                          {formatCurrencyPcm(prop.rentPcm)} · {prop.postcode}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5">
                          {prop.addressLine}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {prop.area} · {formatBedrooms(prop.bedrooms)} ·{' '}
                          {prop.furnishing}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => inspectProperty(prop.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#163A6B] hover:underline"
                      >
                        <span>Inspect Home</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAVED SEARCH ALERTS & INSTANT MATCH FEED */}
      {tenantHubTab === 'alerts' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                Saved Search Alerts &amp; Instant New-Match Feed
              </h2>
              <p className="text-xs text-slate-600">
                Save custom postcode, rent, bedroom, and pet-friendly criteria to spot verified UK listings immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAlertFormOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{alertFormOpen ? 'Close Builder' : 'New Search Alert'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAppArea('public')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#163A6B] bg-white border border-blue-200 rounded-lg hover:bg-blue-50"
              >
                <span>Open Portal Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {alertFeedback && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-medium text-[#102B4E] flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{alertFeedback}</span>
            </div>
          )}

          {alertFormOpen && (
            <form
              onSubmit={(e) => void handleCreateSearchAlert(e)}
              className="bg-white border border-blue-200 rounded-2xl p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alert Name
                  </label>
                  <input
                    type="text"
                    value={alertLabel}
                    onChange={(e) => setAlertLabel(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. SW7 2-Bed under £4,200"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location / UK Postcode
                  </label>
                  <input
                    type="text"
                    value={alertLocation}
                    onChange={(e) => setAlertLocation(e.target.value)}
                    maxLength={100}
                    placeholder="e.g. SW7, Canary Wharf, Manchester"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Property Type
                  </label>
                  <select
                    value={alertType}
                    onChange={(e) =>
                      setAlertType(e.target.value as 'All' | PropertyType)
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="All">All Property Types</option>
                    <option value="Flat">Flat</option>
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Maisonette">Maisonette</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minimum Bedrooms
                  </label>
                  <select
                    value={alertMinBeds}
                    onChange={(e) => setAlertMinBeds(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value={-1}>Any Bedrooms</option>
                    <option value={0}>Studio</option>
                    <option value={1}>1+ Bedroom</option>
                    <option value={2}>2+ Bedrooms</option>
                    <option value={3}>3+ Bedrooms</option>
                    <option value={4}>4+ Bedrooms</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Max Monthly Rent (£ pcm)
                  </label>
                  <input
                    type="number"
                    min={300}
                    max={MAX_ADVERTISED_RENT_PCM}
                    step={50}
                    value={alertMaxRent}
                    onChange={(e) =>
                      setAlertMaxRent(
                        Math.min(
                          MAX_ADVERTISED_RENT_PCM,
                          Math.max(300, Number(e.target.value) || 300)
                        )
                      )
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alertPetsOnly}
                      onChange={(e) => setAlertPetsOnly(e.target.checked)}
                      className="rounded border-slate-300 text-[#163A6B]"
                    />
                    <PawPrint className="w-3.5 h-3.5 text-blue-700" />
                    <span>Pet-friendly mentions only</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAlertFormOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tenantSyncing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] disabled:opacity-60"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Save Search Alert</span>
                </button>
              </div>
            </form>
          )}

          {/* Saved Alert Rules */}
          {savedSearches.length === 0 ? (
            <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-blue-50 text-[#163A6B] flex items-center justify-center mx-auto">
                <Bell className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#102B4E]">
                No Saved Search Alerts Yet
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Create an alert above or click “Save Search Alert” directly from the public rental search bar to build your instant match feed.
              </p>
              <button
                type="button"
                onClick={() => setAlertFormOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Search Alert</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {savedSearches.map((search) => {
                const matchCount = publicProperties.filter((p) =>
                  propertyMatchesSavedSearch(p, search)
                ).length;

                return (
                  <div
                    key={search.id}
                    className="bg-white border border-blue-200 rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-[#102B4E]">
                          {search.label}
                        </h3>
                        <span
                          className={`text-[11px] font-semibold ${
                            search.alertsEnabled
                              ? 'text-emerald-700'
                              : 'text-slate-500'
                          }`}
                        >
                          {search.alertsEnabled ? 'Alerts Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {search.locationQuery || 'All UK areas'} ·{' '}
                        {search.propertyType === 'All'
                          ? 'All property types'
                          : search.propertyType}{' '}
                        ·{' '}
                        {search.minBedrooms < 0
                          ? 'Any beds'
                          : search.minBedrooms === 0
                          ? 'Studio'
                          : `${search.minBedrooms}+ beds`}{' '}
                        · Up to{' '}
                        <span className="font-mono font-semibold tabular-nums">
                          {formatCurrencyPcm(search.maxRentPcm)}
                        </span>
                        {search.petFriendlyOnly ? ' · Pet-friendly' : ''}
                      </p>
                      <p className="text-xs font-medium text-[#163A6B] font-mono tabular-nums">
                        {matchCount} live {matchCount === 1 ? 'listing' : 'listings'} matching
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => launchSavedSearchInPortal(search)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                      >
                        <Play className="w-3 h-3" />
                        <span>Run in Search</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void saveSearchAlert({
                              ...search,
                              alertsEnabled: !search.alertsEnabled,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          {search.alertsEnabled ? (
                            <>
                              <BellOff className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Bell className="w-3.5 h-3.5" />
                              <span>Resume</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteSearchAlert(search.id)}
                          aria-label={`Delete alert ${search.label}`}
                          className="p-1.5 text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Instant Match Feed */}
          {savedSearches.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-blue-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold text-[#102B4E]">
                  Instant Match Feed ({instantMatches.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Updated live across all active search alerts
                </span>
              </div>

              {instantMatches.length === 0 ? (
                <div className="bg-white border border-blue-100 rounded-2xl p-6 text-center text-xs text-slate-600">
                  No verified UK homes currently match your active alerts. Try broadening your postcode or monthly rent cap.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {instantMatches.map(({ property: prop, matchedSearchLabels }) => {
                    const isSaved = Boolean(savedItemsById[prop.id]);
                    const isComparing = compareIds.includes(prop.id);

                    return (
                      <article
                        key={prop.id}
                        className="bg-white border border-blue-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative">
                            <PropertyImage
                              src={prop.imageUrl}
                              alt={prop.title}
                              className="w-full aspect-[4/3]"
                            />
                            <button
                              type="button"
                              onClick={() => void toggleSavedProperty(prop.id)}
                              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 text-xs font-semibold text-[#102B4E] shadow-sm"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isSaved ? 'fill-rose-600 text-rose-600' : ''
                                }`}
                              />
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                          </div>

                          <div className="p-4 space-y-1.5">
                            <p className="text-[11px] font-semibold text-emerald-700">
                              Matches: {matchedSearchLabels.join(' · ')}
                            </p>
                            <p className="font-mono text-base font-semibold text-[#102B4E] tabular-nums">
                              {formatCurrencyPcm(prop.rentPcm)}
                            </p>
                            <button
                              type="button"
                              onClick={() => inspectProperty(prop.id)}
                              className="font-display text-lg font-semibold text-[#102B4E] hover:text-blue-700 text-left block"
                            >
                              {prop.addressLine}
                            </button>
                            <p className="text-xs text-slate-600">
                              {prop.area} · {prop.postcode} · {formatBedrooms(prop.bedrooms)} ·{' '}
                              {prop.furnishing}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleCompareProperty(prop.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border ${
                              isComparing
                                ? 'bg-[#163A6B] text-white border-[#163A6B]'
                                : 'bg-white text-[#163A6B] border-blue-200 hover:bg-blue-50'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>{isComparing ? 'Comparing' : 'Compare'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setOfferTargetProperty(prop)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>Offer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openSchedulerFor([prop])}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] ml-auto"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COMPARE SIDE-BY-SIDE */}
      {tenantHubTab === 'compare' && (
        <PropertyCompareMatrix
          onScheduleHomes={(list) => openSchedulerFor(list)}
          onApplyProperty={(prop) => setOfferTargetProperty(prop)}
          onInspectProperty={inspectProperty}
        />
      )}

      {/* TAB 4: VIEWINGS & FORMAL TENANCY OFFERS */}
      {tenantHubTab === 'viewings' && (
        <div className="space-y-6">
          {/* Formal Tenancy Offers & Holding Deposit Status */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                  Formal Tenancy Offers ({tenantApplications.length})
                </h2>
                <p className="text-xs text-slate-600">
                  Anti-bidding compliant offers with Tenant Fees Act 2019 1-week holding deposit &amp; 5/6-week security deposit caps.
                </p>
              </div>
              {savedProperties.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOfferTargetProperty(savedProperties[0])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Submit Offer on Shortlisted Home</span>
                </button>
              )}
            </div>

            {tenantApplications.length === 0 ? (
              <div className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  You haven’t submitted a formal tenancy offer yet. Open any property or shortlist card and click{' '}
                  <strong className="text-[#102B4E]">Submit Offer</strong> to apply with your reusable Applicant Passport.
                </p>
                <button
                  type="button"
                  onClick={() => setAppArea('public')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 shrink-0 self-start sm:self-auto"
                >
                  <span>Browse Rentals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {tenantApplications.map((app) => {
                  const statusColor =
                    app.status === 'Accepted for Referencing'
                      ? 'text-emerald-700'
                      : app.status === 'Under Review'
                      ? 'text-blue-700'
                      : app.status === 'Declined'
                      ? 'text-rose-700'
                      : app.status === 'Withdrawn'
                      ? 'text-slate-500'
                      : 'text-amber-700';
                  const canWithdraw =
                    app.status === 'Submitted' || app.status === 'Under Review';

                  return (
                    <div
                      key={app.id}
                      className="bg-white border border-blue-200 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className={`font-semibold ${statusColor}`}>
                              {app.status}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-slate-500">
                              Submitted {formatDateShortUK(app.createdAt)}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-slate-600">
                              Move-in {formatDateShortUK(app.proposedMoveInDate)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => inspectProperty(app.propertyId)}
                            className="font-display text-xl font-semibold text-[#102B4E] hover:text-blue-700 text-left"
                          >
                            {app.propertyAddress} ({app.propertyPostcode})
                          </button>
                          <p className="text-xs text-slate-600">
                            {app.householdSummary}
                            {app.hasPets && app.petDetails
                              ? ` · Pet request: ${app.petDetails}`
                              : ''}
                          </p>
                        </div>

                        {canWithdraw && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateTenantApplication(app.id, {
                                status: 'Withdrawn',
                              })
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 self-start shrink-0"
                          >
                            Withdraw Offer
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2.5 border-t border-slate-100 text-xs">
                        <div className="bg-slate-50 rounded-lg p-2.5">
                          <p className="text-[11px] text-slate-500">Offered Rent</p>
                          <p className="font-mono font-semibold text-[#102B4E] tabular-nums">
                            {formatCurrencyPcm(app.offerRentPcm)}
                          </p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-2.5">
                          <p className="text-[11px] text-slate-500">Advertised Cap</p>
                          <p className="font-mono font-semibold text-slate-800 tabular-nums">
                            {formatCurrencyPcm(app.askingRentPcm)}
                          </p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-2.5">
                          <p className="text-[11px] text-slate-500">1-Wk Holding Cap</p>
                          <p className="font-mono font-semibold text-slate-800 tabular-nums">
                            £{app.holdingDepositAmount.toLocaleString('en-GB')}
                          </p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-2.5">
                          <p className="text-[11px] text-slate-500">Security Deposit</p>
                          <p className="font-mono font-semibold text-slate-800 tabular-nums">
                            £{app.securityDepositAmount.toLocaleString('en-GB')}
                          </p>
                        </div>
                      </div>

                      {app.agencyNote && (
                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#102B4E]">
                          <span className="font-semibold">Letting Agent Response: </span>
                          <span>{app.agencyNote}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Viewing Appointments Section */}
          <div className="space-y-4 pt-4 border-t border-blue-200/80">
            <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
              Viewing Schedule ({tenantViewings.length})
            </h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(['All', 'Active', 'Closed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setViewingFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                    viewingFilter === f
                      ? 'bg-white text-[#102B4E] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {savedProperties.length > 0 && (
              <button
                type="button"
                onClick={() => openSchedulerFor(savedProperties.slice(0, 4))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Tour from Shortlist</span>
              </button>
            )}
          </div>

          {filteredViewings.length === 0 ? (
            <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-blue-50 text-[#163A6B] flex items-center justify-center mx-auto">
                <Calendar className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                No Viewing Requests Yet
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Request an in-person viewing or live video tour from any home page,
                or batch-schedule multiple homes from your shortlist.
              </p>
              <button
                type="button"
                onClick={() => setAppArea('public')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
              >
                <span>Find Homes to View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredViewings.map((v) => {
                const isClosed =
                  v.status === 'Cancelled' || v.status === 'Completed';
                const isEditing = rescheduleId === v.id;
                const statusClass =
                  v.status === 'Confirmed'
                    ? 'text-emerald-700'
                    : v.status === 'Rescheduled'
                    ? 'text-blue-700'
                    : v.status === 'Cancelled'
                    ? 'text-slate-500'
                    : 'text-amber-700';

                return (
                  <div
                    key={v.id}
                    className="bg-white border border-blue-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-24 shrink-0 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
                          <p className="font-mono text-sm font-semibold text-[#102B4E] tabular-nums">
                            {v.timeSlot}
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {formatDateShortUK(v.preferredDate)}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className={`font-semibold ${statusClass}`}>
                              {v.status}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-600">
                              {v.viewingFormat === 'Live Video' ? (
                                <Video className="w-3.5 h-3.5 text-blue-700" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-blue-700" />
                              )}
                              <span>{v.viewingFormat}</span>
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono font-semibold text-slate-800 tabular-nums">
                              {formatCurrencyPcm(v.rentPcm)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => inspectProperty(v.propertyId)}
                            className="font-display text-xl font-semibold text-[#102B4E] hover:text-blue-700 text-left"
                          >
                            {v.propertyAddress} ({v.propertyPostcode})
                          </button>
                          <p className="text-xs text-slate-600">
                            {v.householdSummary}
                            {v.moveInTarget ? ` · Move-in: ${v.moveInTarget}` : ''}
                            {v.hasPets ? ' · Pet request noted' : ''}
                          </p>
                        </div>
                      </div>

                      {!isClosed && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              isEditing ? setRescheduleId(null) : beginReschedule(v)
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                          >
                            {isEditing ? 'Close' : 'Reschedule'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateTenantViewing(v.id, {
                                status: 'Cancelled',
                              })
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing && (
                      <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            New Date
                          </label>
                          <input
                            type="date"
                            value={rescheduleDate}
                            onChange={(e) => setRescheduleDate(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Time Slot
                          </label>
                          <select
                            value={rescheduleTime}
                            onChange={(e) => setRescheduleTime(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            {[
                              '09:30',
                              '10:30',
                              '11:30',
                              '12:30',
                              '14:00',
                              '15:30',
                              '17:00',
                            ].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Format
                          </label>
                          <select
                            value={rescheduleFormat}
                            onChange={(e) =>
                              setRescheduleFormat(
                                e.target.value as TenantViewingFormat
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="In-Person">In-Person</option>
                            <option value="Live Video">Live Video</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => void confirmReschedule(v.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                        >
                          Confirm New Time
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      )}

      {/* TAB 4: TENANT APPLICANT PASSPORT */}
      {tenantHubTab === 'passport' && (
        <form
          onSubmit={(e) => void handlePassportSubmit(e)}
          className="bg-white border border-blue-200 rounded-2xl p-6 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
                Reusable Applicant Rent Passport
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Save your household preferences once to auto-fill every viewing request and highlight affordability in your Comparison Matrix.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>Private to your account · Zero ID scans stored</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Applicant Name
              </label>
              <input
                type="text"
                value={passportDraft.displayName}
                onChange={(e) =>
                  setPassportDraft((p) => ({ ...p, displayName: e.target.value }))
                }
                required
                maxLength={100}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Household Type
              </label>
              <select
                value={passportDraft.householdType}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    householdType: e.target.value as HouseholdType,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {[
                  'Solo Professional',
                  'Couple',
                  'Sharers',
                  'Family',
                  'Student / Guarantor',
                ].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Adult &amp; Child Occupants
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={passportDraft.occupantsCount}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    occupantsCount: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employment Status
              </label>
              <select
                value={passportDraft.employmentStatus}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    employmentStatus: e.target.value as TenantEmploymentStatus,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {[
                  'Employed Full-Time',
                  'Self-Employed',
                  'Relocating',
                  'Student',
                  'Other',
                ].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Move-In Window
              </label>
              <input
                type="text"
                value={passportDraft.desiredMoveIn}
                onChange={(e) =>
                  setPassportDraft((p) => ({ ...p, desiredMoveIn: e.target.value }))
                }
                maxLength={40}
                placeholder="e.g. Early January 2027"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Furnishing
              </label>
              <select
                value={passportDraft.furnishingPref}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    furnishingPref: e.target.value as TenantApplicantProfile['furnishingPref'],
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Any">Any</option>
                <option value="Furnished">Furnished</option>
                <option value="Part-Furnished">Part-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Areas / Postcodes
              </label>
              <input
                type="text"
                value={passportDraft.preferredAreas}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    preferredAreas: e.target.value,
                  }))
                }
                maxLength={140}
                placeholder="e.g. SW7, SW3, E14"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Monthly Budget (£ pcm, cap £7,500)
              </label>
              <input
                type="number"
                min={300}
                max={MAX_ADVERTISED_RENT_PCM}
                step={50}
                value={passportDraft.maxBudgetPcm}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    maxBudgetPcm: Number(e.target.value) || 300,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Minimum Bedrooms
              </label>
              <select
                value={passportDraft.minBedrooms}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    minBedrooms: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value={0}>Studio+</option>
                <option value={1}>1+ Bed</option>
                <option value={2}>2+ Beds</option>
                <option value={3}>3+ Beds</option>
                <option value={4}>4+ Beds</option>
              </select>
            </div>
          </div>

          {/* Affordability Calculator Helper & Pets Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-800">
                Annual Combined Household Income (£, optional referencing guide)
              </label>
              <input
                type="number"
                min={0}
                max={2000000}
                step={1000}
                value={passportDraft.annualHouseholdIncome || ''}
                onChange={(e) =>
                  setPassportDraft((p) => ({
                    ...p,
                    annualHouseholdIncome: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                placeholder="e.g. 108000"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
              />
              {monthlyRentCeiling30x > 0 ? (
                <p className="text-xs text-slate-600">
                  Standard UK 30× referencing guide:{' '}
                  <strong className="font-mono text-[#102B4E]">
                    {formatCurrencyPcm(monthlyRentCeiling30x)}
                  </strong>{' '}
                  comfortable ceiling (highlighted automatically in Compare Matrix).
                </p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Optional — stays private to your account to flag referencing readiness across compared homes.
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={passportDraft.hasPets}
                  onChange={(e) =>
                    setPassportDraft((p) => ({ ...p, hasPets: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-[#163A6B]"
                />
                <PawPrint className="w-3.5 h-3.5 text-blue-700" />
                <span>Requesting consent for a pet (Renters’ Rights Act)</span>
              </label>
              <input
                type="text"
                value={passportDraft.petDetails}
                onChange={(e) =>
                  setPassportDraft((p) => ({ ...p, petDetails: e.target.value }))
                }
                maxLength={120}
                disabled={!passportDraft.hasPets}
                placeholder="e.g. 1 quiet indoor cat, neutered & microchipped"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reusable Household Introduction (pre-filled on viewing bookings)
            </label>
            <textarea
              rows={3}
              value={passportDraft.applicantBio}
              onChange={(e) =>
                setPassportDraft((p) => ({ ...p, applicantBio: e.target.value }))
              }
              maxLength={400}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          {passportError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
              {passportError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              {firebaseUser
                ? 'Changes sync directly to your Google-authenticated Tenant Profile.'
                : 'Saved in this browser; sign in with Google anytime to sync.'}
            </span>

            <button
              type="submit"
              disabled={tenantSyncing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E] disabled:opacity-60"
            >
              {passportSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Passport Saved</span>
                </>
              ) : (
                <span>
                  {tenantSyncing ? 'Saving...' : 'Save Applicant Passport'}
                </span>
              )}
            </button>
          </div>
        </form>
      )}

      <ViewingSchedulerModal
        open={schedulerOpen}
        initialProperties={schedulerProperties}
        onClose={() => setSchedulerOpen(false)}
      />

      <TenancyOfferModal
        open={Boolean(offerTargetProperty)}
        property={offerTargetProperty}
        onClose={() => setOfferTargetProperty(null)}
      />
    </div>
  );
};
