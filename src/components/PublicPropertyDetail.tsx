import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Lock,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyListing } from '../types';
import { PropertyImage } from './PropertyImage';
import { formatBedrooms, formatCurrencyPcm } from '../utils/format';

interface PublicPropertyDetailProps {
  property: PropertyListing;
  onBack: () => void;
}

export const PublicPropertyDetail: React.FC<PublicPropertyDetailProps> = ({
  property,
  onBack,
}) => {
  const { agents, createViewing, setAppArea, setAgentSection } = useNetwork();
  const listingAgent = agents[property.listingAgentId];

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [preferredDate, setPreferredDate] = useState('2026-12-08');
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [applicantNote, setApplicantNote] = useState(
    'Two working professionals seeking a 12-month tenancy from January.'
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

  const depositApprox = Math.round((property.rentPcm * 12) / 52) * property.depositWeeks;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rental Search</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
          <span>Ref: {property.reference}</span>
          <span aria-hidden="true">·</span>
          <span>Public Tenant View</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Photo + Overview + Tenancy Specs */}
        <div className="lg:col-span-7 space-y-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <PropertyImage
              src={property.imageUrl}
              alt={`${property.title} in ${property.area}`}
              className="w-full aspect-[4/3]"
            />
          </div>

          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span>{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>{formatBedrooms(property.bedrooms)}</span>
                <span aria-hidden="true">·</span>
                <span>{property.bathrooms} Bath</span>
                <span aria-hidden="true">·</span>
                <span>{property.furnishing}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                {property.title}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {property.addressLine}, {property.city} {property.postcode}
                </span>
              </p>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h2 className="font-sans text-sm font-semibold text-slate-900 mb-2.5">
                Property Description
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[70ch]">
                {property.description}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h2 className="font-sans text-sm font-semibold text-slate-900 mb-3">
                Key Features
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {property.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h2 className="font-sans text-sm font-semibold text-slate-900 mb-3">
                UK Lettings Key Facts
              </h2>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Monthly Rent</dt>
                  <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {formatCurrencyPcm(property.rentPcm)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Security Deposit</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                    £{depositApprox.toLocaleString('en-GB')} ({property.depositWeeks} wks)
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Available From</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {property.availableFrom}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Minimum Term</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                    {property.minTermMonths} months
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Council Tax</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {property.councilTaxBand}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">EPC Rating</dt>
                  <dd className="font-mono font-semibold text-slate-900 mt-0.5">
                    Band {property.epcRating}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        {/* Right column: Contiguous Enquiry & Attribution Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Guide Rental Price</p>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums mt-1">
                  {formatCurrencyPcm(property.rentPcm)}
                </p>
              </div>
              <span className="text-xs font-medium text-[#15803D]">
                Available to Let
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500">Listing Agency</span>
                <span className="font-semibold text-slate-900 text-right">
                  {listingAgent.agencyName}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500">Lead Letting Agent</span>
                <span className="text-slate-800 text-right">
                  {listingAgent.agentName} ({listingAgent.code})
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500">Accreditation</span>
                <span className="text-slate-700 text-right">
                  {listingAgent.accreditation}
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setEnquirySubmitted(false);
                  setEnquiryOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B365D]"
              >
                <Calendar className="w-4 h-4" />
                <span>Request Viewing Enquiry (Demo)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAppArea('agent');
                  setAgentSection('network-search');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors duration-150"
              >
                <span>Partner Agent? Collaborate in Private Portal</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
              <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p>
                Non-exclusive listing protection: Landlord contact details are
                never published publicly or shared across the partner network.
              </p>
            </div>
          </div>

          <div className="bg-slate-100/80 border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-[#1B365D]" />
              <span>Network Sharing Status</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {property.sharingPermissionGranted
                ? `This property is permitted for non-exclusive partner introductions (${property.sharingScope}). Partner agents must confirm commission terms with ${listingAgent.agencyName} before introducing applicants.`
                : `This listing is currently retained as Private (${listingAgent.agencyName} only) and is not open to third-party agent introductions.`}
            </p>
          </div>
        </aside>
      </div>

      {/* Demo Viewing Enquiry Modal */}
      {enquiryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="viewing-modal-title"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2
                id="viewing-modal-title"
                className="font-sans text-base font-semibold text-slate-900"
              >
                Demo Viewing Enquiry
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enquirySubmitted ? (
              <div className="p-6 space-y-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Simulated Viewing Request Logged
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Your sample viewing request for{' '}
                    <span className="font-medium text-slate-900">
                      {property.addressLine}
                    </span>{' '}
                    has been routed to{' '}
                    <span className="font-medium text-slate-900">
                      {listingAgent.agencyName}
                    </span>{' '}
                    in the Private Agent Network Viewing Calendar.
                  </p>
                </div>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryOpen(false);
                      setAppArea('agent');
                      setAgentSection('viewings');
                    }}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
                  >
                    View in Agent Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="p-6 space-y-4">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  Demonstration only: Do not enter real tenant names, phone
                  numbers, or email addresses. An anonymised demo reference will
                  be generated.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Property
                  </label>
                  <p className="text-sm font-medium text-slate-900">
                    {property.addressLine} · {formatCurrencyPcm(property.rentPcm)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="demo-date"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="demo-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demo-time"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Preferred Time
                    </label>
                    <select
                      id="demo-time"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    >
                      <option value="09:30">09:30</option>
                      <option value="11:00">11:00</option>
                      <option value="14:00">14:00</option>
                      <option value="16:30">16:30</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-summary"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Anonymised Household Summary (No Real PII)
                  </label>
                  <textarea
                    id="demo-summary"
                    rows={3}
                    value={applicantNote}
                    onChange={(e) => setApplicantNote(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
                  >
                    Submit Demo Enquiry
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
