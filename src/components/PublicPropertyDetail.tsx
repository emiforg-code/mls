import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  Compass,
  ExternalLink,
  FileCheck2,
  Heart,
  Lock,
  MapPin,
  Scale,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing } from '../types';
import { PropertyImage } from './PropertyImage';
import { PropertyFloorplanSvg } from './PropertyFloorplanSvg';
import { ViewingSchedulerModal } from './ViewingSchedulerModal';
import { TenancyOfferModal } from './TenancyOfferModal';
import { AgencyTrustSummary } from './AgencyTrustSummary';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';
import {
  calculateMaxHoldingDeposit,
  calculateMaxSecurityDeposit,
} from '../utils/tenancyLaws';

interface PublicPropertyDetailProps {
  property: PropertyListing;
  onBack: () => void;
}

export const PublicPropertyDetail: React.FC<PublicPropertyDetailProps> = ({
  property,
  onBack,
}) => {
  const {
    agents,
    setAppArea,
    setAgentSection,
    firebaseUser,
    registeredAgency,
    isAdminUser,
    signInWithGoogle,
    savedItemsById,
    compareIds,
    toggleSavedProperty,
    toggleCompareProperty,
    openTenantHub,
  } = useNetwork();
  const listingAgent = agents[property.listingAgentId];

  const [mediaTab, setMediaTab] = useState<'photo' | 'floorplan'>('photo');
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [compareMsg, setCompareMsg] = useState<string | null>(null);

  const isSaved = Boolean(savedItemsById[property.id]);
  const isComparing = compareIds.includes(property.id);

  const handleToggleCompare = async () => {
    setCompareMsg(null);
    const res = await toggleCompareProperty(property.id);
    if (!res.ok && res.reason) {
      setCompareMsg(res.reason);
    }
  };

  const depositInfo = calculateMaxSecurityDeposit(
    property.rentPcm,
    property.depositWeeks
  );
  const maxHoldingDeposit = calculateMaxHoldingDeposit(property.rentPcm);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#163A6B] hover:text-[#102B4E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Homes</span>
        </button>

        <div className="flex items-center gap-1 p-1 bg-blue-100/80 rounded-lg">
          <button
            type="button"
            onClick={() => setMediaTab('photo')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mediaTab === 'photo'
                ? 'bg-[#163A6B] text-white shadow-sm'
                : 'text-[#163A6B] hover:bg-white/60'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Photograph</span>
          </button>
          <button
            type="button"
            onClick={() => setMediaTab('floorplan')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mediaTab === 'floorplan'
                ? 'bg-[#163A6B] text-white shadow-sm'
                : 'text-[#163A6B] hover:bg-white/60'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Room Plan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {mediaTab === 'photo' ? (
            <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white">
              <PropertyImage
                src={property.imageUrl}
                alt={`${property.title} in ${property.area}`}
                className="w-full aspect-[4/3]"
              />
            </div>
          ) : (
            <PropertyFloorplanSvg
              propertyType={property.propertyType}
              bedrooms={property.bedrooms}
              areaLabel={`${property.area} · ${property.postcode}`}
            />
          )}

          <section className="bg-white border border-blue-100 rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs tracking-[0.12em] uppercase font-semibold text-blue-700 mb-1.5">
                {property.propertyType} · {formatBedrooms(property.bedrooms)} ·{' '}
                {property.bathrooms} Bath · {property.furnishing}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#102B4E]">
                {property.title}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  {property.addressLine}, {property.city} {property.postcode}
                </span>
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {property.description}
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-slate-100">
              {property.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                >
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div>
                <dt className="text-xs text-slate-500">
                  Security Deposit (Max {depositInfo.weeks} wks)
                </dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  Up to £{depositInfo.maxAmount.toLocaleString('en-GB')}
                </dd>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  TDP protected · Statutory cap
                </p>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Available</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {property.availableFrom}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tenancy Basis</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  Assured Periodic Tenancy (APT)
                </dd>
                <button
                  type="button"
                  onClick={() => setAppArea('regulations')}
                  className="text-[11px] font-semibold text-blue-700 hover:underline mt-0.5"
                >
                  Renters’ Rights Act →
                </button>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Council Tax</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {property.councilTaxBand}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">EPC Rating</dt>
                <dd className="font-mono font-semibold text-blue-700 mt-0.5">
                  Band {property.epcRating}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Reference</dt>
                <dd className="font-mono text-slate-700 mt-0.5">
                  {property.reference}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed space-y-1">
              <p>
                <strong className="text-slate-700">
                  Statutory Tenancy &amp; Fees Information (England):
                </strong>{' '}
                Under the Tenant Fees Act 2019, holding deposits are capped at 1
                week’s rent (up to £{maxHoldingDeposit.toLocaleString('en-GB')})
                and security deposits are capped at 5 weeks’ rent where annual
                rent is under £50,000, or 6 weeks’ rent where annual rent is
                £50,000 or more, protected in an approved TDP scheme within 30
                days. No admin, referencing, or check-in fees apply.
              </p>
              <p>
                Offered on an Assured Periodic Tenancy (APT) under the Renters’
                Rights Act with no fixed minimum term, 1 month maximum rent in
                advance prior to tenancy start, and transparent advertised rent
                (capped at £7,500 pcm across the platform; offers above asking
                rent are prohibited). All particulars are subject to contract,
                referencing, Right to Rent verification, and confirmation by{' '}
                {firebaseUser
                  ? listingAgent?.agencyName ?? 'the appointed listing agency'
                  : 'the appointed listing agency (visible after sign-in)'}
                .
              </p>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white border border-blue-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Monthly Rent</p>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#102B4E] tabular-nums mt-0.5">
                  {formatCurrencyPcm(property.rentPcm)}
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700">
                Available to Let
              </span>
            </div>

            <AgencyTrustSummary
              agent={listingAgent}
              agentId={property.listingAgentId}
              isAuthenticated={Boolean(firebaseUser)}
              onSignIn={() => void signInWithGoogle()}
            />

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setSchedulerOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Request In-Person or Video Viewing</span>
              </button>

              <button
                type="button"
                onClick={() => setOfferModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>Submit Tenancy Offer &amp; Application</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void toggleSavedProperty(property.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border transition-colors ${
                    isSaved
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isSaved ? 'fill-rose-600 text-rose-600' : ''
                    }`}
                  />
                  <span>{isSaved ? 'Saved' : 'Save Home'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleToggleCompare()}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border transition-colors ${
                    isComparing
                      ? 'bg-blue-50 border-blue-300 text-[#163A6B]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>
                    {isComparing
                      ? `In Compare (${compareIds.length}/4)`
                      : 'Compare'}
                  </span>
                </button>
              </div>

              {compareMsg && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {compareMsg}
                </p>
              )}

              {(isSaved || isComparing) && (
                <button
                  type="button"
                  onClick={() =>
                    openTenantHub(isComparing ? 'compare' : 'saved')
                  }
                  className="w-full px-4 py-2 text-xs font-semibold text-[#163A6B] bg-blue-50/70 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                >
                  {isComparing
                    ? 'Open Side-by-Side Comparison Matrix →'
                    : 'Manage Shortlist & Notes in Applicant Hub →'}
                </button>
              )}

              {(registeredAgency || isAdminUser) && (
                <button
                  type="button"
                  onClick={() => {
                    setAppArea('agent');
                    setAgentSection('network-search');
                  }}
                  className="w-full px-4 py-2.5 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                >
                  Partner Agent? Introduce Tenant in Portal →
                </button>
              )}

              {firebaseUser && property.sourceUrl && (
                <a
                  href={property.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <span>
                    View Original Listing on{' '}
                    {listingAgent?.agencyName ?? 'Partner Website'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}
            </div>

            <p className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
              <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                Landlord contact details stay private with{' '}
                {firebaseUser
                  ? listingAgent?.agencyName ?? 'the lead agency'
                  : 'the appointed lead agency (visible after sign-in)'}
                .
              </span>
            </p>
          </div>
        </aside>
      </div>

      <ViewingSchedulerModal
        open={schedulerOpen}
        initialProperties={[property]}
        onClose={() => setSchedulerOpen(false)}
      />

      <TenancyOfferModal
        open={offerModalOpen}
        property={property}
        onClose={() => setOfferModalOpen(false)}
      />
    </div>
  );
};

