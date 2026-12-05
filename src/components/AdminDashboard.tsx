import React, { useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AdminAgentStatus, AdminListingStatus, AgentId } from '../types';
import { formatCurrencyPcm, formatTimestampUK } from '../utils/format';

export const AdminDashboard: React.FC = () => {
  const {
    agents,
    properties,
    introductions,
    adminUpdateAgentStatus,
    adminUpdateListingStatus,
    resetDemoData,
    setAppArea,
    setActiveAgentId,
    setAgentSection,
  } = useNetwork();

  const [tab, setTab] = useState<'agents' | 'listings' | 'collaborations'>(
    'agents'
  );

  const agentList = Object.values(agents);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B365D]">
            <ShieldCheck className="w-4 h-4" />
            <span>Demonstration Network Governance</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            Admin Review Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Review participating independent letting agencies, verify property
            sharing permissions, and audit non-exclusive tenant introductions.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo State</span>
        </button>
      </div>

      {/* 4-column Admin Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Participating Agencies</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {agentList.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {agentList.filter((a) => a.status === 'Approved').length} approved
            members
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Network Listings</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {properties.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {properties.filter((p) => p.adminStatus === 'Verified').length}{' '}
            verified ·{' '}
            {properties.filter((p) => p.sharingPermissionGranted).length} shared
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Logged Introductions</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {introductions.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {
              introductions.filter((i) => i.commissionStatus === 'Agreed')
                .length
            }{' '}
            commission splits agreed
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Privacy Compliance</p>
          <p className="font-mono text-2xl font-semibold text-[#15803D] tabular-nums mt-2">
            100%
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Zero landlord/tenant PII exposed
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('agents')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'agents'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Agencies ({agentList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('listings')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'listings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Property Listings ({properties.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('collaborations')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'collaborations'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Introductions Audit ({introductions.length})
        </button>
      </div>

      {/* Tab 1: Agencies Review */}
      {tab === 'agents' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Agent / Membership</th>
                  <th className="py-3 px-4">Agency &amp; Lead</th>
                  <th className="py-3 px-4">Coverage</th>
                  <th className="py-3 px-4">Listings</th>
                  <th className="py-3 px-4">Charter</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {agentList.map((ag) => {
                  const count = properties.filter(
                    (p) => p.listingAgentId === ag.id
                  ).length;
                  return (
                    <tr key={ag.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="text-xs font-semibold text-slate-900">
                          {ag.code}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {ag.membershipNo}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-xs font-semibold text-slate-900">
                          {ag.agencyName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {ag.agentName} · {ag.accreditation}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <p>{ag.region}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {ag.postcodeCoverage}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-900 tabular-nums">
                        {count}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#15803D] font-medium">
                        {ag.landlordCharterAccepted ? 'Accepted' : 'Pending'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            ag.status === 'Approved'
                              ? 'text-[#15803D]'
                              : ag.status === 'Under Review'
                              ? 'text-amber-700'
                              : 'text-red-700'
                          }`}
                        >
                          {ag.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <select
                          aria-label={`Set status for ${ag.agencyName}`}
                          value={ag.status}
                          onChange={(e) =>
                            adminUpdateAgentStatus(
                              ag.id as AgentId,
                              e.target.value as AdminAgentStatus
                            )
                          }
                          className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="Approved">Approved</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAgentId(ag.id);
                            setAppArea('agent');
                            setAgentSection('dashboard');
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#1B365D] bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          Impersonate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Property Listings Review */}
      {tab === 'listings' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Property &amp; Rent</th>
                  <th className="py-3 px-4">Original Listing Agent</th>
                  <th className="py-3 px-4">Sharing Scope</th>
                  <th className="py-3 px-4">Public Site</th>
                  <th className="py-3 px-4">Review Status</th>
                  <th className="py-3 px-4 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {properties.map((prop) => {
                  const owner = agents[prop.listingAgentId];
                  return (
                    <tr key={prop.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {prop.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-xs font-semibold text-slate-900">
                          {prop.addressLine}, {prop.city}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {prop.propertyType} · {formatCurrencyPcm(prop.rentPcm)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">
                          {owner.code}
                        </span>{' '}
                        · {owner.agencyName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {prop.sharingScope} (
                        {prop.sharingPermissionGranted ? 'Permitted' : 'Locked'})
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {prop.publicListed && prop.adminStatus !== 'Flagged'
                          ? 'Visible'
                          : 'Hidden'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            prop.adminStatus === 'Verified'
                              ? 'text-[#15803D]'
                              : prop.adminStatus === 'Pending Review'
                              ? 'text-amber-700'
                              : 'text-red-700'
                          }`}
                        >
                          {prop.adminStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <select
                          aria-label={`Review status for ${prop.reference}`}
                          value={prop.adminStatus}
                          onChange={(e) =>
                            adminUpdateListingStatus(
                              prop.id,
                              e.target.value as AdminListingStatus
                            )
                          }
                          className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="Verified">Verified</option>
                          <option value="Pending Review">Pending Review</option>
                          <option value="Flagged">Flagged (Hide)</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Introductions Audit */}
      {tab === 'collaborations' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Tenant Ref</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4">Listing Agent</th>
                  <th className="py-3 px-4">Introducing Agent</th>
                  <th className="py-3 px-4">Commission Split</th>
                  <th className="py-3 px-4">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {introductions.map((intro) => {
                  const prop = properties.find((p) => p.id === intro.propertyId);
                  return (
                    <tr key={intro.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {intro.anonymisedTenantRef}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatTimestampUK(intro.introducedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-900">
                        {prop?.reference} · {prop?.addressLine}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {agents[intro.listingAgentId].code} (
                        {agents[intro.listingAgentId].agencyName})
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {agents[intro.introducingAgentId].code} (
                        {agents[intro.introducingAgentId].agencyName})
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {intro.splitListingPercent}/{intro.splitIntroducingPercent}
                        </span>{' '}
                        <span
                          className={
                            intro.commissionStatus === 'Agreed'
                              ? 'text-[#15803D]'
                              : 'text-amber-700'
                          }
                        >
                          ({intro.commissionStatus})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-800">
                        {intro.stage}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
