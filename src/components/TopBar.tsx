import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AppArea } from '../types';

export const TopBar: React.FC = () => {
  const { appArea, setAppArea, setSelectedPublicPropertyId } = useNetwork();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigateTo = (area: AppArea) => {
    setAppArea(area);
    if (area === 'public') {
      setSelectedPublicPropertyId(null);
    }
    setMobileOpen(false);
  };

  const navItems: { id: AppArea; label: string }[] = [
    { id: 'public', label: 'Public Lettings' },
    { id: 'agent', label: 'Agent Network' },
    { id: 'rules', label: 'Collaboration Rules' },
    { id: 'admin', label: 'Admin Review' },
  ];

  const primaryAction =
    appArea === 'agent'
      ? {
          label: 'Public Tenant Site',
          onClick: () => navigateTo('public'),
        }
      : {
          label: 'Enter Agent Portal',
          onClick: () => navigateTo('agent'),
        };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => navigateTo('public')}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
        >
          MLS Agent Network
        </button>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = appArea === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  active
                    ? 'border-[#1B365D] text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={primaryAction.onClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B365D]"
          >
            {primaryAction.label}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = appArea === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#1B365D] rounded-lg"
            >
              {primaryAction.label}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
