import React, { useMemo, useState } from 'react';
import { Eye, Lock, Search, UserPlus } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing, PropertyType } from '../../types';
import { PropertyImage } from '../PropertyImage';
import { IntroductionModal } from './IntroductionModal';
import { formatBedrooms, formatCurrencyPcm } from '../../utils/format';

export const NetworkSearchView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    setAgentSection,
    setAppArea,
    setSelectedPublicPropertyId,
  } = useNetwork();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | PropertyType>('All');
  const [showRestricted, setShowRestricted] = useState(true);
  const [introTarget, setIntroTarget] = useState<PropertyListing | null>(null);

  const partnerProperties = useMemo(() => {
    return properties.filter((prop) => {
      if (prop.listingAgentId === activeAgentId) return false;

      const isPermitted =
        prop.sharingPermissionGranted &&
        (prop.sharingScope === 'Open Network' ||
          (prop.sharingScope === 'Selected Partners' &&
            prop.selectedPartnerIds.includes(activeAgentId)));

      if (!showRestricted && !isPermitted) return false;

      if (typeFilter !== 'All' && prop.propertyType !== typeFilter) return false;

      const q = query.trim().toLowerCase();
      if (q) {
        const listingAgency = agents[prop.listingAgentId].agencyName.toLowerCase();
        const hay =
          `${prop.area} ${prop.city} ${prop.postcode} ${prop.addressLine} ${prop.title} ${listingAgency}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, activeAgentId, showRestricted, typeFilter, query, agents]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Shared Network Properties
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Search listings shared by partner agencies. Original listing agents
          remain identified and retain sole landlord representation.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by postcode, area, street, or listing agency..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'All' | PropertyType)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All Property Types</option>
          <option value="House">House</option>
          <option value="Flat">Flat</option>
          <option value="Apartment">Apartment</option>
          <option value="Studio">Studio</option>
          <option value="Maisonette">Maisonette</option>
        </select>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer whitespace-nowrap px-2">
          <input
            type="checkbox"
            checked={showRestricted}
            onChange={(e) => setShowRestricted(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Show non-shared / private listings</span>
        </label>
      </div>

      {/* Results */}
      {partnerProperties.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No partner listings match your search filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {partnerProperties.map((prop) => {
            const listingAgent = agents[prop.listingAgentId];
            const isPermitted =
              prop.sharingPermissionGranted &&
              (prop.sharingScope === 'Open Network' ||
                (prop.sharingScope === 'Selected Partners' &&
                  prop.selectedPartnerIds.includes(activeAgentId)));

            return (
              <div
                key={prop.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-48 shrink-0 bg-slate-100">
                  <PropertyImage
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-full h-full aspect-[4/3] sm:aspect-auto"
                  />
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-700">
                        {prop.reference}
                      </span>
                      <span
                        className={`font-medium ${
                          isPermitted ? 'text-[#15803D]' : 'text-slate-500'
                        }`}
                      >
                        {isPermitted ? prop.sharingScope : 'Private (No Permission)'}
                      </span>
                    </div>

                    <h2 className="font-sans text-base font-semibold text-slate-900">
                      {prop.addressLine}
                    </h2>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                      <span>{prop.propertyType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBedrooms(prop.bedrooms)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrencyPcm(prop.rentPcm)}
                      </span>
                    </div>

                    <div className="pt-2 text-xs text-slate-600 space-y-1">
                      <p>
                        <span className="text-slate-500">Original Listing Agent:</span>{' '}
                        <strong className="text-slate-900">
                          {listingAgent.code} · {listingAgent.agencyName}
                        </strong>
                      </p>
                      <p className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>
                          Landlord contact details shielded · Non-exclusive
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-700 tabular-nums">
                      {isPermitted
                        ? `Split: ${prop.proposedSplitListing}/${prop.proposedSplitIntroducing}`
                        : 'Sharing disabled by listing agent'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPublicPropertyId(prop.id);
                          setAppArea('public');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>

                      <button
                        type="button"
                        disabled={!isPermitted}
                        onClick={() => setIntroTarget(prop)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Introduce Tenant</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {introTarget && (
        <IntroductionModal
          property={introTarget}
          onClose={() => setIntroTarget(null)}
          onSuccess={() => {
            setIntroTarget(null);
            setAgentSection('introductions');
          }}
        />
      )}
    </div>
  );
};
