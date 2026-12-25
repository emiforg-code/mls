import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  PawPrint,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing, TenantViewingFormat } from '../types';
import { AgencyTrustSummary } from './AgencyTrustSummary';
import { formatCurrencyPcm } from '../utils/format';

interface ViewingSchedulerModalProps {
  open: boolean;
  initialProperties: PropertyListing[];
  onClose: () => void;
}

const SLOT_OPTIONS = [
  '09:30',
  '10:30',
  '11:30',
  '12:30',
  '14:00',
  '15:30',
  '17:00',
];

function getDefaultDate(): string {
  const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export const ViewingSchedulerModal: React.FC<ViewingSchedulerModalProps> = ({
  open,
  initialProperties,
  onClose,
}) => {
  const {
    tenantProfile,
    firebaseUser,
    signInWithGoogle,
    submitViewingRequests,
    openTenantHub,
    agents,
  } = useNetwork();

  const [preferredDate, setPreferredDate] = useState(getDefaultDate);
  const [alternativeDate, setAlternativeDate] = useState('');
  const [viewingFormat, setViewingFormat] =
    useState<TenantViewingFormat>('In-Person');
  const [slotByPropertyId, setSlotByPropertyId] = useState<
    Record<string, string>
  >({});
  const [householdSummary, setHouseholdSummary] = useState('');
  const [moveInTarget, setMoveInTarget] = useState('');
  const [hasPets, setHasPets] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedCount, setSubmittedCount] = useState<number>(0);

  const selectedProperties = useMemo(
    () => initialProperties.slice(0, 4),
    [initialProperties]
  );

  useEffect(() => {
    if (!open) return;
    setSubmittedCount(0);
    setSubmitError(null);
    const defaultSlots: Record<string, string> = {};
    selectedProperties.forEach((p, idx) => {
      defaultSlots[p.id] = SLOT_OPTIONS[Math.min(idx + 1, SLOT_OPTIONS.length - 1)];
    });
    setSlotByPropertyId(defaultSlots);
    setHouseholdSummary(
      tenantProfile.applicantBio ||
        `${tenantProfile.householdType} (${tenantProfile.occupantsCount} ${
          tenantProfile.occupantsCount === 1 ? 'person' : 'people'
        }, ${tenantProfile.employmentStatus}).`
    );
    setMoveInTarget(tenantProfile.desiredMoveIn || 'Flexible');
    setHasPets(tenantProfile.hasPets);
  }, [open, selectedProperties, tenantProfile]);

  if (!open || selectedProperties.length === 0) return null;

  const isMultiTour = selectedProperties.length > 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const payload = selectedProperties.map((prop, idx) => ({
      propertyId: prop.id,
      preferredDate,
      timeSlot:
        slotByPropertyId[prop.id] ||
        SLOT_OPTIONS[Math.min(idx + 1, SLOT_OPTIONS.length - 1)],
      alternativeDate,
      viewingFormat,
      householdSummary,
      moveInTarget,
      hasPets,
    }));

    const res = await submitViewingRequests(payload);
    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(res.error || 'Could not submit viewing request.');
      return;
    }

    setSubmittedCount(res.count);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Schedule property viewing"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl border border-blue-200 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-[#0E2646] text-white">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-medium">
              {isMultiTour
                ? `Schedule ${selectedProperties.length}-Home Viewing Tour`
                : 'Request Property Viewing'}
            </h2>
            <p className="text-xs text-blue-200 mt-0.5">
              {isMultiTour
                ? 'Staggered appointment slots synced to your Viewing Tracker'
                : `${selectedProperties[0].addressLine} · ${formatCurrencyPcm(
                    selectedProperties[0].rentPcm
                  )}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scheduler"
            className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedCount > 0 ? (
          <div className="p-6 space-y-5 overflow-y-auto">
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-slate-900">
                {submittedCount === 1
                  ? 'Viewing Request Submitted'
                  : `${submittedCount} Viewing Requests Scheduled`}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {firebaseUser
                  ? 'Your viewing schedule is saved to your Tenant Applicant account and routed to the appointed listing agency.'
                  : 'Your viewing requests are saved in this browser session and routed to the listing calendar.'}
              </p>
            </div>

            {firebaseUser && selectedProperties[0] && (
              <AgencyTrustSummary
                agent={agents[selectedProperties[0].listingAgentId]}
                agentId={selectedProperties[0].listingAgentId}
                isAuthenticated={Boolean(firebaseUser)}
                compact
              />
            )}

            {!firebaseUser && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2.5">
                <p className="text-xs font-semibold text-[#102B4E]">
                  Want to track confirmations across devices?
                </p>
                <p className="text-xs text-slate-600">
                  Sign in with Google to attach your shortlist and viewing schedule to your persistent Tenant Applicant account.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openTenantHub('viewings');
                }}
                className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E]"
              >
                Open My Viewing Tracker
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="p-5 sm:p-6 space-y-4 overflow-y-auto"
          >
            {/* Viewing Format */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Viewing Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setViewingFormat('In-Person')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    viewingFormat === 'In-Person'
                      ? 'bg-[#163A6B] text-white border-[#163A6B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>In-Person Accompanied</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingFormat('Live Video')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    viewingFormat === 'Live Video'
                      ? 'bg-[#163A6B] text-white border-[#163A6B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Live Video Tour</span>
                </button>
              </div>
            </div>

            {/* Preferred & Alternative Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Backup Date (Optional)
                </label>
                <input
                  type="date"
                  value={alternativeDate}
                  onChange={(e) => setAlternativeDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {/* Property Time Slot Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                {isMultiTour
                  ? 'Staggered Tour Time Slots'
                  : 'Preferred Appointment Time'}
              </label>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {selectedProperties.map((prop, idx) => {
                  const slot =
                    slotByPropertyId[prop.id] ||
                    SLOT_OPTIONS[Math.min(idx + 1, SLOT_OPTIONS.length - 1)];
                  const agencyName = firebaseUser
                    ? agents[prop.listingAgentId]?.agencyName ?? 'Lead Agency'
                    : 'Appointed Listing Agency';
                  return (
                    <div
                      key={prop.id}
                      className="p-3 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {isMultiTour ? `Stop ${idx + 1}: ` : ''}
                          {prop.addressLine} ({prop.postcode})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {formatCurrencyPcm(prop.rentPcm)} · {agencyName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <select
                          aria-label={`Time slot for ${prop.addressLine}`}
                          value={slot}
                          onChange={(e) =>
                            setSlotByPropertyId((prev) => ({
                              ...prev,
                              [prop.id]: e.target.value,
                            }))
                          }
                          className="px-2.5 py-1.5 text-xs font-mono font-semibold border border-slate-300 rounded-lg bg-white"
                        >
                          {SLOT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Target Move-In & Pets Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Move-In Window
                </label>
                <input
                  type="text"
                  value={moveInTarget}
                  onChange={(e) => setMoveInTarget(e.target.value)}
                  maxLength={40}
                  placeholder="e.g. 15 Jan 2027 or Flexible"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2.5 px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="rounded border-slate-300 text-[#163A6B]"
                />
                <PawPrint className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>Include Renters’ Rights Act pet request</span>
              </label>
            </div>

            {/* Pre-filled Applicant Summary */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Applicant Household Summary
                </label>
                <span className="text-[11px] text-slate-500">
                  Pre-filled from Applicant Passport
                </span>
              </div>
              <textarea
                rows={2}
                value={householdSummary}
                onChange={(e) => setHouseholdSummary(e.target.value)}
                required
                maxLength={400}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>
                Zero fees to view or apply under the Tenant Fees Act 2019. No bank
                details or ID scans are requested during viewing booking.
              </span>
            </div>

            {submitError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] disabled:opacity-60"
              >
                {submitting
                  ? 'Sending...'
                  : isMultiTour
                  ? `Request ${selectedProperties.length} Viewings`
                  : 'Request Viewing'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
