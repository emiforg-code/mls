import React, { useState } from 'react';
import { Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AdminAgentStatus, AdminListingStatus, AgentId } from '../types';
import { AgentMonogram } from './AgentMonogram';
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
    firebaseUser,
    isAdminUser,
    signInWithGoogle,
  } = useNetwork();

  const [tab, setTab] = useState<'agents' | 'listings' | 'collaborations'>(
    'agents'
  );

  const agentList = Object.values(agents);

  if (!firebaseUser || !isAdminUser) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-[#163A6B] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              {firebaseUser ? 'Admin Access Required' : 'Restricted Admin Area'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {firebaseUser
                ? `Signed in as ${firebaseUser.email}. Only verified network administrators can view this page.`
                : 'This governance area is private and not available to the public. Sign in with an authorised administrator account to continue.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] cursor-pointer"
              >
                <span>Admin Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAppArea('public')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              <span>Return to Public Lettings</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Network Governance &amp; Compliance Review · Admin Verified
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            Admin Review Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo State</span>
          </button>
        </div>
      </div>

      {/* 4-column Admin Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Agencies</p>
          <p className="font-mono text-2xl font-semibold text-blue-700 tabular-nums mt-1">
            {agentList.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {agentList.filter((a) => a.status === 'Approved').length} approved
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Listings</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {properties.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {properties.filter((p) => p.sharingPermissionGranted).length} shared
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Introductions</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {introductions.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {
              introductions.filter((i) => i.commissionStatus === 'Agreed')
                .length
            }{' '}
            splits agreed
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Privacy Shield</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            100%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">No PII exposed</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit max-w-full overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setTab('agents')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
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
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'listings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Listings ({properties.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('collaborations')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'collaborations'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Introductions ({introductions.length})
        </button>
      </div>

      {/* Tab 1: Agencies Review */}
      {tab === 'agents' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Agent</th>
                  <th className="py-3 px-4">Agency &amp; Legal</th>
                  <th className="py-3 px-4">Coverage</th>
                  <th className="py-3 px-4">Listings</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {agentList.map((ag) => {
                  const count = properties.filter(
                    (p) => p.listingAgentId === ag.id
                  ).length;
                  const canModifyStatus = !ag.isRegisteredAccount || isAdminUser;
                  return (
                    <tr key={ag.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <AgentMonogram agentId={ag.id} label={ag.agencyName} />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              {ag.code}{' '}
                              {ag.isRegisteredAccount && (
                                <span className="ml-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  Registered
                                </span>
                              )}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {ag.membershipNo}
                            </p>
                          </div>
                        </div>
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
                        <p>
                          {ag.region}
                          {ag.countryCode ? ` (${ag.countryCode})` : ''}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {ag.postcodeCoverage}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-900 tabular-nums">
                        {count}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            ag.status === 'Approved'
                              ? 'text-emerald-700'
                              : ag.status === 'Under Review'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {ag.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <select
                          aria-label={`Set status for ${ag.agencyName}`}
                          value={ag.status}
                          disabled={!canModifyStatus}
                          onChange={(e) =>
                            void adminUpdateAgentStatus(
                              ag.id as AgentId,
                              e.target.value as AdminAgentStatus
                            )
                          }
                          className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white disabled:opacity-50"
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
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                        >
                          Open Portal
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
                  const canModifyListing = !prop.isCloudPersisted || isAdminUser;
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
                          {owner?.code ?? prop.listingAgentId}
                        </span>{' '}
                        · {owner?.agencyName ?? 'Registered Partner'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {prop.sharingScope} (
                        {prop.sharingPermissionGranted ? 'Permitted' : 'Locked'})
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {prop.publicListed && prop.adminStatus === 'Verified'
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
                          disabled={!canModifyListing}
                          onChange={(e) =>
                            void adminUpdateListingStatus(
                              prop.id,
                              e.target.value as AdminListingStatus
                            )
                          }
                          className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white disabled:opacity-50"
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
                        {agents[intro.listingAgentId]?.code ?? intro.listingAgentId} (
                        {agents[intro.listingAgentId]?.agencyName ?? 'Lead Agency'})
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {agents[intro.introducingAgentId]?.code ?? intro.introducingAgentId} (
                        {agents[intro.introducingAgentId]?.agencyName ?? 'Partner Agency'})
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
