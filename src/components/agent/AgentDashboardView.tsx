import React from 'react';
import { ArrowRight, Check, Handshake, Lock } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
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

  const currentAgent = agents[activeAgentId];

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

  const pendingApprovalsForMe = introductions.filter(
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {currentAgent.code} · {currentAgent.membershipNo}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            {currentAgent.agencyName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as {currentAgent.agentName} ({currentAgent.roleTitle}) ·{' '}
            {currentAgent.region}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAgentSection('network-search')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors"
          >
            Search Shared Network
          </button>
          <button
            type="button"
            onClick={() => setAgentSection('my-listings')}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Manage My Listings
          </button>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">My Agency Listings</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {myListings.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {myListings.filter((l) => l.sharingPermissionGranted).length} shared
            on network
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Partner Properties Available</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {sharedByOthers.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Open for tenant introductions
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Active Introductions</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {myCollaborations.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {
              myCollaborations.filter((c) => c.commissionStatus === 'Agreed')
                .length
            }{' '}
            commission splits agreed
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Upcoming Viewings</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {upcomingViewings.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Direct &amp; partner-accompanied
          </p>
        </div>
      </div>

      {/* Pending Commission Confirmations */}
      {pendingApprovalsForMe.length > 0 && (
        <section className="bg-white border border-amber-300 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-sans text-sm font-semibold text-slate-900">
                Action Required: Commission Split Agreements Pending Your
                Confirmation
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Non-exclusive rules require listing agent confirmation before
                partner viewings or offers proceed.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-amber-800">
              {pendingApprovalsForMe.length} Pending
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingApprovalsForMe.map((intro) => {
              const prop = properties.find((p) => p.id === intro.propertyId);
              const partner = agents[intro.introducingAgentId];
              return (
                <div
                  key={intro.id}
                  className="py-4 first:pt-2 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {intro.anonymisedTenantRef}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Introduced by {partner.code} ({partner.agencyName})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {formatTimestampUK(intro.introducedAt)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {prop?.addressLine} ({prop ? formatCurrencyPcm(prop.rentPcm) : ''})
                    </p>
                    <p className="text-xs text-slate-600">
                      Proposed Split:{' '}
                      <strong className="font-mono text-slate-900">
                        {intro.splitListingPercent}% Listing /{' '}
                        {intro.splitIntroducingPercent}% Introducing
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        respondToCommissionSplit(intro.id, 'Agreed', activeAgentId)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-emerald-800"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm Commission Split</span>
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
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Demonstration Example: Agent A lists + Agent B introduces */}
      {showcaseIntro && showcaseProperty && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1B365D]">
                <Handshake className="w-4 h-4" />
                <span>Featured Non-Exclusive Collaboration Example</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Agent A Lists Property · Agent B Introduces Tenant
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveAgentId('agent-a')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border ${
                  activeAgentId === 'agent-a'
                    ? 'bg-[#1B365D] text-white border-[#1B365D]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                View as Agent A
              </button>
              <button
                type="button"
                onClick={() => setActiveAgentId('agent-b')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border ${
                  activeAgentId === 'agent-b'
                    ? 'bg-[#1B365D] text-white border-[#1B365D]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                View as Agent B
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500">1. Listing Ownership</p>
              <p className="font-semibold text-slate-900">
                {showcaseProperty.addressLine}
              </p>
              <p className="text-xs text-slate-600">
                Listed by{' '}
                <strong className="text-slate-900">
                  Agent A ({agents['agent-a'].agencyName})
                </strong>{' '}
                · {formatCurrencyPcm(showcaseProperty.rentPcm)}
              </p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                <Lock className="w-3 h-3" />
                <span>Landlord mandate remains exclusively with Agent A</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-500">
                2. Timestamped Introduction
              </p>
              <p className="font-mono font-semibold text-slate-900">
                {showcaseIntro.anonymisedTenantRef}
              </p>
              <p className="text-xs text-slate-600">
                Introduced by{' '}
                <strong className="text-slate-900">
                  Agent B ({agents['agent-b'].agencyName})
                </strong>
              </p>
              <p className="text-[11px] font-mono text-slate-500 pt-1">
                Logged: {formatTimestampUK(showcaseIntro.introducedAt)}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-500">
                3. Agreed Split &amp; Progression
              </p>
              <p className="font-mono font-semibold text-[#15803D] tabular-nums">
                {showcaseIntro.splitListingPercent}% /{' '}
                {showcaseIntro.splitIntroducingPercent}% ·{' '}
                {showcaseIntro.commissionStatus}
              </p>
              <p className="text-xs text-slate-600">
                Stage:{' '}
                <strong className="text-slate-900">{showcaseIntro.stage}</strong>
              </p>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums pt-1">
                Est. partner fee share:{' '}
                {formatCurrency(
                  calculateAnnualisedCommissionEstimate(
                    showcaseProperty.rentPcm,
                    showcaseIntro.splitIntroducingPercent
                  )
                )}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {showcaseIntro.notes}
            </p>
            <button
              type="button"
              onClick={() => setAgentSection('progression')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open Progression Pipeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Recent Collaboration Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-base font-semibold text-slate-900">
            Recent Network Activity
          </h2>
          <button
            type="button"
            onClick={() => setAgentSection('activity')}
            className="text-xs font-semibold text-[#1B365D] hover:underline"
          >
            View Full History →
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {activity.slice(0, 4).map((ev) => (
            <div
              key={ev.id}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {ev.summary}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{ev.detail}</p>
              </div>
              <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                {formatTimestampUK(ev.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
