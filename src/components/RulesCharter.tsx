import React from 'react';
import {
  ArrowRight,
  Clock,
  EyeOff,
  FileCheck2,
  Handshake,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AgentMonogram } from './AgentMonogram';
import { PropertyImage } from './PropertyImage';

export const RulesCharter: React.FC = () => {
  const {
    setAppArea,
    setAgentSection,
    setActiveAgentId,
    openGuideArticle,
    firebaseUser,
    signInWithGoogle,
  } = useNetwork();

  const rules = [
    {
      index: '01.',
      title: 'Listing Agent Always Identified',
      summary:
        'Originating agency stays permanently attached across searches and introductions.',
      icon: UserCheck,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      index: '02.',
      title: 'Landlord Relationship Protected',
      summary:
        'Sharing never transfers the landlord mandate, keys, or direct fee agreement.',
      icon: ShieldCheck,
      accent: 'text-blue-700 bg-blue-50',
    },
    {
      index: '03.',
      title: 'Permission Required Before Sharing',
      summary:
        'Listing agents choose Private, Selected Partners, or Open Network per property.',
      icon: FileCheck2,
      accent: 'text-amber-700 bg-amber-50',
    },
    {
      index: '04.',
      title: 'Commission Split Agreed First',
      summary:
        'Viewings and offers unlock only after the listing agent confirms the split.',
      icon: Handshake,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      index: '05.',
      title: 'Timestamped Tenant Introductions',
      summary:
        'Every partner introduction records an immutable date-time stamp and ref ID.',
      icon: Clock,
      accent: 'text-blue-700 bg-blue-50',
    },
    {
      index: '06.',
      title: 'No Private Contact Exposure',
      summary:
        'Landlord and applicant personal phone/email details stay strictly shielded.',
      icon: EyeOff,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      index: '07.',
      title: 'First-to-List Unit Priority (No Duplicates)',
      summary:
        'We never publish repeated listings for the same unit—the first agent to upload it keeps sole listing priority.',
      icon: FileCheck2,
      accent: 'text-indigo-700 bg-indigo-50',
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-emerald-700">
            Non-Exclusive Collaboration Rules
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight [text-wrap:balance]">
            Seven guardrails for UK agent co-broking
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Every property shared across <strong>mols.network</strong> follows a
            clear, timestamped protocol. Agent membership is{' '}
            <strong>first month free, then £50/year + VAT</strong>—giving you
            first-to-list unit priority so whoever uploads a unit first keeps
            it in the system with zero duplicate listings.
          </p>
          <button
            type="button"
            onClick={() => openGuideArticle('co-broking-for-renters')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline pt-1"
          >
            <span>Read how co-broking helps renters &amp; landlords</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <PropertyImage
              src="/assets/aistudio/living_82756269.jpeg"
              alt="Classical London reception room with twin arched doorways"
              className="w-full aspect-[4/3] max-h-[250px]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.index}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${rule.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {rule.index}
                </span>
              </div>
              <h2 className="font-sans text-base font-semibold text-slate-900">
                {rule.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {rule.summary}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {firebaseUser ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <AgentMonogram agentId="agent-a" size="md" />
              <span className="text-slate-400 text-xs">↔</span>
              <AgentMonogram agentId="agent-b" size="md" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-slate-600" />
            </div>
          )}
          <div>
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Co-Broking Workflow: Timestamped Commission Split
            </h2>
            <p className="text-xs text-slate-600">
              50/50 agreed commission split · Timestamped TEN-8412 ·{' '}
              {firebaseUser
                ? 'Offer Submitted'
                : 'Agent & agency names visible after sign-in'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {firebaseUser ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveAgentId('agent-b');
                  setAppArea('agent');
                  setAgentSection('introductions');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                <span>Open Introducing View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveAgentId('agent-a');
                  setAppArea('agent');
                  setAgentSection('introductions');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800"
              >
                Open Listing View
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
            >
              <span>Sign In to Open Agent Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
