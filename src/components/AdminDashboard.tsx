import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import {
  AdminAgentStatus,
  AdminListingStatus,
  AgentId,
  NetworkLead,
  NetworkLeadStatus,
} from '../types';
import { AgentMonogram } from './AgentMonogram';
import { formatCurrencyPcm, formatTimestampUK } from '../utils/format';
import {
  deleteNetworkLead,
  fetchNetworkLeadsForAdmin,
  updateNetworkLeadStatus,
} from '../services/firestoreLeads';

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

  const [tab, setTab] = useState<
    'agents' | 'listings' | 'collaborations' | 'leads'
  >('agents');
  const [leads, setLeads] = useState<NetworkLead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);

  const loadLeads = useCallback(async () => {
    if (!firebaseUser || !isAdminUser) return;
    setLeadsLoading(true);
    setLeadsError(null);
    try {
      const data = await fetchNetworkLeadsForAdmin();
      setLeads(data);
    } catch {
      setLeadsError('Could not load Network Leads from Firestore.');
    } finally {
      setLeadsLoading(false);
    }
  }, [firebaseUser, isAdminUser]);

  useEffect(() => {
    if (firebaseUser && isAdminUser) {
      void loadLeads();
    }
  }, [firebaseUser, isAdminUser, loadLeads]);

  const handleLeadStatusChange = async (
    leadId: string,
    status: NetworkLeadStatus
  ) => {
    try {
      await updateNetworkLeadStatus(leadId, status);
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? { ...l, status, updatedAt: new Date().toISOString() }
            : l
        )
      );
    } catch {
      setLeadsError('Could not update lead status.');
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    try {
      await deleteNetworkLead(leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
    } catch {
      setLeadsError('Could not delete lead.');
    }
  };

  const handleExportLeadsCsv = () => {
    const escapeCsv = (val: string) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const headers = [
      'Submitted',
      'Status',
      'Name',
      'Agency',
      'Email',
      'Website',
      '2027 Choice',
      'Message',
    ];
    const rows = leads.map((l) =>
      [
        l.createdAt,
        l.status,
        l.fullName,
        l.agencyName,
        l.email,
        l.website,
        l.shareChoice,
        l.message,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mols-network-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const agentList = Object.values(agents);
  const newLeadCount = leads.filter((l) => l.status === 'New').length;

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

        <button
          type="button"
          onClick={() => setTab('leads')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 text-left transition-colors"
        >
          <p className="text-xs text-slate-500">Network Leads</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            {leads.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {newLeadCount} new inquiries
          </p>
        </button>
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
        <button
          type="button"
          onClick={() => setTab('leads')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'leads'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Network Leads ({leads.length})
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

      {/* Tab 4: Network Leads (Pop-Up Submissions) */}
      {tab === 'leads' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Inquiries submitted via the Christmas pop-up form. Visible strictly to administrators.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadLeads()}
                disabled={leadsLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${leadsLoading ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>
              {leads.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportLeadsCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {leadsError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {leadsError}
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {leadsLoading && leads.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                Loading submissions...
              </p>
            ) : leads.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                No “Join the Network” submissions yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Submitted</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Agency &amp; Website</th>
                      <th className="py-3 px-4">2027 Answer</th>
                      <th className="py-3 px-4">Message</th>
                      <th className="py-3 px-4 text-right">Status &amp; Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {leads.map((lead) => {
                      const safeWebsite = lead.website
                        ? /^https?:\/\//i.test(lead.website)
                          ? lead.website
                          : `https://${lead.website}`
                        : '';
                      return (
                        <tr key={lead.id} className="hover:bg-slate-50/70 align-top">
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                            {formatTimestampUK(lead.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-xs font-semibold text-slate-900">
                              {lead.fullName}
                            </p>
                            <a
                              href={`mailto:${lead.email}`}
                              className="text-xs text-blue-700 hover:underline"
                            >
                              {lead.email}
                            </a>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-xs font-semibold text-slate-900">
                              {lead.agencyName}
                            </p>
                            {safeWebsite && (
                              <a
                                href={safeWebsite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mt-0.5"
                              >
                                <span className="truncate max-w-[180px]">
                                  {lead.website}
                                </span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                            {lead.shareChoice}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                            {lead.message || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <select
                                aria-label={`Status for ${lead.agencyName}`}
                                value={lead.status}
                                onChange={(e) =>
                                  void handleLeadStatusChange(
                                    lead.id,
                                    e.target.value as NetworkLeadStatus
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Invited">Invited</option>
                                <option value="Archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => void handleDeleteLead(lead.id)}
                                aria-label={`Delete lead ${lead.agencyName}`}
                                className="p-1.5 text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
