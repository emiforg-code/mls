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
  listingLabel = 'Listing Agency',
  introducingLabel = 'Introducing Partner',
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
      <div className="flex items-center justify-between text-[11px] font-medium gap-2">
        <span
          className={`font-semibold tabular-nums ${
            isPurple ? 'text-purple-700' : 'text-[#1D70B8]'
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
      <div className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden flex">
        <div
          style={{ width: `${listingPercent}%` }}
          className={`h-full transition-all duration-150 ${
            isPurple ? 'bg-purple-600' : 'bg-[#1D70B8]'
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

interface CommissionSplitSelectorProps {
  listingPercent: number;
  onChangeListingPercent: (nextListingPercent: number) => void;
  estimatedTotalFee?: number;
  theme?: 'blue' | 'purple' | 'navy';
  title?: string;
}

const SPLIT_PRESETS: { listing: number; introducing: number; tag: string }[] = [
  { listing: 50, introducing: 50, tag: '50 / 50' },
  { listing: 60, introducing: 40, tag: '60 / 40' },
  { listing: 70, introducing: 30, tag: '70 / 30' },
];

export const CommissionSplitSelector: React.FC<
  CommissionSplitSelectorProps
> = ({
  listingPercent,
  onChangeListingPercent,
  estimatedTotalFee,
  theme = 'blue',
  title = 'Agreed Commission Split',
}) => {
  const isPreset = SPLIT_PRESETS.some((p) => p.listing === listingPercent);
  const [customMode, setCustomMode] = React.useState(!isPreset);

  const introducingPercent = 100 - listingPercent;
  const listingFee = estimatedTotalFee
    ? Math.round((estimatedTotalFee * listingPercent) / 100)
    : undefined;
  const introFee = estimatedTotalFee
    ? Math.round((estimatedTotalFee * introducingPercent) / 100)
    : undefined;

  const isPurple = theme === 'purple';
  const isNavy = theme === 'navy';

  const handleCustomInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(90, Math.max(10, parsed));
    onChangeListingPercent(clamped);
  };

  return (
    <div
      className={`space-y-3.5 ${
        isNavy
          ? 'bg-[#F4F7FB] border-2 border-[#0B1F3A] p-4 sm:p-5'
          : isPurple
          ? 'bg-purple-50/60 border border-purple-200 rounded-xl p-4'
          : 'bg-[#F3F8FD] border-2 border-[#1D70B8] p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-black">{title}</p>
          <p className="text-xs text-slate-600">
            Visible upfront on every shared listing · 0% platform cut
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-black tabular-nums">
          {listingPercent} / {introducingPercent}
        </span>
      </div>

      {/* 1-Tap Split Presets + Custom… (No Slider) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SPLIT_PRESETS.map((preset) => {
          const active = !customMode && listingPercent === preset.listing;
          return (
            <button
              key={preset.tag}
              type="button"
              onClick={() => {
                setCustomMode(false);
                onChangeListingPercent(preset.listing);
              }}
              className={`px-3 py-2.5 text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                isPurple
                  ? active
                    ? 'bg-purple-700 text-white rounded-lg border border-purple-700'
                    : 'bg-white text-slate-800 rounded-lg border border-purple-200 hover:border-purple-500'
                  : active
                  ? isNavy
                    ? 'bg-[#0B1F3A] text-[#FFDD00] border-2 border-black'
                    : 'bg-[#1D70B8] text-white border-2 border-black'
                  : 'bg-white text-black border-2 border-black/80 hover:bg-slate-50'
              }`}
            >
              {preset.tag}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCustomMode(true)}
          className={`px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isPurple
              ? customMode || !isPreset
                ? 'bg-purple-700 text-white rounded-lg border border-purple-700'
                : 'bg-white text-slate-800 rounded-lg border border-purple-200 hover:border-purple-500'
              : customMode || !isPreset
              ? 'bg-[#FFDD00] text-black border-2 border-black'
              : 'bg-white text-black border-2 border-black/80 hover:bg-slate-50'
          }`}
        >
          Custom…
        </button>
      </div>

      {/* Custom Whole-Number Split Input (10% to 90%) */}
      {(customMode || !isPreset) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-white ${
            isPurple ? 'rounded-lg border border-purple-200' : 'border-2 border-black'
          }`}
        >
          <label
            htmlFor="custom-listing-split-input"
            className="text-xs font-bold text-black"
          >
            Listing agency keeps (%)
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="custom-listing-split-input"
              type="number"
              min={10}
              max={90}
              step={1}
              value={listingPercent}
              onChange={(e) => handleCustomInput(e.target.value)}
              className="w-20 px-2.5 py-1.5 text-sm font-mono font-bold text-black border-2 border-black bg-white tabular-nums text-center"
            />
            <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
              → {listingPercent} / {introducingPercent}
            </span>
          </div>
        </div>
      )}

      {/* Dark Share Summary Panel (Matching Hero Split Clarity) */}
      <div
        className={`p-4 space-y-3 ${
          isPurple
            ? 'bg-purple-950 text-white rounded-lg border border-purple-900'
            : 'bg-[#0B1F3A] text-white border-2 border-black'
        }`}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] font-bold text-blue-200">
              Listing agency keeps
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums mt-0.5">
              {listingPercent}%
            </p>
            {listingFee !== undefined && (
              <p className="text-xs font-mono text-blue-100 tabular-nums mt-0.5">
                about {formatCurrency(listingFee)} + VAT
              </p>
            )}
          </div>

          <div>
            <p
              className={`text-[11px] font-bold ${
                isPurple ? 'text-pink-200' : 'text-[#FFDD00]'
              }`}
            >
              Partner introducer gets
            </p>
            <p
              className={`font-display text-2xl sm:text-3xl font-bold tabular-nums mt-0.5 ${
                isPurple ? 'text-pink-300' : 'text-[#FFDD00]'
              }`}
            >
              {introducingPercent}%
            </p>
            {introFee !== undefined && (
              <p
                className={`text-xs font-mono tabular-nums mt-0.5 ${
                  isPurple ? 'text-pink-200' : 'text-[#FFDD00]'
                }`}
              >
                about {formatCurrency(introFee)} + VAT
              </p>
            )}
          </div>
        </div>

        {/* Clean Proportional Split Visual */}
        <div className="h-2 w-full bg-white/15 overflow-hidden flex rounded-sm">
          <div
            style={{ width: `${listingPercent}%` }}
            className={`h-full transition-all duration-150 ${
              isPurple ? 'bg-purple-400' : 'bg-[#1D70B8]'
            }`}
          />
          <div
            style={{ width: `${introducingPercent}%` }}
            className={`h-full transition-all duration-150 ${
              isPurple ? 'bg-pink-400' : 'bg-[#FFDD00]'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
