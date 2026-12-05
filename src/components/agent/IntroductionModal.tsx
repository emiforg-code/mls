import React, { useState } from 'react';
import { AlertCircle, Check, Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing } from '../../types';
import { formatCurrencyPcm } from '../../utils/format';

interface IntroductionModalProps {
  property: PropertyListing;
  onClose: () => void;
  onSuccess: () => void;
}

export const IntroductionModal: React.FC<IntroductionModalProps> = ({
  property,
  onClose,
  onSuccess,
}) => {
  const { activeAgentId, agents, registerIntroduction } = useNetwork();
  const listingAgent = agents[property.listingAgentId];
  const introducingAgent = agents[activeAgentId];

  const [tenantProfileSummary, setTenantProfileSummary] = useState(
    'Relocating working professionals · Verified household income · 12-month AST · Ready for referencing'
  );
  const [splitListing, setSplitListing] = useState<number>(
    property.proposedSplitListing
  );
  const [acknowledgedTerms, setAcknowledgedTerms] = useState(true);
  const [notes, setNotes] = useState(
    'Requesting commission split confirmation prior to arranging joint viewing.'
  );
  const [error, setError] = useState<string | null>(null);

  const splitIntroducing = 100 - splitListing;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acknowledgedTerms) {
      setError(
        'You must confirm the non-exclusive collaboration and commission agreement requirement.'
      );
      return;
    }
    const res = registerIntroduction({
      propertyId: property.id,
      introducingAgentId: activeAgentId,
      tenantProfileSummary,
      splitListingPercent: splitListing,
      splitIntroducingPercent: splitIntroducing,
      notes,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to register introduction.');
      return;
    }
    onSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2
              id="intro-modal-title"
              className="font-sans text-base font-semibold text-slate-900"
            >
              Register Timestamped Tenant Introduction
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {property.reference} · {property.addressLine}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Dual Agent Attribution */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-500">Original Listing Agent</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {listingAgent.code} · {listingAgent.agencyName}
              </p>
              <p className="text-slate-500 mt-0.5">Holds Landlord Mandate</p>
            </div>
            <div>
              <p className="text-slate-500">Introducing Agent</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {introducingAgent.code} · {introducingAgent.agencyName}
              </p>
              <p className="text-slate-500 mt-0.5">
                {formatCurrencyPcm(property.rentPcm)}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="tenant-summary"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Anonymised Tenant Profile Summary (No Personal Contact Details)
            </label>
            <textarea
              id="tenant-summary"
              rows={2}
              value={tenantProfileSummary}
              onChange={(e) => setTenantProfileSummary(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
            <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>
                System automatically assigns an anonymised reference ID and
                timestamp. Do not enter tenant phone/email.
              </span>
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Proposed Commission Split
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {splitListing}% Listing / {splitIntroducing}% Introducing
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={70}
              step={5}
              value={splitListing}
              onChange={(e) => setSplitListing(Number(e.target.value))}
              className="w-full accent-[#1B365D]"
            />
            <p className="text-[11px] text-slate-500">
              Default proposed by {listingAgent.code}:{' '}
              {property.proposedSplitListing}/{property.proposedSplitIntroducing}.
              Listing agent confirmation is required before viewings or offers
              proceed.
            </p>
          </div>

          <div>
            <label
              htmlFor="intro-notes"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Collaboration Notes
            </label>
            <input
              id="intro-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acknowledgedTerms}
              onChange={(e) => setAcknowledgedTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I acknowledge that {listingAgent.agencyName} remains the sole
              listing agent and landlord contact, and that commission split
              confirmation is required prior to proceeding.
            </span>
          </label>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Timestamp &amp; Log Introduction</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
