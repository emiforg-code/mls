import React, { useState } from 'react';
import { AlertCircle, Check, Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing } from '../../types';
import { AgentMonogram } from '../AgentMonogram';
import { CommissionSplitBar } from '../CommissionSplitBar';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrencyPcm,
} from '../../utils/format';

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
    'Verified working professionals · Assured periodic tenancy · Ready for referencing'
  );
  const [splitListing, setSplitListing] = useState<number>(
    property.proposedSplitListing
  );
  const [acknowledgedTerms, setAcknowledgedTerms] = useState(true);
  const [notes, setNotes] = useState(
    'Commission split proposed prior to joint viewing.'
  );
  const [error, setError] = useState<string | null>(null);

  const splitIntroducing = 100 - splitListing;
  const estTotalFee = calculateAnnualisedCommissionEstimate(
    property.rentPcm,
    100
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acknowledgedTerms) {
      setError('Confirm the non-exclusive collaboration terms to proceed.');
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
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Introduce Tenant · {property.reference}
            </h2>
            <p className="text-xs text-slate-500">
              {property.addressLine} · {formatCurrencyPcm(property.rentPcm)}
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

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <AgentMonogram agentId={property.listingAgentId} />
              <div>
                <p className="text-[11px] text-slate-500">Listing Agent</p>
                <p className="font-semibold text-slate-900">
                  {listingAgent.code} · {listingAgent.agencyName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AgentMonogram agentId={activeAgentId} />
              <div>
                <p className="text-[11px] text-slate-500">Introducing</p>
                <p className="font-semibold text-slate-900">
                  {introducingAgent.code} · {introducingAgent.agencyName}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Anonymised Tenant Profile (No PII)
            </label>
            <textarea
              rows={2}
              value={tenantProfileSummary}
              onChange={(e) => setTenantProfileSummary(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <CommissionSplitBar
              listingPercent={splitListing}
              introducingPercent={splitIntroducing}
              estimatedTotalFee={estTotalFee}
            />
            <input
              type="range"
              min={30}
              max={70}
              step={5}
              value={splitListing}
              onChange={(e) => setSplitListing(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Note
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledgedTerms}
              onChange={(e) => setAcknowledgedTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              <Lock className="w-3 h-3 inline mr-1 text-slate-400" />
              {listingAgent.agencyName} retains sole landlord contact; split
              requires confirmation before proceeding.
            </span>
          </label>

          <div className="pt-2 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Timestamp &amp; Introduce</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
