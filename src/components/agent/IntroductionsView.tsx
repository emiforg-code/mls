import React, { useState } from 'react';
import { Calendar, Check, Clock, Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { TenantIntroduction } from '../../types';
import { AgentMonogram } from '../AgentMonogram';
import { CommissionSplitBar } from '../CommissionSplitBar';
import { formatCurrencyPcm, formatTimestampUK } from '../../utils/format';

export const IntroductionsView: React.FC = () => {
  const {
    activeAgentId,
    setActiveAgentId,
    agents,
    properties,
    introductions,
    respondToCommissionSplit,
    createViewing,
    setAgentSection,
  } = useNetwork();

  const [scopeTab, setScopeTab] = useState<'mine' | 'all'>('mine');
  const [bookingIntro, setBookingIntro] = useState<TenantIntroduction | null>(
    null
  );
  const [viewDate, setViewDate] = useState('2026-12-09');
  const [viewTime, setViewTime] = useState('14:30');
  const [viewNote, setViewNote] = useState(
    'Partner-accompanied viewing scheduled.'
  );

  const visibleIntros = introductions.filter((intro) => {
    if (scopeTab === 'all') return true;
    return (
      intro.listingAgentId === activeAgentId ||
      intro.introducingAgentId === activeAgentId
    );
  });

  const handleBookJointViewing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingIntro) return;
    createViewing({
      propertyId: bookingIntro.propertyId,
      introductionId: bookingIntro.id,
      introducingAgentId: bookingIntro.introducingAgentId,
      visitorType: 'Partner Agent Introduction',
      visitorRef: `${bookingIntro.anonymisedTenantRef} (${agents[bookingIntro.introducingAgentId].code})`,
      date: viewDate,
      timeSlot: viewTime,
      notes: viewNote,
    });
    setBookingIntro(null);
    setAgentSection('viewings');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Introductions &amp; Commission Splits
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Timestamped records · Confirm fee split before progressing viewings
            or offers
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setScopeTab('mine')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              scopeTab === 'mine'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Collaborations
          </button>
          <button
            type="button"
            onClick={() => setScopeTab('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              scopeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Network
          </button>
        </div>
      </div>

      {visibleIntros.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            No introductions yet for {agents[activeAgentId].agencyName}.
          </p>
            <button
            type="button"
            onClick={() => setAgentSection('network-search')}
            className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg"
          >
            Browse Shared Network
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleIntros.map((intro) => {
            const prop = properties.find((p) => p.id === intro.propertyId);
            const listingAgent = agents[intro.listingAgentId];
            const introducingAgent = agents[intro.introducingAgentId];
            const isListingOwner = activeAgentId === intro.listingAgentId;
            const commissionAgreed = intro.commissionStatus === 'Agreed';

            return (
              <div
                key={intro.id}
                className="bg-white border border-purple-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">
                      {intro.anonymisedTenantRef} · {prop?.reference}
                    </span>
                    <span
                      className={`font-semibold ${
                        commissionAgreed
                          ? 'text-emerald-700'
                          : intro.commissionStatus === 'Declined'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {intro.commissionStatus} · {intro.stage}
                    </span>
                  </div>

                  {/* Property + Price */}
                  <div>
                    <h2 className="font-sans text-base font-semibold text-slate-900">
                      {prop?.addressLine}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                        {prop ? formatCurrencyPcm(prop.rentPcm) : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {formatTimestampUK(intro.introducedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Dual Agency Visual Pairing */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <AgentMonogram agentId={intro.listingAgentId} />
                      <div>
                        <p className="text-[11px] text-slate-500">
                          Listing (Landlord)
                        </p>
                        <p className="font-semibold text-slate-900">
                          {listingAgent.code} · {listingAgent.agencyName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <AgentMonogram agentId={intro.introducingAgentId} />
                      <div>
                        <p className="text-[11px] text-slate-500">
                          Introducing (Tenant)
                        </p>
                        <p className="font-semibold text-slate-900">
                          {introducingAgent.code} · {introducingAgent.agencyName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Visual Split Bar */}
                  <CommissionSplitBar
                    listingPercent={intro.splitListingPercent}
                    introducingPercent={intro.splitIntroducingPercent}
                    compact
                  />

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {intro.tenantProfileSummary}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span
                    title="Landlord & tenant personal contact details hidden"
                    className="inline-flex items-center gap-1 text-[11px] text-slate-500"
                  >
                    <Lock className="w-3 h-3" />
                    <span>PII Protected</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {intro.commissionStatus === 'Proposed' && isListingOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            respondToCommissionSplit(
                              intro.id,
                              'Agreed',
                              activeAgentId
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Confirm Split</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondToCommissionSplit(
                              intro.id,
                              'Declined',
                              activeAgentId
                            )
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {intro.commissionStatus === 'Proposed' && !isListingOwner && (
                      <button
                        type="button"
                        onClick={() => setActiveAgentId(intro.listingAgentId)}
                        className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200"
                      >
                        Switch to {listingAgent.code} to Confirm
                      </button>
                    )}

                    {commissionAgreed && (
                      <>
                        <button
                          type="button"
                          onClick={() => setBookingIntro(intro)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Book Viewing</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAgentSection('progression')}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95"
                        >
                          Pipeline →
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {bookingIntro && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Book Joint Viewing
              </h2>
              <button
                type="button"
                onClick={() => setBookingIntro(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBookJointViewing} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={viewDate}
                    onChange={(e) => setViewDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time
                  </label>
                  <select
                    value={viewTime}
                    onChange={(e) => setViewTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="09:30">09:30</option>
                    <option value="11:00">11:00</option>
                    <option value="14:30">14:30</option>
                    <option value="16:30">16:30</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Viewing Notes
                </label>
                <input
                  type="text"
                  value={viewNote}
                  onChange={(e) => setViewNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookingIntro(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95"
                >
                  Confirm Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
