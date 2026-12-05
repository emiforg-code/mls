import React from 'react';
import {
  ArrowRight,
  Clock,
  EyeOff,
  FileCheck2,
  Handshake,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';

export const RulesCharter: React.FC = () => {
  const { setAppArea, setAgentSection, setActiveAgentId } = useNetwork();

  const rules = [
    {
      index: '01.',
      title: 'Original Listing Agent Remains Identified',
      description:
        'Every shared property permanently displays its originating agency and lead letting agent. Sharing never re-brands or transfers listing ownership.',
      mechanism:
        'Locked `listingAgentId` field across all property cards, network searches, and progression ledgers.',
      icon: UserCheck,
    },
    {
      index: '02.',
      title: 'Landlord Relationship Never Transfers',
      description:
        'Partner agencies act strictly as introducing agents for their applicants. All landlord instructions, fee mandates, and tenancy sign-offs stay with the listing agent.',
      mechanism:
        'Only the listing agent holds landlord instruction notes and authority to progress tenancy terms.',
      icon: ShieldCheck,
    },
    {
      index: '03.',
      title: 'Explicit Sharing Permission Required',
      description:
        'No listing enters the co-broking pool automatically. The listing agent chooses Private (Internal Only), Selected Partners, or Open Network.',
      mechanism:
        'Unit 6, Curtain Road Warehouse (Agent C) demonstrates a Private listing blocked from third-party introductions.',
      icon: FileCheck2,
    },
    {
      index: '04.',
      title: 'Agreed Commission Split Before Proceeding',
      description:
        'Partner agents must propose and receive explicit confirmation of the commission split (e.g. 50/50 or 60/40) before viewing progression or offers.',
      mechanism:
        'Introductions start in Proposed state until the listing agent clicks Confirm Commission Split.',
      icon: Handshake,
    },
    {
      index: '05.',
      title: 'Immutable Timestamped Tenant Introductions',
      description:
        'Every tenant introduction generates an exact date-and-time record and anonymised reference code to prevent cross-agency disputes.',
      mechanism:
        'Chronological introduction ledger and full Collaboration Activity History log.',
      icon: Clock,
    },
    {
      index: '06.',
      title: 'Private Contact Details Protected Across Network',
      description:
        'Landlord telephone numbers, emails, and applicant personal details are never exposed to the broader network during initial collaboration.',
      mechanism:
        'Anonymised applicant references (e.g. TEN-8412) and shielded landlord notes.',
      icon: EyeOff,
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#1B365D]">
          Non-Exclusive Collaboration Charter
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight [text-wrap:balance]">
          Six rules governing UK residential co-broking on MLS Agent Network
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Independent letting agencies collaborate more often when landlord
          relationships, fee certainty, and data privacy are structurally
          enforced by the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.index}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {rule.index}
                  </span>
                  <Icon className="w-4 h-4 text-[#1B365D]" />
                </div>
                <h2 className="font-sans text-base font-semibold text-slate-900">
                  {rule.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {rule.description}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-700">
                  Prototype enforcement:{' '}
                </span>
                {rule.mechanism}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Live Walkthrough: Agent A Lists &amp; Agent B Introduces Tenant
          </h2>
          <p className="text-sm text-slate-600">
            Inspect 24 Gloucester Road (SW7) listed by Agent A (Cavendish &amp;
            Moore) with tenant TEN-8412 introduced by Agent B (Borough &amp;
            Southwark Lettings) under an agreed 50/50 commission split.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveAgentId('agent-b');
              setAppArea('agent');
              setAgentSection('introductions');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
          >
            <span>Inspect as Agent B</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveAgentId('agent-a');
              setAppArea('agent');
              setAgentSection('introductions');
            }}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
          >
            Inspect as Agent A
          </button>
        </div>
      </div>
    </div>
  );
};
