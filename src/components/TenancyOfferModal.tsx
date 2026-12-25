import React, { useEffect, useState } from 'react';
import { Check, FileCheck2, Lock, PawPrint, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing } from '../types';
import { AgencyTrustSummary } from './AgencyTrustSummary';
import { formatCurrencyPcm } from '../utils/format';
import {
  calculateMaxHoldingDeposit,
  calculateMaxSecurityDeposit,
} from '../utils/tenancyLaws';

interface TenancyOfferModalProps {
  open: boolean;
  property: PropertyListing | null;
  onClose: () => void;
}

function getDefaultMoveInDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return d.toISOString().slice(0, 10);
}

export const TenancyOfferModal: React.FC<TenancyOfferModalProps> = ({
  open,
  property,
  onClose,
}) => {
  const {
    agents,
    tenantProfile,
    firebaseUser,
    signInWithGoogle,
    submitTenancyOffer,
    openTenantHub,
    tenantSyncing,
  } = useNetwork();

  const [offerRentPcm, setOfferRentPcm] = useState(2500);
  const [proposedMoveInDate, setProposedMoveInDate] = useState(getDefaultMoveInDate());
  const [occupantsCount, setOccupantsCount] = useState(tenantProfile.occupantsCount || 1);
  const [householdSummary, setHouseholdSummary] = useState('');
  const [employmentSummary, setEmploymentSummary] = useState('');
  const [annualHouseholdIncome, setAnnualHouseholdIncome] = useState(
    tenantProfile.annualHouseholdIncome || 0
  );
  const [hasPets, setHasPets] = useState(tenantProfile.hasPets);
  const [petDetails, setPetDetails] = useState(tenantProfile.petDetails || '');
  const [applicantNote, setApplicantNote] = useState('');
  const [confirmedActCompliance, setConfirmedActCompliance] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (!open || !property) return;
    setOfferRentPcm(property.rentPcm);
    setProposedMoveInDate(getDefaultMoveInDate());
    setOccupantsCount(tenantProfile.occupantsCount || 1);
    setHouseholdSummary(
      `${tenantProfile.householdType} (${tenantProfile.occupantsCount} ${
        tenantProfile.occupantsCount === 1 ? 'occupant' : 'occupants'
      }) · ${tenantProfile.applicantBio || 'Reliable working household.'}`
    );
    setEmploymentSummary(tenantProfile.employmentStatus || 'Employed Full-Time');
    setAnnualHouseholdIncome(tenantProfile.annualHouseholdIncome || 0);
    setHasPets(tenantProfile.hasPets);
    setPetDetails(tenantProfile.petDetails || '');
    setApplicantNote('');
    setConfirmedActCompliance(true);
    setErrorMsg(null);
    setSubmittedSuccess(false);
  }, [open, property, tenantProfile]);

  if (!open || !property) return null;

  const safeOffer = Math.min(
    property.rentPcm,
    Math.max(300, Math.round(offerRentPcm || property.rentPcm))
  );
  const maxHoldingDeposit = calculateMaxHoldingDeposit(safeOffer);
  const depositInfo = calculateMaxSecurityDeposit(safeOffer, property.depositWeeks);
  const dayOneMoveInCash = safeOffer + depositInfo.maxAmount;
  const incomeThreshold30x =
    annualHouseholdIncome > 0 ? Math.floor(annualHouseholdIncome / 30) : 0;
  const meets30x = incomeThreshold30x > 0 && incomeThreshold30x >= safeOffer;
  const listingAgent = agents[property.listingAgentId];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (offerRentPcm > property.rentPcm) {
      setErrorMsg(
        `Under England’s Renters’ Rights Act, offers above the advertised asking rent (£${property.rentPcm.toLocaleString(
          'en-GB'
        )} pcm) are prohibited.`
      );
      return;
    }

    if (!confirmedActCompliance) {
      setErrorMsg('Please confirm the tenancy offer and statutory fee declaration.');
      return;
    }

    const res = await submitTenancyOffer({
      propertyId: property.id,
      offerRentPcm: safeOffer,
      proposedMoveInDate,
      occupantsCount,
      householdSummary: householdSummary.trim() || tenantProfile.householdType,
      employmentSummary: employmentSummary.trim() || tenantProfile.employmentStatus,
      annualHouseholdIncome,
      hasPets,
      petDetails,
      applicantNote,
    });

    if (!res.ok) {
      setErrorMsg(res.error || 'Could not submit tenancy offer.');
      return;
    }

    setSubmittedSuccess(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tenancy-offer-title"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-blue-200 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="px-4 sm:px-6 py-4 bg-[#102B4E] text-white flex items-center justify-between shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
              Assured Periodic Tenancy · Formal Offer
            </p>
            <h2
              id="tenancy-offer-title"
              className="font-display text-xl sm:text-2xl font-semibold"
            >
              Submit Tenancy Offer &amp; Application
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tenancy offer modal"
            className="p-2 rounded-lg text-blue-100 hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {submittedSuccess ? (
            <div className="py-5 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-display text-2xl font-semibold text-[#102B4E]">
                  Tenancy Offer Submitted
                </h3>
                <p className="text-sm text-slate-600">
                  Your offer of{' '}
                  <strong className="font-mono text-[#102B4E]">
                    {formatCurrencyPcm(safeOffer)}
                  </strong>{' '}
                  for {property.addressLine} has been logged with the appointed listing
                  office. No holding deposit is taken online at this step.
                </p>
              </div>

              <div className="max-w-md mx-auto text-left">
                <AgencyTrustSummary
                  agent={listingAgent}
                  agentId={property.listingAgentId}
                  isAuthenticated={Boolean(firebaseUser)}
                  compact
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openTenantHub('viewings');
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                >
                  Track Offer Status in Applicant Hub
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
              {/* Property Summary + Statutory Deposit & Move-In Cash Strip */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#102B4E]">
                      {property.addressLine} ({property.postcode})
                    </p>
                    <p className="text-xs text-slate-600">
                      {property.title} · Asking rent{' '}
                      <span className="font-mono font-semibold">
                        {formatCurrencyPcm(property.rentPcm)}
                      </span>
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-blue-800">
                    APT · Zero admin fees
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-blue-200/70 text-xs">
                  <div className="bg-white rounded-lg p-2.5 border border-blue-100">
                    <p className="text-slate-500">Max Holding Deposit (1 wk)</p>
                    <p className="font-mono text-base font-semibold text-[#102B4E] tabular-nums mt-0.5">
                      £{maxHoldingDeposit.toLocaleString('en-GB')}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-blue-100">
                    <p className="text-slate-500">
                      Security Deposit ({depositInfo.weeks} wks)
                    </p>
                    <p className="font-mono text-base font-semibold text-[#102B4E] tabular-nums mt-0.5">
                      £{depositInfo.maxAmount.toLocaleString('en-GB')}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-blue-100">
                    <p className="text-slate-500">Day-1 Move-In Total</p>
                    <p className="font-mono text-base font-semibold text-[#163A6B] tabular-nums mt-0.5">
                      £{dayOneMoveInCash.toLocaleString('en-GB')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rent Offer & Move-In Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly Offer (£ pcm, max £{property.rentPcm.toLocaleString('en-GB')})
                  </label>
                  <input
                    type="number"
                    min={300}
                    max={property.rentPcm}
                    step={25}
                    value={offerRentPcm}
                    onChange={(e) => setOfferRentPcm(Number(e.target.value) || 300)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Bidding above advertised asking rent is banned in England.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Proposed Move-In Date
                  </label>
                  <input
                    type="date"
                    value={proposedMoveInDate}
                    onChange={(e) => setProposedMoveInDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Max 1 month’s rent payable in advance prior to start date.
                  </p>
                </div>
              </div>

              {/* Applicant Passport Pre-Fill */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Total Occupants
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={occupantsCount}
                    onChange={(e) =>
                      setOccupantsCount(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Employment Status
                  </label>
                  <input
                    type="text"
                    value={employmentSummary}
                    onChange={(e) => setEmploymentSummary(e.target.value)}
                    required
                    maxLength={160}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Combined Income (£/yr)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2000000}
                    step={1000}
                    value={annualHouseholdIncome || ''}
                    onChange={(e) =>
                      setAnnualHouseholdIncome(
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    placeholder="e.g. 108000"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              {annualHouseholdIncome > 0 && (
                <p
                  className={`text-xs font-medium ${
                    meets30x ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {meets30x
                    ? `Referencing readiness: meets standard 30× UK threshold (up to £${incomeThreshold30x.toLocaleString(
                        'en-GB'
                      )} pcm).`
                    : `30× referencing guide is £${incomeThreshold30x.toLocaleString(
                        'en-GB'
                      )} pcm — a UK guarantor or joint applicant may be requested.`}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Household Summary (sent to listing agency)
                </label>
                <textarea
                  rows={2}
                  value={householdSummary}
                  onChange={(e) => setHouseholdSummary(e.target.value)}
                  required
                  maxLength={400}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPets}
                    onChange={(e) => setHasPets(e.target.checked)}
                    className="rounded border-slate-300 text-[#163A6B]"
                  />
                  <PawPrint className="w-3.5 h-3.5 text-blue-700" />
                  <span>
                    Include written pet consent request (Renters’ Rights Act 28-day rule)
                  </span>
                </label>
                {hasPets && (
                  <input
                    type="text"
                    value={petDetails}
                    onChange={(e) => setPetDetails(e.target.value)}
                    maxLength={120}
                    placeholder="Pet type, age & vaccination/insurance note..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Offer Notes (furniture requests, parking, flexibility)
                </label>
                <input
                  type="text"
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                  maxLength={400}
                  placeholder="e.g. Flexible on move-in date by ±5 days; unfurnished preferred..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {!firebaseUser && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <Lock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>
                      Sign in with Google so the listing agency can respond to your
                      offer live in your Applicant Hub.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] shrink-0"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Sign In with Google</span>
                  </button>
                </div>
              )}

              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedActCompliance}
                  onChange={(e) => setConfirmedActCompliance(e.target.checked)}
                  className="rounded border-slate-300 text-[#163A6B] mt-0.5"
                />
                <span>
                  I confirm this offer is submitted at or below advertised asking rent on
                  an Assured Periodic Tenancy basis, subject to contract, referencing,
                  and Right to Rent checks.
                </span>
              </label>

              {errorMsg && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {errorMsg}
                </p>
              )}

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Zero fees · Protected under Tenant Fees Act 2019</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={tenantSyncing}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] disabled:opacity-60"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>
                      {tenantSyncing ? 'Submitting...' : 'Submit Tenancy Offer'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
