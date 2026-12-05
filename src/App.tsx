import React from 'react';
import { NetworkProvider, useNetwork } from './context/NetworkContext';
import { TopBar } from './components/TopBar';
import { PublicPortal } from './components/PublicPortal';
import { AgentPortalShell } from './components/agent/AgentPortalShell';
import { AdminDashboard } from './components/AdminDashboard';
import { RulesCharter } from './components/RulesCharter';

const AppContent: React.FC = () => {
  const { appArea, setAppArea } = useNetwork();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar />

      <div className="flex-1">
        {appArea === 'public' && <PublicPortal />}
        {appArea === 'agent' && <AgentPortalShell />}
        {appArea === 'admin' && <AdminDashboard />}
        {appArea === 'rules' && <RulesCharter />}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              MLS Agent Network — UK Residential Lettings Collaboration Prototype
            </p>
            <p>
              Demonstration prototype only: fictional agencies (Agent A, Agent B,
              Agent C), sample UK properties, and simulated workflows. No real
              personal data, payments, or external feeds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0 font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setAppArea('public')}
              className="hover:text-slate-900"
            >
              Public Lettings
            </button>
            <button
              type="button"
              onClick={() => setAppArea('agent')}
              className="hover:text-slate-900"
            >
              Agent Portal
            </button>
            <button
              type="button"
              onClick={() => setAppArea('rules')}
              className="hover:text-slate-900"
            >
              Collaboration Rules
            </button>
            <button
              type="button"
              onClick={() => setAppArea('admin')}
              className="hover:text-slate-900"
            >
              Admin Review
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <NetworkProvider>
      <AppContent />
    </NetworkProvider>
  );
}
