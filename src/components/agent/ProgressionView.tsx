import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { ProgressionStage } from '../../types';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrency,
  formatCurrencyPcm,
} from '../../utils/format';

const STAGES: ProgressionStage[] = [
  'Introduction Logged',
  'Viewing Completed',
  'Offer Submitted',
  'Referencing & Right to Rent',
  'Tenancy Agreed',
];

export const ProgressionView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    introductions,
    advanceProgressionStage,
    setAgentSection,
  } = useNetwork();

  const [offerInputs, setOfferInputs] = useState<Record<string, number>>({});

  const relevant = introductions.filter(
    (i) =>
      i.listingAgentId === activeAgentId ||
      i.introducingAgentId === activeAgentId
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Offers &amp; Tenancy Progression
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Track collaborative lets from introduction to signed AST.
          Commission splits remain locked to the agreed terms.
        </p>
      </div>

      {/* Stage Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STAGES.map((stage, idx) => {
          const count = relevant.filter((i) => i.stage === stage).length;
          return (
            <div
              key={stage}
              className="bg-white border border-slate-200 rounded-xl p-4"
            >
              <p className="font-mono text-[11px] text-slate-400">
                0{idx + 1}.
              </p>
              <p className="text-xs font-semibold text-slate-800 mt-1 leading-snug">
                {stage}
              </p>
              <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums mt-2">
                {count}
              </p>
            </div>
          );
        })}
      </div>

      {relevant.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            No active tenancy progressions for {agents[activeAgentId].agencyName}.
          </p>
          <button
            type="button"
            onClick={() => setAgentSection('network-search')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg"
          >
            Find Shared Properties
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {relevant.map((intro) => {
            const prop = properties.find((p) => p.id === intro.propertyId);
            const listingAgent = agents[intro.listingAgentId];
            const introducingAgent = agents[intro.introducingAgentId];
            const currentStageIdx = STAGES.indexOf(intro.stage);
            const nextStage =
              currentStageIdx >= 0 && currentStageIdx < STAGES.length - 1
                ? STAGES[currentStageIdx + 1]
                : null;
            const commissionAgreed = intro.commissionStatus === 'Agreed';
            const rentValue =
              offerInputs[intro.id] ?? intro.offerRentPcm ?? prop?.rentPcm ?? 0;

            return (
              <div
                key={intro.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {intro.anonymisedTenantRef}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{prop?.reference}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Listing: {listingAgent.code} · Introducing:{' '}
                        {introducingAgent.code}
                      </span>
                    </div>
                    <h2 className="font-sans text-base font-semibold text-slate-900">
                      {prop?.addressLine}, {prop?.city}
                    </h2>
                    <p className="text-xs text-slate-600">
                      Guide: {prop ? formatCurrencyPcm(prop.rentPcm) : ''}
                      {intro.offerRentPcm
                        ? ` · Submitted Offer: ${formatCurrencyPcm(intro.offerRentPcm)}`
                        : ''}
                    </p>
                  </div>

                  <div className="lg:text-right space-y-1 shrink-0">
                    <p className="text-xs text-slate-500">
                      Agreed Fee Split ({intro.splitListingPercent}/
                      {intro.splitIntroducingPercent})
                    </p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      Listing:{' '}
                      {formatCurrency(
                        calculateAnnualisedCommissionEstimate(
                          rentValue,
                          intro.splitListingPercent
                        )
                      )}{' '}
                      · Intro:{' '}
                      {formatCurrency(
                        calculateAnnualisedCommissionEstimate(
                          rentValue,
                          intro.splitIntroducingPercent
                        )
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Illustrative 10% annualised fee benchmark
                    </p>
                  </div>
                </div>

                {/* Progress Bar Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {STAGES.map((stage, idx) => {
                    const completed = idx <= currentStageIdx;
                    return (
                      <div
                        key={stage}
                        className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                          completed
                            ? 'bg-[#1B365D]/5 border-[#1B365D]/30 text-slate-900 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            completed ? 'text-[#15803D]' : 'text-slate-300'
                          }`}
                        />
                        <span className="truncate">{stage}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Progression Controls */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {!commissionAgreed ? (
                    <div className="flex items-center gap-2 text-xs text-amber-800">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Progression locked until listing agent confirms the{' '}
                        {intro.splitListingPercent}/
                        {intro.splitIntroducingPercent} commission split.
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <label htmlFor={`offer-${intro.id}`}>
                        Offer Rent (£ pcm):
                      </label>
                      <input
                        id={`offer-${intro.id}`}
                        type="number"
                        step={50}
                        value={rentValue}
                        onChange={(e) =>
                          setOfferInputs((prev) => ({
                            ...prev,
                            [intro.id]: Number(e.target.value),
                          }))
                        }
                        className="w-28 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                    </div>
                  )}

                  {commissionAgreed && nextStage ? (
                    <button
                      type="button"
                      onClick={() =>
                        advanceProgressionStage(intro.id, nextStage, rentValue)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
                    >
                      <span>Advance to {nextStage}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : commissionAgreed && !nextStage ? (
                    <span className="text-xs font-semibold text-[#15803D]">
                      Tenancy Agreed &amp; Completed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAgentSection('introductions')}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                      Review Commission Terms
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
