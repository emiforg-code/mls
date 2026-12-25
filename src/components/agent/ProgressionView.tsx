import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FileCheck2, Lock } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { ProgressionStage } from '../../types';
import { AgentMonogram } from '../AgentMonogram';
import { CommissionSplitBar } from '../CommissionSplitBar';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrency,
  formatCurrencyPcm,
  formatDateShortUK,
} from '../../utils/format';
import { MAX_ADVERTISED_RENT_PCM } from '../../utils/tenancyLaws';

const STAGES: { stage: ProgressionStage; short: string; accent: string }[] = [
  { stage: 'Introduction Logged', short: '01. Logged', accent: 'bg-slate-600' },
  { stage: 'Viewing Completed', short: '02. Viewed', accent: 'bg-purple-600' },
  { stage: 'Offer Submitted', short: '03. Offer', accent: 'bg-amber-600' },
  {
    stage: 'Referencing & Right to Rent',
    short: '04. Referencing',
    accent: 'bg-pink-600',
  },
  { stage: 'Tenancy Agreed', short: '05. Agreed', accent: 'bg-emerald-600' },
];

export const ProgressionView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    introductions,
    agencyReceivedApplications,
    advanceProgressionStage,
    updateTenantApplication,
    setAgentSection,
  } = useNetwork();

  const [offerInputs, setOfferInputs] = useState<Record<string, number>>({});
  const [agencyNoteDrafts, setAgencyNoteDrafts] = useState<Record<string, string>>(
    {}
  );

  const relevant = introductions.filter(
    (i) =>
      i.listingAgentId === activeAgentId ||
      i.introducingAgentId === activeAgentId
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Deal Pipeline
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            5-stage tenancy progression · Agreed commission split locked
            throughout
          </p>
        </div>
      </div>

      {/* 5-Column Visual Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 items-start">
        {STAGES.map((col, colIdx) => {
          const items = relevant.filter((i) => i.stage === col.stage);
          const nextStage =
            colIdx < STAGES.length - 1 ? STAGES[colIdx + 1].stage : null;

          return (
            <div
              key={col.stage}
              className="bg-slate-100/80 border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[120px] xl:min-h-[280px]"
            >
              <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-sm shrink-0 ${col.accent}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {col.short}
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {items.length}
                </span>
              </div>

              <div className="p-2.5 space-y-2.5 flex-1">
                {items.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-8">
                    No deals in stage
                  </p>
                ) : (
                  items.map((intro) => {
                    const prop = properties.find(
                      (p) => p.id === intro.propertyId
                    );
                    const commissionAgreed =
                      intro.commissionStatus === 'Agreed';
                    const rentVal =
                      offerInputs[intro.id] ??
                      intro.offerRentPcm ??
                      prop?.rentPcm ??
                      0;
                    const estTotalFee = calculateAnnualisedCommissionEstimate(
                      rentVal,
                      100
                    );

                    return (
                      <div
                        key={intro.id}
                        className="bg-white border border-slate-200 rounded-lg p-3 space-y-2.5 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px]">
                          <span className="font-mono font-semibold text-slate-800">
                            {intro.anonymisedTenantRef}
                          </span>
                          <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                            {formatCurrencyPcm(rentVal)}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {prop?.addressLine}
                        </p>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <AgentMonogram agentId={intro.listingAgentId} />
                            <span>→</span>
                            <AgentMonogram agentId={intro.introducingAgentId} />
                          </div>
                          <span className="font-mono font-medium text-slate-700 tabular-nums">
                            {formatCurrency(estTotalFee)} fee
                          </span>
                        </div>

                        <CommissionSplitBar
                          listingPercent={intro.splitListingPercent}
                          introducingPercent={intro.splitIntroducingPercent}
                          compact
                        />

                        {!commissionAgreed ? (
                          <button
                            type="button"
                            onClick={() => setAgentSection('introductions')}
                            className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-md hover:bg-amber-200"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Confirm Split First</span>
                          </button>
                        ) : nextStage ? (
                          <div className="space-y-1.5 pt-1">
                            <input
                              type="number"
                              step={50}
                              max={Math.min(
                                prop?.rentPcm ?? MAX_ADVERTISED_RENT_PCM,
                                MAX_ADVERTISED_RENT_PCM
                              )}
                              aria-label="Offer rent PCM"
                              value={rentVal}
                              onChange={(e) => {
                                const cap = Math.min(
                                  prop?.rentPcm ?? MAX_ADVERTISED_RENT_PCM,
                                  MAX_ADVERTISED_RENT_PCM
                                );
                                setOfferInputs((prev) => ({
                                  ...prev,
                                  [intro.id]: Math.min(
                                    Number(e.target.value),
                                    cap
                                  ),
                                }));
                              }}
                              className="w-full px-2 py-1 text-xs font-mono border border-slate-200 rounded bg-slate-50"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                advanceProgressionStage(
                                  intro.id,
                                  nextStage,
                                  rentVal
                                )
                              }
                              className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-md hover:opacity-95"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Tenancy Agreed</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {agencyReceivedApplications.length > 0 && (
        <div className="bg-white border border-purple-200 rounded-xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-purple-700" />
              <span>
                Incoming Direct Applicant Offers ({agencyReceivedApplications.length})
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Renters’ Rights Act compliant tenancy offers received directly from registered Tenant Applicants.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {agencyReceivedApplications.map((app) => {
              const isTerminal =
                app.status === 'Accepted for Referencing' ||
                app.status === 'Declined' ||
                app.status === 'Withdrawn';
              const noteVal = agencyNoteDrafts[app.id] ?? app.agencyNote;

              return (
                <div key={app.id} className="py-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {app.propertyAddress} ({app.propertyPostcode}) ·{' '}
                        <span className="font-mono text-purple-800">
                          {formatCurrencyPcm(app.offerRentPcm)}
                        </span>{' '}
                        <span className="text-xs font-normal text-slate-500">
                          (Asking {formatCurrencyPcm(app.askingRentPcm)})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">
                        Move-in: {formatDateShortUK(app.proposedMoveInDate)} ·{' '}
                        {app.occupantsCount}{' '}
                        {app.occupantsCount === 1 ? 'occupant' : 'occupants'} ·{' '}
                        {app.employmentSummary}
                        {app.annualHouseholdIncome > 0
                          ? ` · Income £${app.annualHouseholdIncome.toLocaleString(
                              'en-GB'
                            )}/yr`
                          : ''}
                        {app.hasPets ? ' · Pet consent requested' : ''}
                      </p>
                      <p className="text-xs text-slate-500">{app.householdSummary}</p>
                      {app.applicantNote && (
                        <p className="text-xs text-slate-700 italic">
                          “{app.applicantNote}”
                        </p>
                      )}
                    </div>

                    <span className="text-xs font-semibold text-purple-800 shrink-0">
                      {app.status}
                    </span>
                  </div>

                  {!isTerminal && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setAgencyNoteDrafts((prev) => ({
                            ...prev,
                            [app.id]: e.target.value,
                          }))
                        }
                        maxLength={240}
                        placeholder="Optional response note (e.g. Referencing link ready)..."
                        className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {app.status === 'Submitted' && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateTenantApplication(app.id, {
                                status: 'Under Review',
                                agencyNote: noteVal,
                              })
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-purple-800 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100"
                          >
                            Mark Under Review
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void updateTenantApplication(app.id, {
                              status: 'Accepted for Referencing',
                              agencyNote: noteVal,
                            })
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                        >
                          Accept for Referencing
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateTenantApplication(app.id, {
                              status: 'Declined',
                              agencyNote: noteVal,
                            })
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {relevant.length === 0 && (
        <div className="text-center text-xs text-slate-500">
          Active agency: {agents[activeAgentId].agencyName}
        </div>
      )}
    </div>
  );
};
