import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  Compass,
  ExternalLink,
  Lock,
  MapPin,
  X,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing } from '../types';
import { PropertyImage } from './PropertyImage';
import { PropertyFloorplanSvg } from './PropertyFloorplanSvg';
import { AgentMonogram } from './AgentMonogram';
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
    createViewing,
    setAppArea,
    setAgentSection,
    firebaseUser,
    signInWithGoogle,
  } = useNetwork();
  const listingAgent = agents[property.listingAgentId];

  const [mediaTab, setMediaTab] = useState<'photo' | 'floorplan'>('photo');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [preferredDate, setPreferredDate] = useState('2026-12-08');
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [applicantNote, setApplicantNote] = useState(
    'Two working professionals seeking an assured periodic tenancy.'
  );

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const demoCode = `PUB-ENQ-${Math.floor(400 + Math.random() * 599)}`;
    createViewing({
      propertyId: property.id,
      visitorType: 'Direct Tenant Enquiry (Demo)',
      visitorRef: `${demoCode} (Public Portal Demo)`,
      date: preferredDate,
      timeSlot,
      notes: `${applicantNote} [Demo submission — no real PII collected]`,
    });
    setEnquirySubmitted(true);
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

            {firebaseUser ? (
              <div className="flex items-center gap-3">
                <AgentMonogram
                  agentId={property.listingAgentId}
                  label={listingAgent?.agencyName}
                  size="md"
                />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    {listingAgent?.agencyName ?? 'Verified Network Agency'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {listingAgent?.agentName ?? 'Principal Agent'} (
                    {listingAgent?.code ?? 'PARTNER'}) ·{' '}
                    {listingAgent?.accreditation ?? 'UK Regulated'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Lock className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Agent &amp; Agency Details Visible After Sign-In</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Agent names and agency profiles are hidden to public visitors
                  and revealed only after signing in.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Sign In to View Listing Agent →
                </button>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setEnquirySubmitted(false);
                  setEnquiryOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Viewing (Demo)</span>
              </button>

              {firebaseUser && (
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

      {enquiryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-blue-200 shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h2 className="font-display text-xl font-semibold text-[#102B4E]">
                Book Demo Viewing
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enquirySubmitted ? (
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Viewing Sent to{' '}
                    {firebaseUser
                      ? listingAgent?.agencyName ?? 'Lead Agency'
                      : 'Appointed Lead Agency'}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Added to the Agent Viewing Calendar for {preferredDate} at{' '}
                    {timeSlot}.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryOpen(false);
                      setAppArea('agent');
                      setAgentSection('viewings');
                    }}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                  >
                    Open Agent Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
                <p className="text-xs text-slate-600 bg-blue-50/70 border border-blue-200 rounded-lg p-3">
                  Demo only — no real names, emails, or phone numbers required.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Time
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="09:30">09:30</option>
                      <option value="11:00">11:00</option>
                      <option value="14:00">14:00</option>
                      <option value="16:30">16:30</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Anonymised Household Summary
                  </label>
                  <textarea
                    rows={2}
                    value={applicantNote}
                    onChange={(e) => setApplicantNote(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
                  >
                    Request Slot
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
