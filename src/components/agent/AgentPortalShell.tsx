import React, { useState } from 'react';
import {
  Activity,
  BellRing,
  Building2,
  Calendar,
  Cloud,
  GitPullRequest,
  Globe2,
  Handshake,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  UserCircle2,
} from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentId, AgentSection } from '../../types';
import { AgentMonogram } from '../AgentMonogram';
import { AgentDashboardView } from './AgentDashboardView';
import { MyListingsView } from './MyListingsView';
import { NetworkSearchView } from './NetworkSearchView';
import { IntroductionsView } from './IntroductionsView';
import { ViewingsCalendarView } from './ViewingsCalendarView';
import { ProgressionView } from './ProgressionView';
import { ActivityHistoryView } from './ActivityHistoryView';
import { AgentProfileView } from './AgentProfileView';
import { ListingEditorModal } from './ListingEditorModal';
import { AgentAuthOnboarding } from './AgentAuthOnboarding';

export const AgentPortalShell: React.FC = () => {
  const {
    activeAgentId,
    setActiveAgentId,
    agents,
    agentSection,
    setAgentSection,
    introductions,
    resetDemoData,
    firebaseUser,
    registeredAgency,
    needsAgencyOnboarding,
    signOutAgent,
  } = useNetwork();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [authGateRequested, setAuthGateRequested] = useState(false);
  const [demoPreviewBypass, setDemoPreviewBypass] = useState(false);

  const pendingForMe = introductions.filter(
    (i) =>
      i.listingAgentId === activeAgentId && i.commissionStatus === 'Proposed'
  ).length;

  const navItems: {
    id: AgentSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-listings', label: 'My Listings', icon: Building2 },
    { id: 'network-search', label: 'Shared Network', icon: Search },
    {
      id: 'introductions',
      label: 'Introductions',
      icon: Handshake,
      count: pendingForMe > 0 ? pendingForMe : undefined,
    },
    { id: 'viewings', label: 'Calendar', icon: Calendar },
    { id: 'progression', label: 'Deal Pipeline', icon: GitPullRequest },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'profile', label: 'Profile', icon: UserCircle2 },
  ];

  const activeAgent = agents[activeAgentId] ?? Object.values(agents)[0];
  const isUsingRegisteredCloudAccount = Boolean(
    registeredAgency && activeAgent.id === registeredAgency.id
  );
  const canCreateUkListing =
    activeAgent.status !== 'Suspended' &&
    activeAgent.canListUkDirectly !== false;

  const showOnboardingOverlay =
    !firebaseUser ||
    (!demoPreviewBypass && (authGateRequested || needsAgencyOnboarding));

  const renderSection = () => {
    switch (agentSection) {
      case 'dashboard':
        return <AgentDashboardView />;
      case 'my-listings':
        return <MyListingsView />;
      case 'network-search':
        return <NetworkSearchView />;
      case 'introductions':
        return <IntroductionsView />;
      case 'viewings':
        return <ViewingsCalendarView />;
      case 'progression':
        return <ProgressionView />;
      case 'activity':
        return <ActivityHistoryView />;
      case 'profile':
        return <AgentProfileView />;
    }
  };

  const roleLabel =
    registeredAgency?.accountRole === 'property_manager'
      ? 'Property Manager'
      : registeredAgency?.accountRole === 'landlord'
      ? 'Landlord'
      : 'Agent';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F4F7FB]">
      {/* Dark Blue & Statutory Yellow Agent Portal Sidebar */}
      <aside className="lg:w-[264px] shrink-0 bg-[#0B1F3A] text-blue-100 flex flex-col justify-between border-b lg:border-b-0 lg:border-r-2 border-[#FFDD00]">
        <div className="p-4 space-y-4">
          {/* Real Account Status / Sign In Card */}
          <div className="rounded-lg bg-black/50 border border-[#FFDD00]/50 p-3 space-y-2">
            {firebaseUser && registeredAgency ? (
              <>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#FFDD00] font-semibold">
                    <Cloud className="w-3.5 h-3.5" />
                    <span>{roleLabel}</span>
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold text-[10px] ${
                      registeredAgency.status === 'Approved'
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : registeredAgency.status === 'Under Review'
                        ? 'bg-[#FFDD00] text-black'
                        : 'bg-rose-500/25 text-rose-200'
                    }`}
                  >
                    {registeredAgency.status}
                  </span>
                </div>
                <p className="text-[11px] text-white truncate">
                  {firebaseUser.email}
                </p>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  {activeAgent.id !== registeredAgency.id ? (
                    <button
                      type="button"
                      onClick={() => setActiveAgentId(registeredAgency.id)}
                      className="text-[11px] font-semibold text-[#FFDD00] hover:underline"
                    >
                      Use My Account
                    </button>
                  ) : (
                    <span className="text-[10px] text-blue-200 inline-flex items-center gap-1">
                      <Globe2 className="w-3 h-3" />
                      {registeredAgency.jurisdictionType === 'International'
                        ? registeredAgency.countryCode
                        : 'UK'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthGateRequested(false);
                      void signOutAgent();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFDD00] hover:text-white"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-blue-100 leading-snug">
                  {firebaseUser
                    ? 'Signed in — complete legal registration to save your records.'
                    : 'Choose Agent, Property Manager, or Landlord to register or sign in.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDemoPreviewBypass(false);
                    setAuthGateRequested(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-black bg-[#FFDD00] rounded-md hover:bg-[#f2d000] transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>
                    {firebaseUser
                      ? 'Complete Registration'
                      : 'Sign In / Select Role'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Active Agency Switcher (hidden until signed in) */}
          <div className="space-y-2.5 pb-4 border-b border-pink-300/20">
            {firebaseUser ? (
              <>
                <div className="flex items-center gap-2.5">
                  <AgentMonogram
                    agentId={activeAgent.id}
                    label={activeAgent.agencyName}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {activeAgent.agencyName}
                    </p>
                    <p className="text-[11px] text-pink-300 font-mono truncate">
                      {activeAgent.code} · {activeAgent.agentName}
                    </p>
                  </div>
                </div>

                <label htmlFor="demo-agent-select" className="sr-only">
                  Switch Active Agency
                </label>
                <select
                  id="demo-agent-select"
                  value={activeAgent.id}
                  onChange={(e) => {
                    setAuthGateRequested(false);
                    setActiveAgentId(e.target.value as AgentId);
                  }}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-[#4A1270] border border-pink-400/35 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  {registeredAgency && (
                    <option value={registeredAgency.id}>
                      My Agency: {registeredAgency.agencyName} (Cloud)
                    </option>
                  )}
                  {(Object.keys(agents) as AgentId[])
                    .filter((id) => id !== registeredAgency?.id)
                    .map((id) => (
                      <option key={id} value={id}>
                        {agents[id].isRegisteredAccount ? 'Partner' : 'Demo'}:{' '}
                        {agents[id].code} ({agents[id].agencyName})
                      </option>
                    ))}
                </select>
              </>
            ) : (
              <div className="flex items-center gap-2.5 py-1 text-xs text-blue-200">
                <span className="w-8 h-8 rounded-lg bg-white/10 border border-[#FFDD00]/40 inline-flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-[#FFDD00]" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    Agency Directory Locked
                  </p>
                  <p className="text-[11px] text-blue-200/80">
                    Agent &amp; agency names visible after sign-in
                  </p>
                </div>
              </div>
            )}
          </div>

          <nav
            aria-label="Agent portal navigation"
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = agentSection === item.id && !showOnboardingOverlay;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAuthGateRequested(false);
                    setAgentSection(item.id);
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-sm'
                      : 'text-pink-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-white' : 'text-pink-300'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-pink-300/20">
          <button
            type="button"
            onClick={resetDemoData}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-pink-100 bg-white/10 border border-pink-300/25 rounded-lg hover:bg-white/20 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Main Action-First Workspace */}
      <div className="flex-1 min-w-0">
        <div className="bg-white border-b border-purple-200/70 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#3B0764]">Agent Portal</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-pink-600">
              {showOnboardingOverlay
                ? 'Agency Registration'
                : navItems.find((n) => n.id === agentSection)?.label}
            </span>
            {isUsingRegisteredCloudAccount && !showOnboardingOverlay && (
              <span className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Cloud className="w-3 h-3" />
                Saved Account
              </span>
            )}
          </div>

          {/* 1-Click Quick-Action Bar */}
          <div className="flex items-center gap-2 flex-wrap">
            {pendingForMe > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAuthGateRequested(false);
                  setAgentSection('introductions');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition-colors"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>{pendingForMe} Split Pending</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setAuthGateRequested(false);
                setAgentSection('network-search');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-800 bg-purple-100 rounded-lg hover:bg-purple-200 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Find Partner Homes</span>
            </button>
            {canCreateUkListing && (
              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Listing</span>
              </button>
            )}
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset Demo Data"
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <main className="max-w-[1220px] mx-auto px-4 sm:px-8 py-7">
          {showOnboardingOverlay ? (
            <AgentAuthOnboarding
              onDismissToDemo={
                firebaseUser
                  ? () => {
                      setAuthGateRequested(false);
                      setDemoPreviewBypass(true);
                    }
                  : undefined
              }
            />
          ) : (
            renderSection()
          )}
        </main>
      </div>

      {quickAddOpen && (
        <ListingEditorModal onClose={() => setQuickAddOpen(false)} />
      )}
    </div>
  );
};
