import React, { useState } from 'react';
import { useNetwork } from '../../context/NetworkContext';
import { ActivityEvent } from '../../types';
import { formatTimestampUK } from '../../utils/format';

const CATEGORIES: ('All' | ActivityEvent['category'])[] = [
  'All',
  'Introduction',
  'Commission',
  'Sharing',
  'Viewing',
  'Progression',
  'Listing',
  'Admin',
];

export const ActivityHistoryView: React.FC = () => {
  const { activity, agents, properties } = useNetwork();
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | ActivityEvent['category']
  >('All');

  const filtered = activity.filter(
    (ev) => categoryFilter === 'All' || ev.category === categoryFilter
  );

  const getActorLabel = (actorId: ActivityEvent['actorId']) => {
    if (actorId === 'admin') return 'Network Admin';
    if (actorId === 'public') return 'Public Tenant Portal (Demo)';
    const agent = agents[actorId];
    return `${agent.code} · ${agent.agencyName}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Collaboration Activity History
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Chronological timestamped ledger of listing shares, commission split
          agreements, tenant introductions, viewings, and progression events.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-[#1B365D] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Property Ref</th>
                <th className="py-3 px-4">Event Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((ev) => {
                const prop = ev.propertyId
                  ? properties.find((p) => p.id === ev.propertyId)
                  : undefined;
                return (
                  <tr key={ev.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatTimestampUK(ev.timestamp)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {ev.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {getActorLabel(ev.actorId)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {prop?.reference ?? '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-slate-900">
                        {ev.summary}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {ev.detail}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
