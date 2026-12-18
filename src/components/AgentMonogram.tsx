import React from 'react';
import { AgentId } from '../types';

interface AgentMonogramProps {
  agentId: AgentId;
  label?: string;
  size?: 'sm' | 'md';
}

const AGENT_STYLE: Record<
  string,
  { initials: string; bg: string; text: string }
> = {
  'agent-a': {
    initials: 'CM',
    bg: 'bg-emerald-600',
    text: 'text-white',
  },
  'agent-b': {
    initials: 'BS',
    bg: 'bg-blue-600',
    text: 'text-white',
  },
  'agent-c': {
    initials: 'TR',
    bg: 'bg-amber-600',
    text: 'text-white',
  },
  'agent-q': {
    initials: 'QI',
    bg: 'bg-indigo-700',
    text: 'text-white',
  },
};

const PALETTE = [
  'bg-purple-700',
  'bg-teal-700',
  'bg-sky-700',
  'bg-rose-700',
  'bg-violet-700',
  'bg-cyan-700',
];

function computeDynamicStyle(agentId: string, label?: string) {
  const cleanLabel = (label || agentId).trim();
  const words = cleanLabel.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : cleanLabel.slice(0, 2).toUpperCase() || 'AG';
  let hash = 0;
  for (let i = 0; i < agentId.length; i += 1) {
    hash = (hash * 31 + agentId.charCodeAt(i)) >>> 0;
  }
  return {
    initials,
    bg: PALETTE[hash % PALETTE.length],
    text: 'text-white',
  };
}

export const AgentMonogram: React.FC<AgentMonogramProps> = ({
  agentId,
  label,
  size = 'sm',
}) => {
  const style = AGENT_STYLE[agentId] ?? computeDynamicStyle(agentId, label);
  const dims =
    size === 'sm' ? 'w-7 h-7 text-[11px]' : 'w-9 h-9 text-xs';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg font-mono font-semibold shrink-0 ${dims} ${style.bg} ${style.text}`}
      aria-hidden="true"
    >
      {style.initials}
    </span>
  );
};
