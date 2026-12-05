import React from 'react';
import {
  Activity,
  Building2,
  Calendar,
  GitPullRequest,
  Handshake,
  LayoutDashboard,
  RotateCcw,
  Search,
  UserCircle2,
} from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentId, AgentSection } from '../../types';
import { AgentDashboardView } from './AgentDashboardView';
import { MyListingsView } from './MyListingsView';
import { NetworkSearchView } from './NetworkSearchView';
import { IntroductionsView } from './IntroductionsView';
import { ViewingsCalendarView } from './ViewingsCalendarView';
import { ProgressionView } from './ProgressionView';
import { ActivityHistoryView } from './ActivityHistoryView';
import { AgentProfileView } from './AgentProfileView';

export const AgentPortalShell: React.FC = () => {
  const {
    activeAgentId,
    setActiveAgentId,
    agents,
    agentSection,
    setAgentSection,
    resetDemoData,
  } = useNetwork();

  const navItems: {
    id: AgentSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-listings', label: 'My Listings', icon: Building2 },
    { id: 'network-search', label: 'Shared Network', icon: Search },
    { id: 'introductions', label: 'Introductions & Splits', icon: Handshake },
    { id: 'viewings', label: 'Viewing Calendar', icon: Calendar },
    { id: 'progression', label: 'Offers & Progression', icon: GitPullRequest },
    { id: 'activity', label: 'Activity History', icon: Activity },
    { id: 'profile', label: 'Agency Profile', icon: UserCircle2 },
  ];

  const activeAgent = agents[activeAgentId];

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

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-slate-50">
      {/* Dark Oxford Sidebar (Distinct Private Agent Workspace) */}
      <aside className="lg:w-[270px] shrink-0 bg-[#0F172A] text-slate-200 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="p-4 sm:p-5 space-y-5">
          {/* Private Portal Identifier & Demo Agent Switcher */}
          <div className="space-y-2 pb-4 border-b border-slate-800">
            <p className="text-[11px] font-medium text-slate-400">
              Private Agent Network (Demo)
            </p>
            <label htmlFor="demo-agent-select" className="sr-only">
              Switch Demo Agent Account
            </label>
            <select
              id="demo-agent-select"
              value={activeAgentId}
              onChange={(e) => setActiveAgentId(e.target.value as AgentId)}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {(Object.keys(agents) as AgentId[]).map((id) => (
                <option key={id} value={id}>
                  {agents[id].code} · {agents[id].agencyName}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 leading-snug">
              Acting as {activeAgent.agentName} ({activeAgent.code})
            </p>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Private agent portal navigation"
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = agentSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAgentSection(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                    active
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-slate-800 space-y-3">
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Switch between Agent A, Agent B, and Agent C above to simulate
            cross-agency introductions and commission split confirmations.
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/70 border border-slate-700 rounded-lg hover:bg-slate-800 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </aside>

      {/* Main Agent Workspace */}
      <div className="flex-1 min-w-0">
        {/* Contextual Workspace Breadcrumb Strip */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <span className="font-semibold text-slate-900">
              Private Agent Portal
            </span>
            <span aria-hidden="true">/</span>
            <span>{navItems.find((n) => n.id === agentSection)?.label}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <span>
              Non-Exclusive Mode · Landlord &amp; Tenant Contacts Protected
            </span>
            <button
              type="button"
              onClick={resetDemoData}
              className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[#1B365D] hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <main className="max-w-[1160px] mx-auto px-4 sm:px-8 py-8">
          {renderSection()}
        </main>
      </div>
    </div>
  );
};
