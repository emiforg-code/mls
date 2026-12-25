import React, { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { NetworkProvider, useNetwork } from './context/NetworkContext';
import {
  ConsentLocationProvider,
  useConsentLocation,
} from './context/ConsentLocationContext';
import { TopBar } from './components/TopBar';
import { PublicPortal } from './components/PublicPortal';
import { TenantAccountPortal } from './components/TenantAccountPortal';
import { LandlordsPortal } from './components/LandlordsPortal';
import { AgentPortalShell } from './components/agent/AgentPortalShell';
import { AdminDashboard } from './components/AdminDashboard';
import { RulesCharter } from './components/RulesCharter';
import { RegulationsView } from './components/RegulationsView';
import { AdviceGuidesView } from './components/AdviceGuidesView';
import { GdprBanner } from './components/GdprBanner';
import { ChristmasGiftPopup } from './components/ChristmasGiftPopup';
import { MlsBrandLogo } from './components/MlsBrandLogo';
import { SeoHeadManager } from './components/SeoHeadManager';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

const AppContent: React.FC = () => {
  const { appArea, setAppArea, openTenantHub, isAdminUser } = useNetwork();
  const { openPrivacySettings } = useConsentLocation();
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [christmasGiftOpen, setChristmasGiftOpen] = useState(true);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    const handleOpenGift = () => setChristmasGiftOpen(true);
    window.addEventListener('mols-open-christmas-gift', handleOpenGift);
    return () =>
      window.removeEventListener('mols-open-christmas-gift', handleOpenGift);
  }, []);

  useEffect(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#gift' || hash === '#christmas' || hash === '#christmas-gift') {
      setChristmasGiftOpen(true);
    }
  }, []);

  const handleCloseChristmasGift = () => {
    setChristmasGiftOpen(false);
  };

  useEffect(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#faq' || hash === '#renters-act-faq') {
      setAppArea('regulations');
      window.setTimeout(() => {
        document
          .getElementById('renters-act-faq')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else if (hash === '#tenant' || hash === '#saved') {
      openTenantHub('saved');
    } else if (hash === '#compare') {
      openTenantHub('compare');
    } else if (hash === '#viewings') {
      openTenantHub('viewings');
    } else if (hash === '#landlord' || hash === '#landlords') {
      setAppArea('landlords');
    } else if (hash === '#agent' || hash === '#agent-portal') {
      setAppArea('agent');
    } else if (hash === '#admin') {
      setAppArea('admin');
    }
  }, [setAppArea]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [appArea]);

  const isAgentArea = appArea === 'agent';

  return (
    <div
      className={`min-h-screen flex flex-col text-slate-900 ${
        appArea === 'landlords' ? 'bg-white' : 'bg-[#F4F7FB]'
      }`}
    >
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <SeoHeadManager />
      <TopBar />

      <div className="flex-1">
        {appArea === 'public' && <PublicPortal />}
        {appArea === 'tenant' && <TenantAccountPortal />}
        {appArea === 'guides' && <AdviceGuidesView />}
        {appArea === 'landlords' && <LandlordsPortal />}
        {appArea === 'agent' && <AgentPortalShell />}
        {appArea === 'admin' && <AdminDashboard />}
        {appArea === 'rules' && <RulesCharter />}
        {appArea === 'regulations' && <RegulationsView />}
      </div>

      {/* Footer: Dark Blue & Yellow Accent on Agent Portal, Statutory #1D70B8/Dark Blue otherwise */}
      <footer
        className={
          isAgentArea
            ? 'bg-[#0B1F3A] text-blue-100 border-t-4 border-[#FFDD00]'
            : 'bg-[#0E2646] text-blue-100 border-t border-blue-900'
        }
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="space-y-2">
            <MlsBrandLogo variant="dark" />
            <p className="text-blue-200/85">
              mols.network — Multiple Open Listing Service · UK residential
              lettings collaboration network for vetted partner agencies.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0 font-medium text-white/90">
            <button
              type="button"
              onClick={() => setAppArea('public')}
              className="hover:text-white transition-colors"
            >
              Public Lettings
            </button>
            <button
              type="button"
              onClick={() => openTenantHub('saved')}
              className="hover:text-white transition-colors"
            >
              Tenant Shortlist &amp; Account
            </button>
            <button
              type="button"
              onClick={() => setAppArea('guides')}
              className="hover:text-white transition-colors"
            >
              Advice &amp; Guides
            </button>
            <button
              type="button"
              onClick={() => setAppArea('landlords')}
              className="hover:text-white transition-colors"
            >
              For Landlords
            </button>
            <button
              type="button"
              onClick={() => setAppArea('agent')}
              className="hover:text-white transition-colors"
            >
              Agent Sign In / Register
            </button>
            <button
              type="button"
              onClick={() => setAppArea('regulations')}
              className="hover:text-white transition-colors"
            >
              Renters’ Act &amp; FAQ
            </button>
            <button
              type="button"
              onClick={() => setAppArea('rules')}
              className="hover:text-white transition-colors"
            >
              Collaboration Rules
            </button>
            {isAdminUser && (
              <button
                type="button"
                onClick={() => setAppArea('admin')}
                className="hover:text-white transition-colors"
              >
                Admin Review
              </button>
            )}
            <button
              type="button"
              onClick={() => setChristmasGiftOpen(true)}
              className="hover:text-[#FFE699] text-[#FFE699]/95 transition-colors"
            >
              Christmas Gift Reel
            </button>
            <button
              type="button"
              onClick={openPrivacySettings}
              className="hover:text-white transition-colors underline underline-offset-4"
            >
              GDPR &amp; Privacy
            </button>
          </div>
        </div>
      </footer>

      <GdprBanner />
      <ChristmasGiftPopup
        open={christmasGiftOpen}
        onClose={handleCloseChristmasGift}
      />
    </div>
  );
};

export default function App() {
  const inner = (
    <FirestoreErrorBoundary>
      <NetworkProvider>
        <ConsentLocationProvider>
          <AppContent />
        </ConsentLocationProvider>
      </NetworkProvider>
    </FirestoreErrorBoundary>
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return inner;
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['marker', 'places']}
      language="en"
      region="GB"
    >
      {inner}
    </APIProvider>
  );
}
