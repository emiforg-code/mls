import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  FileCheck2,
  Heart,
  Minus,
  Plus,
  Scale,
  Trash2,
  X,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing } from '../types';
import { PropertyImage } from './PropertyImage';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';
import {
  calculateMaxHoldingDeposit,
  calculateMaxSecurityDeposit,
  MAX_ADVERTISED_RENT_PCM,
} from '../utils/tenancyLaws';

interface PropertyCompareMatrixProps {
  onScheduleHomes: (properties: PropertyListing[]) => void;
  onApplyProperty?: (property: PropertyListing) => void;
  onInspectProperty: (propertyId: string) => void;
}

export const PropertyCompareMatrix: React.FC<PropertyCompareMatrixProps> = ({
  onScheduleHomes,
  onApplyProperty,
  onInspectProperty,
}) => {
  const {
    properties,
    compareIds,
    savedItemsById,
    tenantProfile,
    toggleCompareProperty,
    toggleSavedProperty,
    clearCompareProperties,
    setAppArea,
  } = useNetwork();

  const [pickerPropertyId, setPickerPropertyId] = useState('');

  const publicProperties = useMemo(
    () =>
      properties.filter(
        (p) =>
          p.publicListed &&
          p.adminStatus === 'Verified' &&
          p.rentPcm <= MAX_ADVERTISED_RENT_PCM
      ),
    [properties]
  );

  const comparedProperties = useMemo(
    () =>
      compareIds
        .map((id) => publicProperties.find((p) => p.id === id))
        .filter((p): p is PropertyListing => Boolean(p)),
    [compareIds, publicProperties]
  );

  const addableProperties = useMemo(
    () => publicProperties.filter((p) => !compareIds.includes(p.id)),
    [publicProperties, compareIds]
  );

  const lowestRent = useMemo(() => {
    if (comparedProperties.length < 2) return null;
    return Math.min(...comparedProperties.map((p) => p.rentPcm));
  }, [comparedProperties]);

  const allFeatures = useMemo(() => {
    const set = new Set<string>();
    comparedProperties.forEach((p) => {
      p.features.forEach((f) => set.add(f));
    });
    return Array.from(set).slice(0, 12);
  }, [comparedProperties]);

  const monthlyIncomeThreshold =
    tenantProfile.annualHouseholdIncome > 0
      ? Math.floor(tenantProfile.annualHouseholdIncome / 30)
      : 0;

  const handleAddSelected = async () => {
    const targetId = pickerPropertyId || addableProperties[0]?.id;
    if (!targetId) return;
    await toggleCompareProperty(targetId);
    setPickerPropertyId('');
  };

  if (comparedProperties.length === 0) {
    return (
      <div className="bg-white border border-blue-200 rounded-2xl p-8 text-center space-y-4">
        <div className="w-11 h-11 rounded-full bg-blue-50 text-[#163A6B] flex items-center justify-center mx-auto">
          <Scale className="w-5 h-5" />
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
            Compare Up to 4 Homes Side by Side
          </h2>
          <p className="text-sm text-slate-600">
            Select homes using the Compare toggle on any listing or shortlist card to
            inspect monthly rent, statutory 5/6-week deposit caps, Day-1 move-in cash,
            EPC efficiency, and property features side by side.
          </p>
        </div>

        {addableProperties.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <select
              aria-label="Choose a property to compare"
              value={pickerPropertyId || addableProperties[0]?.id || ''}
              onChange={(e) => setPickerPropertyId(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white max-w-xs"
            >
              {addableProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.area} · {formatCurrencyPcm(p.rentPcm)} ({p.postcode})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleAddSelected()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Comparison</span>
            </button>
            <button
              type="button"
              onClick={() => setAppArea('public')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
            >
              <span>Browse Homes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Comparison Toolbar */}
      <div className="bg-white border border-blue-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
            Side-by-Side Home Comparison ({comparedProperties.length}/4)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Statutory Tenant Fees Act 2019 deposit caps &amp; Day-1 move-in cash calculated automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {comparedProperties.length < 4 && addableProperties.length > 0 && (
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Add another property to compare"
                value={pickerPropertyId || addableProperties[0]?.id || ''}
                onChange={(e) => setPickerPropertyId(e.target.value)}
                className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white max-w-[200px]"
              >
                {addableProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.area} · {formatCurrencyPcm(p.rentPcm)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void handleAddSelected()}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onScheduleHomes(comparedProperties)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule Tour ({comparedProperties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => void clearCompareProperties()}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Matrix Table */}
      <div className="bg-white border border-blue-200 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 align-top">
              <th className="w-48 p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Home &amp; Location
              </th>
              {comparedProperties.map((prop) => {
                const isSaved = Boolean(savedItemsById[prop.id]);
                return (
                  <th key={prop.id} className="p-4 min-w-[220px] font-normal">
                    <div className="space-y-2.5">
                      <div className="relative rounded-xl overflow-hidden border border-slate-200">
                        <PropertyImage
                          src={prop.imageUrl}
                          alt={`${prop.title} in ${prop.area}`}
                          className="w-full aspect-[4/3]"
                        />
                        <button
                          type="button"
                          onClick={() => void toggleCompareProperty(prop.id)}
                          aria-label={`Remove ${prop.title} from comparison`}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/95 text-slate-700 hover:text-rose-700 shadow-sm"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                          {prop.area} · {prop.postcode}
                        </p>
                        <button
                          type="button"
                          onClick={() => onInspectProperty(prop.id)}
                          className="font-display text-lg font-semibold text-[#102B4E] hover:text-blue-700 text-left leading-snug mt-0.5"
                        >
                          {prop.addressLine}
                        </button>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {prop.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onScheduleHomes([prop])}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Viewing</span>
                        </button>
                        {onApplyProperty && (
                          <button
                            type="button"
                            onClick={() => onApplyProperty(prop)}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                          >
                            <FileCheck2 className="w-3 h-3" />
                            <span>Offer</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void toggleSavedProperty(prop.id)}
                          aria-label={isSaved ? 'Remove from saved' : 'Save home'}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isSaved
                              ? 'bg-rose-50 border-rose-200 text-rose-600'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isSaved ? 'fill-rose-600' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {/* Monthly Rent */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Monthly Rent (pcm)
              </td>
              {comparedProperties.map((prop) => {
                const isLowest = lowestRent !== null && prop.rentPcm === lowestRent;
                return (
                  <td key={prop.id} className="p-4">
                    <div className="font-mono text-lg font-semibold text-[#102B4E] tabular-nums">
                      {formatCurrencyPcm(prop.rentPcm)}
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                      £{(prop.rentPcm * 12).toLocaleString('en-GB')} / year
                      {isLowest && ' · Lowest rent'}
                    </p>
                  </td>
                );
              })}
            </tr>

            {/* Affordability Check (when household income set in Passport) */}
            {monthlyIncomeThreshold > 0 && (
              <tr>
                <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                  30× Income Check
                </td>
                {comparedProperties.map((prop) => {
                  const meets = monthlyIncomeThreshold >= prop.rentPcm;
                  return (
                    <td key={prop.id} className="p-4 text-xs">
                      <span
                        className={`font-semibold ${
                          meets ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {meets
                          ? 'Meets 30× threshold'
                          : `Above £${monthlyIncomeThreshold.toLocaleString('en-GB')} ceiling`}
                      </span>
                    </td>
                  );
                })}
              </tr>
            )}

            {/* Statutory Security Deposit */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Max Security Deposit
              </td>
              {comparedProperties.map((prop) => {
                const dep = calculateMaxSecurityDeposit(
                  prop.rentPcm,
                  prop.depositWeeks
                );
                return (
                  <td key={prop.id} className="p-4">
                    <div className="font-mono font-semibold text-slate-900 tabular-nums">
                      £{dep.maxAmount.toLocaleString('en-GB')}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {dep.weeks}-week statutory cap (TDP)
                    </p>
                  </td>
                );
              })}
            </tr>

            {/* Holding Deposit & Day-1 Cash */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Day-1 Move-In Cash
              </td>
              {comparedProperties.map((prop) => {
                const dep = calculateMaxSecurityDeposit(
                  prop.rentPcm,
                  prop.depositWeeks
                );
                const hold = calculateMaxHoldingDeposit(prop.rentPcm);
                const moveInTotal = prop.rentPcm + dep.maxAmount;
                return (
                  <td key={prop.id} className="p-4">
                    <div className="font-mono font-semibold text-[#163A6B] tabular-nums">
                      £{moveInTotal.toLocaleString('en-GB')}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      1st month + deposit · Hold max £{hold.toLocaleString('en-GB')}
                    </p>
                  </td>
                );
              })}
            </tr>

            {/* Bedrooms & Bathrooms */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Rooms &amp; Style
              </td>
              {comparedProperties.map((prop) => (
                <td key={prop.id} className="p-4 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">
                    {formatBedrooms(prop.bedrooms)}
                  </span>{' '}
                  · {prop.bathrooms} Bath · {prop.propertyType}
                </td>
              ))}
            </tr>

            {/* Furnishing & Availability */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Furnishing &amp; Move-In
              </td>
              {comparedProperties.map((prop) => (
                <td key={prop.id} className="p-4 text-xs text-slate-700">
                  <div className="font-semibold text-slate-900">
                    {prop.furnishing}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Available: {prop.availableFrom}
                  </p>
                </td>
              ))}
            </tr>

            {/* EPC & Council Tax */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                EPC &amp; Council Tax
              </td>
              {comparedProperties.map((prop) => (
                <td key={prop.id} className="p-4 text-xs text-slate-700">
                  <span
                    className={`font-mono font-semibold ${
                      prop.epcRating === 'A' || prop.epcRating === 'B'
                        ? 'text-emerald-700'
                        : 'text-slate-900'
                    }`}
                  >
                    EPC {prop.epcRating}
                  </span>{' '}
                  · {prop.councilTaxBand}
                </td>
              ))}
            </tr>

            {/* Tenancy Rights */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Tenancy Basis
              </td>
              {comparedProperties.map((prop) => (
                <td key={prop.id} className="p-4 text-xs text-slate-600">
                  Assured Periodic (APT) · 2-month notice · Zero admin fees
                </td>
              ))}
            </tr>

            {/* Personal Note if Saved */}
            <tr>
              <td className="p-4 text-xs font-semibold text-slate-700 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                Your Shortlist Note
              </td>
              {comparedProperties.map((prop) => {
                const saved = savedItemsById[prop.id];
                return (
                  <td key={prop.id} className="p-4 text-xs text-slate-600">
                    {saved ? (
                      <div className="space-y-0.5">
                        <p className="font-semibold text-slate-800">
                          {saved.priority} · {saved.shortlistStatus}
                        </p>
                        {saved.commuteLabel && (
                          <p className="text-[11px] text-blue-700">
                            Commute: {saved.commuteLabel}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-600">
                          {saved.personalNote || 'No personal notes added yet.'}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-400">Not shortlisted yet</span>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Feature Matrix Rows */}
            {allFeatures.map((feat) => (
              <tr key={feat}>
                <td className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50/90 sticky left-0 z-10 border-r border-slate-200">
                  {feat}
                </td>
                {comparedProperties.map((prop) => {
                  const has = prop.features.includes(feat);
                  return (
                    <td key={prop.id} className="px-4 py-2.5 text-xs">
                      {has ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          <span>Included</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Minus className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
