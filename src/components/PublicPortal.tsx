import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyType } from '../types';
import { PropertyImage } from './PropertyImage';
import { PublicPropertyDetail } from './PublicPropertyDetail';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';

const PROPERTY_TYPES: ('All' | PropertyType)[] = [
  'All',
  'House',
  'Flat',
  'Apartment',
  'Studio',
  'Maisonette',
];

export const PublicPortal: React.FC = () => {
  const {
    properties,
    agents,
    selectedPublicPropertyId,
    setSelectedPublicPropertyId,
    setAppArea,
    setAgentSection,
  } = useNetwork();

  const [locationQuery, setLocationQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | PropertyType>('All');
  const [minBedrooms, setMinBedrooms] = useState<string>('any');
  const [maxRent, setMaxRent] = useState<string>('any');

  const publicProperties = useMemo(
    () =>
      properties.filter(
        (p) => p.publicListed && p.adminStatus !== 'Flagged'
      ),
    [properties]
  );

  const filteredProperties = useMemo(() => {
    return publicProperties.filter((prop) => {
      const q = locationQuery.trim().toLowerCase();
      if (q) {
        const haystack =
          `${prop.area} ${prop.city} ${prop.postcode} ${prop.addressLine} ${prop.title}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (selectedType !== 'All' && prop.propertyType !== selectedType) {
        return false;
      }

      if (minBedrooms === 'studio') {
        if (prop.bedrooms !== 0) return false;
      } else if (minBedrooms !== 'any') {
        const min = Number(minBedrooms);
        if (prop.bedrooms < min) return false;
      }

      if (maxRent !== 'any') {
        const cap = Number(maxRent);
        if (prop.rentPcm > cap) return false;
      }

      return true;
    });
  }, [publicProperties, locationQuery, selectedType, minBedrooms, maxRent]);

  const selectedProperty = selectedPublicPropertyId
    ? properties.find((p) => p.id === selectedPublicPropertyId) ?? null
    : null;

  if (selectedProperty) {
    return (
      <PublicPropertyDetail
        property={selectedProperty}
        onBack={() => setSelectedPublicPropertyId(null)}
      />
    );
  }

  const hasActiveFilters =
    locationQuery !== '' ||
    selectedType !== 'All' ||
    minBedrooms !== 'any' ||
    maxRent !== 'any';

  const resetFilters = () => {
    setLocationQuery('');
    setSelectedType('All');
    setMinBedrooms('any');
    setMaxRent('any');
  };

  return (
    <div>
      {/* Slim Demo Context Notice */}
      <div className="bg-slate-100 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Public Tenant Website (Demonstration Prototype) — Fictional UK
            properties &amp; agencies. No real tenant or landlord data collected.
          </span>
          <button
            type="button"
            onClick={() => {
              setAppArea('agent');
              setAgentSection('dashboard');
            }}
            className="font-semibold text-[#1B365D] hover:underline whitespace-nowrap shrink-0"
          >
            Switch to Private Agent Network →
          </button>
        </div>
      </div>

      {/* Hero & Rental Search */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-slate-500 mb-3">
              UK Residential Lettings · Independent Agent Collaboration
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              Curated rental homes from independent UK letting agents
            </h1>
            <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
              Browse houses, flats, apartments, studios, and maisonettes listed
              by verified independent practices across London and regional UK
              cities.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-8 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-4">
                <label
                  htmlFor="search-location"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Location, Area, or Postcode
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="search-location"
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="e.g. Kensington, SW7, Clapham, Manchester"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="filter-type"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Property Type
                </label>
                <select
                  id="filter-type"
                  value={selectedType}
                  onChange={(e) =>
                    setSelectedType(e.target.value as 'All' | PropertyType)
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === 'All' ? 'All Property Types' : type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-beds"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Bedrooms
                </label>
                <select
                  id="filter-beds"
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="any">Any Bedrooms</option>
                  <option value="studio">Studio only</option>
                  <option value="1">1+ Bedrooms</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="filter-rent"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Max Monthly Rent
                  </label>
                  <select
                    id="filter-rent"
                    value={maxRent}
                    onChange={(e) => setMaxRent(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    <option value="any">No Max Budget</option>
                    <option value="2500">Up to £2,500 pcm</option>
                    <option value="3500">Up to £3,500 pcm</option>
                    <option value="4500">Up to £4,500 pcm</option>
                    <option value="5500">Up to £5,500 pcm</option>
                  </select>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    title="Reset filters"
                    className="px-3 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Type Segmented Filter */}
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-slate-500 mr-1 inline-flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Quick type:
                </span>
                {PROPERTY_TYPES.map((type) => {
                  const active = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#1B365D] text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      {type === 'All' ? 'All Homes' : type}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Showing {filteredProperties.length} of {publicProperties.length}{' '}
                available homes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Property Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {filteredProperties.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-lg mx-auto">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              No matching rental properties
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              No sample listings match your current area, bedroom, or monthly
              rent criteria.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
            >
              Show All Sample Properties
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProperties.map((prop) => {
              const listingAgent = agents[prop.listingAgentId];
              return (
                <article
                  key={prop.id}
                  onClick={() => setSelectedPublicPropertyId(prop.id)}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md flex flex-col"
                >
                  <div className="overflow-hidden bg-slate-100">
                    <PropertyImage
                      src={prop.imageUrl}
                      alt={`${prop.title} — ${prop.area}`}
                      className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{prop.propertyType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatBedrooms(prop.bedrooms)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{prop.area}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{prop.postcode}</span>
                      </div>

                      <h2 className="font-sans text-base font-semibold text-slate-900 leading-snug group-hover:text-[#1B365D] transition-colors">
                        {prop.title}
                      </h2>

                      <p className="text-sm text-slate-600 line-clamp-2">
                        {prop.addressLine}, {prop.city}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                          {formatCurrencyPcm(prop.rentPcm)}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[190px]">
                          Listed by {listingAgent.agencyName}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0">
                        <span>View Home</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Portal Distinction Strip */}
      <section className="border-t border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1B365D]">
              For Independent UK Letting Agencies
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Collaborate on tenant introductions without exclusive tie-ins
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Switch into the Private Agent Network to see how Agent A lists
              24 Gloucester Road and Agent B introduces a qualified tenant with a
              pre-agreed 50/50 commission split.
            </p>
          </div>
          <div className="flex flex-wrap items-center md:justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setAppArea('agent');
                setAgentSection('dashboard');
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors"
            >
              Open Private Agent Network
            </button>
            <button
              type="button"
              onClick={() => setAppArea('rules')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Read Non-Exclusive Rules
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
