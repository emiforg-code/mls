import React, { useState } from 'react';
import { PropertyImage } from './PropertyImage';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrency,
} from '../utils/format';

interface HeroSplitListingVisualProps {
  listingPercent?: number;
  rentPcm?: number;
  onSelectListingPercent?: (listingPercent: number) => void;
}

export const HeroSplitListingVisual: React.FC<HeroSplitListingVisualProps> = ({
  listingPercent = 50,
  rentPcm = 3200,
  onSelectListingPercent,
}) => {
  const introPercent = 100 - listingPercent;
  const totalFee = calculateAnnualisedCommissionEstimate(rentPcm, 100);
  const introFee = calculateAnnualisedCommissionEstimate(
    rentPcm,
    introPercent
  );

  return (
    <div className="relative pb-10 sm:pb-12">
      {/* Main Sample Property Card (Anonymised — No Agency Name Exposed) */}
      <div className="bg-white border-2 border-black overflow-hidden shadow-[6px_6px_0_0_#0B1F3A]">
        <div className="relative">
          <PropertyImage
            src="/assets/aistudio/kensngton_house_e94e1ad6.jpeg"
            alt="Prime London residential apartment living room"
            className="w-full aspect-[16/10]"
          />
          <div className="absolute top-3 left-3 bg-[#FFDD00] text-black border-2 border-black px-3 py-1 text-xs font-mono font-bold tabular-nums">
            PARTNER SHARE {introPercent}% · {formatCurrency(introFee)}
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-white">
          <p className="font-display text-lg font-bold text-black">
            2-Bed Period Apartment · Chelsea SW3
          </p>
          <p className="text-xs sm:text-sm text-slate-700 mt-1 font-mono tabular-nums">
            {formatCurrency(rentPcm)} pcm · 10% illustrative fee (
            {formatCurrency(totalFee)})
          </p>

          {onSelectListingPercent && (
            <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-slate-200">
              {[50, 60, 70].map((pct) => {
                const active = listingPercent === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => onSelectListingPercent(pct)}
                    className={`px-2.5 py-1 text-xs font-mono font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-[#0B1F3A] text-[#FFDD00] border-[#0B1F3A]'
                        : 'bg-white text-black border-slate-300 hover:border-black'
                    }`}
                  >
                    {pct} / {100 - pct}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Overlapping Dark Floating Share Panel */}
      <div className="sm:w-[78%] sm:ml-auto -mt-5 sm:-mt-10 sm:mr-3 relative z-10 bg-[#0B1F3A] text-white border-2 border-black p-5 shadow-[6px_6px_0_0_#FFDD00]">
        <p className="text-xs font-bold text-[#FFDD00]">
          Partner introducer&apos;s share
        </p>
        <div className="flex items-baseline gap-2.5 mt-1">
          <span className="font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">
            {introPercent}%
          </span>
          <span className="font-mono text-sm sm:text-base font-bold text-[#FFDD00] tabular-nums">
            {formatCurrency(introFee)} + VAT
          </span>
        </div>
        <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
          of the agreed letting fee ·{' '}
          <strong className="text-white">0% platform cut</strong> taken by
          mols.network
        </p>
      </div>
    </div>
  );
};

interface SplitMathsShowcaseProps {
  selectedListingPercent?: number;
  onSelectListingPercent?: (listingPercent: number) => void;
  eyebrow?: string;
  heading?: string;
}

const RENT_EXAMPLES = [2000, 3200, 5000] as const;

const SPLIT_EXAMPLES = [
  {
    listingPct: 50,
    introPct: 50,
    label: '50 / 50',
    note: 'An even share — the usual choice when the introducing partner conducts viewings and presents the tenant.',
  },
  {
    listingPct: 60,
    introPct: 40,
    label: '60 / 40',
    note: 'A lean to the listing agent — when both agencies share viewings, referencing, and move-in setup.',
  },
  {
    listingPct: 70,
    introPct: 30,
    label: '70 / 30',
    note: 'Weighted to the listing agent — when the lead agency manages keys, landlord instruction, and contracts.',
  },
] as const;

export const SplitMathsShowcase: React.FC<SplitMathsShowcaseProps> = ({
  selectedListingPercent = 50,
  onSelectListingPercent,
  eyebrow = 'The maths',
  heading = 'What a split is actually worth',
}) => {
  const [exampleRentPcm, setExampleRentPcm] = useState<number>(3200);
  const annualRent = exampleRentPcm * 12;
  const illustrativeTotalFee = calculateAnnualisedCommissionEstimate(
    exampleRentPcm,
    100
  );

  return (
    <div className="bg-[#0B1F3A] text-white border-2 border-black p-6 sm:p-8 lg:p-10 space-y-6">
      {/* Header & Concrete Real-Money Narrative */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2.5 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#FFDD00]">
            {eyebrow}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
            {heading}
          </h2>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
            Take a home at{' '}
            <strong className="text-white font-mono tabular-nums">
              {formatCurrency(exampleRentPcm)} pcm
            </strong>{' '}
            ({formatCurrency(annualRent)}/yr rent) on a{' '}
            <strong className="text-white">10%</strong> letting fee (
            <strong className="text-[#FFDD00] font-mono tabular-nums">
              {formatCurrency(illustrativeTotalFee)}
            </strong>
            ). Here is how the three standard splits divide it—or set any custom
            ratio from <strong className="text-white">90/10 to 10/90</strong>.
          </p>
        </div>

        {/* Example Monthly Rent Switcher */}
        <div className="shrink-0 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
            Example monthly rent
          </p>
          <div className="flex items-center gap-1.5">
            {RENT_EXAMPLES.map((rent) => {
              const active = exampleRentPcm === rent;
              return (
                <button
                  key={rent}
                  type="button"
                  onClick={() => setExampleRentPcm(rent)}
                  className={`px-3 py-2 text-xs font-mono font-bold border-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#FFDD00] text-black border-[#FFDD00]'
                      : 'bg-[#132E54] text-white border-blue-400/40 hover:border-[#FFDD00]'
                  }`}
                >
                  {formatCurrency(rent)} pcm
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3 Side-by-Side Dark Split Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SPLIT_EXAMPLES.map((card) => {
          const listingFee = Math.round(
            (illustrativeTotalFee * card.listingPct) / 100
          );
          const introFee = illustrativeTotalFee - listingFee;
          const isSelected = selectedListingPercent === card.listingPct;

          return (
            <div
              key={card.label}
              onClick={
                onSelectListingPercent
                  ? () => onSelectListingPercent(card.listingPct)
                  : undefined
              }
              role={onSelectListingPercent ? 'button' : undefined}
              tabIndex={onSelectListingPercent ? 0 : undefined}
              onKeyDown={
                onSelectListingPercent
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectListingPercent(card.listingPct);
                      }
                    }
                  : undefined
              }
              className={`bg-[#122A4C] p-5 sm:p-6 border-2 flex flex-col justify-between gap-4 transition-colors ${
                onSelectListingPercent ? 'cursor-pointer' : ''
              } ${
                isSelected
                  ? 'border-[#FFDD00]'
                  : 'border-blue-400/30 hover:border-[#FFDD00]/70'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#FFDD00] tabular-nums">
                    {card.label}
                  </p>
                  {onSelectListingPercent && isSelected && (
                    <span className="text-[11px] font-mono font-bold text-[#FFDD00]">
                      Selected
                    </span>
                  )}
                </div>

                <div className="space-y-2 border-y border-white/15 py-3 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-blue-200">Listing agent</span>
                    <span className="font-mono font-bold text-white text-base tabular-nums">
                      {formatCurrency(listingFee)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-blue-200">Introducing partner</span>
                    <span className="font-mono font-bold text-[#FFDD00] text-base tabular-nums">
                      {formatCurrency(introFee)}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                  {card.note}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Zero Platform Cut Guarantee */}
      <p className="text-xs sm:text-sm text-blue-100 border-t border-white/15 pt-4 leading-relaxed">
        The introducer&apos;s share is an agreement directly between the two
        agencies.{' '}
        <strong className="text-white">mols.network takes 0% of any fee</strong>{' '}
        and never holds client rent or commission money.
      </p>
    </div>
  );
};
