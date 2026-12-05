import React, { useState } from 'react';
import { Calendar, Check, Clock, Handshake, Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { TenantIntroduction } from '../../types';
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
  const [viewTime, setViewTime] = useState('15:00');
  const [viewNote, setViewNote] = useState(
    'Joint viewing: listing agent hosting with introducing partner accompanying.'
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
      visitorRef: `${bookingIntro.anonymisedTenantRef} (Introduced by ${agents[bookingIntro.introducingAgentId].code})`,
      date: viewDate,
      timeSlot: viewTime,
      notes: viewNote,
    });
    setBookingIntro(null);
    setAgentSection('viewings');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Tenant Introductions &amp; Commission Splits
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Timestamped non-exclusive tenant introductions. Commission terms
            must be confirmed before viewings or offers proceed.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setScopeTab('mine')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              scopeTab === 'mine'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Agency Collaborations
          </button>
          <button
            type="button"
            onClick={() => setScopeTab('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              scopeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Network Records
          </button>
        </div>
      </div>

      {visibleIntros.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            No tenant introductions recorded for {agents[activeAgentId].agencyName} yet.
          </p>
          <button
            type="button"
            onClick={() => setAgentSection('network-search')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg"
          >
            Browse Partner Properties to Introduce a Tenant
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleIntros.map((intro) => {
            const prop = properties.find((p) => p.id === intro.propertyId);
            const listingAgent = agents[intro.listingAgentId];
            const introducingAgent = agents[intro.introducingAgentId];
            const isListingOwner = activeAgentId === intro.listingAgentId;
            const commissionAgreed = intro.commissionStatus === 'Agreed';

            return (
              <div
                key={intro.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {intro.anonymisedTenantRef}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {formatTimestampUK(intro.introducedAt)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{prop?.reference}</span>
                    </div>

                    <h2 className="font-sans text-base font-semibold text-slate-900">
                      {prop?.addressLine}, {prop?.city}{' '}
                      <span className="font-mono text-sm font-medium text-slate-600">
                        ({prop ? formatCurrencyPcm(prop.rentPcm) : ''})
                      </span>
                    </h2>

                    <p className="text-xs text-slate-600 max-w-2xl">
                      <span className="font-semibold text-slate-800">
                        Anonymised Applicant:
                      </span>{' '}
                      {intro.tenantProfileSummary}
                    </p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        commissionAgreed
                          ? 'text-[#15803D]'
                          : intro.commissionStatus === 'Declined'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      Commission Split: {intro.commissionStatus}
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {intro.splitListingPercent}% Listing /{' '}
                      {intro.splitIntroducingPercent}% Introducing
                    </span>
                    <span className="text-xs text-slate-500">
                      Stage: {intro.stage}
                    </span>
                  </div>
                </div>

                {/* Role Identification Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
                  <div>
                    <p className="text-slate-500">Original Listing Agent</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {listingAgent.code} · {listingAgent.agencyName} (
                      {listingAgent.agentName})
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Sole landlord relationship retained</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Introducing Agent</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {introducingAgent.code} · {introducingAgent.agencyName} (
                      {introducingAgent.agentName})
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Handshake className="w-3 h-3" />
                      <span>Tenant introduction protected by timestamp</span>
                    </p>
                  </div>
                </div>

                {/* Action Bar enforcing Commission Gate */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600">{intro.notes}</p>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-emerald-800"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Confirm {intro.splitListingPercent}/{intro.splitIntroducingPercent} Split</span>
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
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {intro.commissionStatus === 'Proposed' && !isListingOwner && (
                      <button
                        type="button"
                        onClick={() => setActiveAgentId(intro.listingAgentId)}
                        className="px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
                      >
                        Switch to {listingAgent.code} to Confirm Split
                      </button>
                    )}

                    {commissionAgreed && (
                      <>
                        <button
                          type="button"
                          onClick={() => setBookingIntro(intro)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Book Joint Viewing</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAgentSection('progression')}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
                        >
                          Progress Offer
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

      {/* Joint Viewing Modal */}
      {bookingIntro && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Schedule Joint Partner Viewing
              </h2>
              <button
                type="button"
                onClick={() => setBookingIntro(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBookJointViewing} className="p-6 space-y-4">
              <p className="text-xs text-slate-600">
                Commission split{' '}
                <strong className="font-mono text-slate-900">
                  {bookingIntro.splitListingPercent}/
                  {bookingIntro.splitIntroducingPercent}
                </strong>{' '}
                is confirmed. Booking for{' '}
                <strong className="font-mono text-slate-900">
                  {bookingIntro.anonymisedTenantRef}
                </strong>
                .
              </p>
              <div className="grid grid-cols-2 gap-3">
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
                    <option value="10:00">10:00</option>
                    <option value="12:30">12:30</option>
                    <option value="15:00">15:00</option>
                    <option value="17:00">17:00</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Viewing Arrangement Notes
                </label>
                <input
                  type="text"
                  value={viewNote}
                  onChange={(e) => setViewNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookingIntro(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg"
                >
                  Confirm Viewing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
