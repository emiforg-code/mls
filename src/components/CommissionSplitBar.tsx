import React from 'react';
import { formatCurrency } from '../utils/format';

interface CommissionSplitBarProps {
  listingPercent: number;
  introducingPercent: number;
  listingLabel?: string;
  introducingLabel?: string;
  estimatedTotalFee?: number;
  compact?: boolean;
  theme?: 'purple' | 'blue';
}

export const CommissionSplitBar: React.FC<CommissionSplitBarProps> = ({
  listingPercent,
  introducingPercent,
  listingLabel = 'Listing',
  introducingLabel = 'Partner Offered',
  estimatedTotalFee,
  compact = false,
  theme = 'purple',
}) => {
  const listingFee = estimatedTotalFee
    ? Math.round((estimatedTotalFee * listingPercent) / 100)
    : undefined;
  const introFee = estimatedTotalFee
    ? Math.round((estimatedTotalFee * introducingPercent) / 100)
    : undefined;

  const isPurple = theme === 'purple';

  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-[11px] font-medium">
        <span
          className={`font-semibold tabular-nums ${
            isPurple ? 'text-purple-700' : 'text-blue-700'
          }`}
        >
          {listingLabel} {listingPercent}%
          {listingFee !== undefined && !compact
            ? ` (${formatCurrency(listingFee)})`
            : ''}
        </span>
        <span
          className={`font-semibold tabular-nums ${
            isPurple ? 'text-pink-600' : 'text-emerald-700'
          }`}
        >
          {introducingLabel} {introducingPercent}%
          {introFee !== undefined && !compact
            ? ` (${formatCurrency(introFee)})`
            : ''}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-purple-100/70 overflow-hidden flex">
        <div
          style={{ width: `${listingPercent}%` }}
          className={`h-full transition-all duration-150 ${
            isPurple ? 'bg-purple-600' : 'bg-blue-600'
          }`}
        />
        <div
          style={{ width: `${introducingPercent}%` }}
          className={`h-full transition-all duration-150 ${
            isPurple ? 'bg-pink-500' : 'bg-emerald-500'
          }`}
        />
      </div>
    </div>
  );
};
