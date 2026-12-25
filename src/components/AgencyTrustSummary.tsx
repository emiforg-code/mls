import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { AgentProfile } from '../types';
import { AgentMonogram } from './AgentMonogram';

interface AgencyTrustSummaryProps {
  agent?: AgentProfile;
  agentId: string;
  isAuthenticated: boolean;
  onSignIn?: () => void;
  compact?: boolean;
}

export const AgencyTrustSummary: React.FC<AgencyTrustSummaryProps> = ({
  agent,
  agentId,
  isAuthenticated,
  onSignIn,
  compact = false,
}) => {
  if (!isAuthenticated) {
    return (
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
          <Lock className="w-4 h-4 text-blue-700 shrink-0" />
          <span>Agent &amp; Compliance Credentials Visible After Sign-In</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Agency names, Propertymark/CMP credentials, and redress memberships remain
          hidden to public visitors until sign-in.
        </p>
        {onSignIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Sign In to View Verified Agency Credentials →
          </button>
        )}
      </div>
    );
  }

  const isApproved = agent?.status === 'Approved';
  const redressText = agent?.redressScheme
    ? `${agent.redressScheme}${agent.redressNumber ? ` (${agent.redressNumber})` : ''}`
    : 'UK Statutory Redress';

  return (
    <div
      className={`rounded-xl border border-blue-200 bg-slate-50/70 ${
        compact ? 'p-3' : 'p-3.5'
      } space-y-2.5`}
    >
      <div className="flex items-start gap-3">
        <AgentMonogram
          agentId={agentId}
          label={agent?.agencyName}
          size={compact ? 'sm' : 'md'}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="text-sm font-semibold text-[#102B4E] truncate">
              {agent?.agencyName ?? 'Verified Network Agency'}
            </p>
            {isApproved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Verified Office</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            {agent?.agentName ?? 'Principal Agent'} ({agent?.code ?? 'PARTNER'})
            {agent?.accreditation ? ` · ${agent.accreditation}` : ''}
          </p>
        </div>
      </div>

      {!compact && (
        <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-600">
          <span>Redress: {redressText}</span>
          {agent?.cmpScheme && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                CMP: {agent.cmpScheme}
                {agent.cmpNumber ? ` (${agent.cmpNumber})` : ''}
              </span>
            </>
          )}
          {agent?.membershipNo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{agent.membershipNo}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};
