import React from 'react';
import { ArrowRight, Check, Handshake, Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentMonogram } from '../AgentMonogram';
import { CommissionSplitBar } from '../CommissionSplitBar';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrency,
  formatCurrencyPcm,
  formatTimestampUK,
} from '../../utils/format';

export const AgentDashboardView: React.FC = () => {
  const {
    activeAgentId,
    setActiveAgentId,
    agents,
    properties,
    introductions,
    viewings,
    activity,
    setAgentSection,
    respondToCommissionSplit,
  } = useNetwork();

  const currentAgent = agents[activeAgentId] ?? Object.values(agents)[0];
  const myListings = properties.filter((p) => p.listingAgentId === activeAgentId);
  const sharedByOthers = properties.filter(
    (p) =>
      p.listingAgentId !== activeAgentId &&
      p.sharingPermissionGranted &&
      (p.sharingScope === 'Open Network' ||
        (p.sharingScope === 'Selected Partners' &&
          p.selectedPartnerIds.includes(activeAgentId)))
  );

  const myCollaborations = introductions.filter(
    (i) =>
      i.listingAgentId === activeAgentId ||
      i.introducingAgentId === activeAgentId
  );

  const pendingApprovals = introductions.filter(
    (i) =>
      i.listingAgentId === activeAgentId && i.commissionStatus === 'Proposed'
  );

  const upcomingViewings = viewings.filter(
    (v) =>
      (v.listingAgentId === activeAgentId ||
        v.introducingAgentId === activeAgentId) &&
      (v.status === 'Requested' || v.status === 'Confirmed')
  );

  const showcaseIntro = introductions.find((i) => i.id === 'intro-1');
  const showcaseProperty = showcaseIntro
    ? properties.find((p) => p.id === showcaseIntro.propertyId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AgentMonogram agentId={activeAgentId} size="md" />
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#3B0764]">
              {currentAgent.agencyName}
            </h1>
            <p className="text-xs text-slate-600">
              {currentAgent.code} · {currentAgent.agentName} ·{' '}
              {currentAgent.region}
            </p>
          </div>
        </div>
      </div>

      {/* Colour-Coded 4-Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setAgentSection('my-listings')}
          className="text-left bg-white border border-purple-200 rounded-xl p-4 hover:border-pink-400 transition-colors shadow-xs"
        >
          <p className="text-xs text-slate-500">My Listings</p>
          <p className="font-mono text-2xl font-semibold text-purple-700 tabular-nums mt-1">
            {myListings.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {myListings.filter((l) => l.sharingPermissionGranted).length} shared
          </p>
        </button>

        <button
          type="button"
          onClick={() => setAgentSection('network-search')}
          className="text-left bg-white border border-purple-200 rounded-xl p-4 hover:border-pink-400 transition-colors shadow-xs"
        >
          <p className="text-xs text-slate-500">Network Available</p>
          <p className="font-mono text-2xl font-semibold text-pink-600 tabular-nums mt-1">
            {sharedByOthers.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Ready for intro</p>
        </button>

        <button
          type="button"
          onClick={() => setAgentSection('introductions')}
          className="text-left bg-white border border-purple-200 rounded-xl p-4 hover:border-pink-400 transition-colors shadow-xs"
        >
          <p className="text-xs text-slate-500">Collaborations</p>
          <p className="font-mono text-2xl font-semibold text-[#3B0764] tabular-nums mt-1">
            {myCollaborations.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {pendingApprovals.length} pending split
          </p>
        </button>

        <button
          type="button"
          onClick={() => setAgentSection('viewings')}
          className="text-left bg-white border border-purple-200 rounded-xl p-4 hover:border-pink-400 transition-colors shadow-xs"
        >
          <p className="text-xs text-slate-500">Upcoming Viewings</p>
          <p className="font-mono text-2xl font-semibold text-[#3B0764] tabular-nums mt-1">
            {upcomingViewings.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Open calendar</p>
        </button>
      </div>

      {/* Action Inbox (1-Click Approvals) */}
      {pendingApprovals.length > 0 && (
        <section className="bg-pink-50/70 border border-pink-300 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#500724]">
              Pending Commission Approvals ({pendingApprovals.length})
            </h2>
          </div>

          <div className="space-y-2.5">
            {pendingApprovals.map((intro) => {
              const prop = properties.find((p) => p.id === intro.propertyId);
              const partner = agents[intro.introducingAgentId];
              return (
                <div
                  key={intro.id}
                  className="bg-white border border-pink-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AgentMonogram agentId={intro.introducingAgentId} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {prop?.addressLine} · {intro.anonymisedTenantRef}
                      </p>
                      <p className="text-xs text-slate-600">
                        {partner.code} ({partner.agencyName}) ·{' '}
                        <span className="font-mono font-semibold text-pink-700">
                          {intro.splitListingPercent}/
                          {intro.splitIntroducingPercent} split ({intro.splitIntroducingPercent}% partner)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        respondToCommissionSplit(intro.id, 'Agreed', activeAgentId)
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Split</span>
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
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Visual Featured Collaboration (Agent A ↔ Agent B) */}
      {showcaseIntro && showcaseProperty && (
        <section className="bg-white border border-purple-200 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Handshake className="w-4 h-4 text-pink-600" />
              <h2 className="font-sans text-sm font-semibold text-[#3B0764]">
                Live Example: Agent A Lists · Agent B Introduces
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveAgentId('agent-a')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeAgentId === 'agent-a'
                    ? 'bg-purple-700 text-white'
                    : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                }`}
              >
                Agent A
              </button>
              <button
                type="button"
                onClick={() => setActiveAgentId('agent-b')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeAgentId === 'agent-b'
                    ? 'bg-pink-600 text-white'
                    : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                }`}
              >
                Agent B
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-purple-50/50 border border-purple-200 rounded-xl p-4">
            <div className="md:col-span-5 space-y-1">
              <p className="font-mono text-xs text-slate-500">
                {showcaseProperty.reference} · {showcaseIntro.anonymisedTenantRef}
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {showcaseProperty.addressLine}
              </p>
              <p className="font-mono text-sm font-semibold text-purple-700 tabular-nums">
                {formatCurrencyPcm(showcaseProperty.rentPcm)} ·{' '}
                {showcaseIntro.stage}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <AgentMonogram agentId="agent-a" />
                  <span className="font-medium text-slate-800">Agent A</span>
                  <span className="text-slate-400">↔</span>
                  <AgentMonogram agentId="agent-b" />
                  <span className="font-medium text-slate-800">Agent B</span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-pink-700">
                  {showcaseIntro.splitIntroducingPercent}% partner
                </span>
              </div>
              <CommissionSplitBar
                listingPercent={showcaseIntro.splitListingPercent}
                introducingPercent={showcaseIntro.splitIntroducingPercent}
                compact
              />
            </div>

            <div className="md:col-span-3 flex flex-col sm:items-end gap-2">
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                Est. Share:{' '}
                {formatCurrency(
                  calculateAnnualisedCommissionEstimate(
                    showcaseProperty.rentPcm,
                    showcaseIntro.splitIntroducingPercent
                  )
                )}{' '}
                ea
              </span>
              <button
                type="button"
                onClick={() => setAgentSection('progression')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-pink-700 hover:underline"
              >
                <span>Open Pipeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Compact Recent Activity */}
      <section className="bg-white border border-purple-200 rounded-xl p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-sm font-semibold text-[#3B0764]">
            Recent Network Events
          </h2>
          <button
            type="button"
            onClick={() => setAgentSection('activity')}
            className="text-xs font-semibold text-pink-700 hover:underline"
          >
            Full Log →
          </button>
        </div>

        <div className="divide-y divide-purple-100">
          {activity.slice(0, 4).map((ev) => (
            <div
              key={ev.id}
              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[11px] font-semibold text-purple-700 shrink-0 w-20">
                  {ev.category}
                </span>
                <span className="font-medium text-slate-900 truncate">
                  {ev.summary}
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                {formatTimestampUK(ev.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
