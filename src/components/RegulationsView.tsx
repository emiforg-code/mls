import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Ban,
  CalendarClock,
  ChevronDown,
  FileText,
  HelpCircle,
  Home,
  PawPrint,
  PoundSterling,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { PropertyImage } from './PropertyImage';
import {
  FAQ_CATEGORIES,
  FaqCategory,
  UK_TENANCY_FAQS,
} from '../data/ukTenancyFaqData';

interface RegulationCard {
  id: string;
  title: string;
  badge: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const REGULATIONS: RegulationCard[] = [
  {
    id: 'periodic',
    title: 'No Minimum Term — Periodic From Day One',
    badge: 'No Fixed-Term Lock-In',
    summary:
      'Fixed-term Assured Shorthold Tenancies (6-month or 12-month lock-ins) are abolished in England. All new private residential tenancies start as rolling Assured Periodic Tenancies with no statutory minimum term.',
    icon: CalendarClock,
    accentClass: 'bg-blue-50 text-blue-700',
  },
  {
    id: 'notice',
    title: 'Tenant 2-Month Notice Flexibility',
    badge: 'Flexible Exit',
    summary:
      'Tenants can end a periodic tenancy at any time by giving at least 2 months’ written notice aligned to the end of a rent period—without penalty or waiting for a fixed term to expire.',
    icon: FileText,
    accentClass: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'section21',
    title: 'Section 21 (“No-Fault”) Evictions Abolished',
    badge: 'Section 8 Grounds Only',
    summary:
      'Landlords can no longer serve Section 21 no-fault eviction notices. Possession can only be sought using legally defined Section 8 grounds (such as selling, moving in after the initial 12-month protected period, or serious breach).',
    icon: ShieldCheck,
    accentClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'bidding',
    title: 'Ban on Rental Bidding Wars (£7,500 pcm Cap)',
    badge: 'Transparent Advertised Rent',
    summary:
      'Listings must state a clear, specific asking rent (capped at £7,500 pcm / £90,000 per year on mols.network to remain within Assured Periodic Tenancy rules). Landlords and agents cannot invite or accept offers above advertised rent.',
    icon: Ban,
    accentClass: 'bg-indigo-50 text-indigo-700',
  },
  {
    id: 'rent-increase',
    title: 'Once-a-Year Rent Review (Section 13)',
    badge: 'Fair Market Cap',
    summary:
      'Rent may only be increased once per 12 months via a statutory Section 13 notice giving at least 2 months’ notice, and tenants retain the right to challenge above-market rises at the First-tier Tribunal.',
    icon: PoundSterling,
    accentClass: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'pets-standards',
    title: 'Pets Consent, Advance Rent & Deposit Caps',
    badge: 'Tenant & Property Standards',
    summary:
      'Tenants have the right to request a pet (cannot be unreasonably refused). Security deposits are capped at 5 weeks’ rent under £50,000/yr (6 weeks’ at £50,000+/yr), holding deposits at 1 week, and advance rent at 1 month.',
    icon: PawPrint,
    accentClass: 'bg-violet-50 text-violet-700',
  },
];

export const RegulationsView: React.FC = () => {
  const { setAppArea, openGuideArticle } = useNetwork();
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    'faq-1',
    'faq-2',
    'faq-5',
  ]);
  const [faqCategory, setFaqCategory] = useState<'All' | FaqCategory>('All');
  const [faqQuery, setFaqQuery] = useState('');

  const filteredFaqs = UK_TENANCY_FAQS.filter((item) => {
    if (faqCategory !== 'All' && item.category !== faqCategory) return false;
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToFaq = () => {
    document
      .getElementById('renters-act-faq')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#F4F7FB]">
      {/* Coastal Blue Regulations Hero */}
      <section className="bg-gradient-to-r from-[#0E2646] via-[#163A6B] to-[#1D4E89] text-white border-b border-blue-900">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-sky-200 font-semibold">
              <Scale className="w-4 h-4" />
              <span>UK Private Lettings Compliance · Renters’ Rights Act</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-medium text-white leading-tight [text-wrap:balance]">
              Assured Periodic Tenancies: No Minimum Term &amp; Tenant Protections
            </h1>
            <p className="text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
              Every residential listing on <strong>mols.network</strong> follows
              England’s Renters’ Rights Act framework—meaning{' '}
              <strong>no 6-month or 12-month minimum term lock-ins</strong>,
              transparent advertised rents, and clear statutory protections for
              both tenants and landlords.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setAppArea('public')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102B4E] bg-white rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Browse Compliant Homes</span>
              </button>
              <button
                type="button"
                onClick={scrollToFaq}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-500/25 border border-sky-300/40 rounded-lg hover:bg-sky-500/35 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Jump to FAQ</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openGuideArticle('landlord-requirements')}
                className="text-xs font-semibold text-sky-200 hover:text-white underline underline-offset-4 px-1"
              >
                Landlord Checklist →
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-blue-300/30 shadow-lg">
              <PropertyImage
                src="/assets/aistudio/townhouse_72c858ee.jpeg"
                alt="Period London townhouse library and marble fireplace"
                className="w-full aspect-[4/3] max-h-[300px]"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Core Regulation Cards */}
        <section className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Key Statutory Rules
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] mt-1">
              How residential lettings operate under the Renters’ Rights Act
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {REGULATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-blue-200/80 rounded-2xl p-5 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${item.accentClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-sans text-base font-semibold text-[#102B4E]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Photo-Illustrated Explainers Linking to Deeper Guides */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Visual Guides
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#102B4E] mt-0.5">
                Practical explanations for your move &amp; tenancy
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openGuideArticle(null)}
              className="text-xs font-semibold text-[#163A6B] hover:underline inline-flex items-center gap-1"
            >
              <span>All Renting Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                guideId: 'landlord-requirements',
                title: 'Landlord Certificates: Gas (CP12), EICR & EPC',
                caption: 'Mandatory safety checks and licensing required prior to handover.',
                img: '/assets/aistudio/kensngton_house_e94e1ad6.jpeg',
                alt: 'Kensington drawing room with Crittall steel garden doors',
              },
              {
                guideId: 'deposits-and-inventory',
                title: '5-Week Deposit Cap & Inventory Reports',
                caption: 'How TDS, DPS, and check-in evidence protect fair deposit returns.',
                img: '/assets/aistudio/flat_5d38fa5f.jpeg',
                alt: 'Open-plan cream reception room with bespoke sofas and dining table',
              },
              {
                guideId: 'winter-care-and-gardens',
                title: 'Pet Requests, Gardens & Awaab’s Law Care',
                caption: 'Reasonable pet consent, damp deadlines, and garden upkeep rules.',
                img: '/assets/aistudio/garden_house_cf3a39b4.jpeg',
                alt: 'White columned garden veranda overlooking manicured courtyard lawn',
              },
            ].map((card) => (
              <article
                key={card.guideId}
                onClick={() => openGuideArticle(card.guideId)}
                className="group bg-white border border-blue-200/80 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-400 hover:shadow-md transition-all flex flex-col"
              >
                <PropertyImage
                  src={card.img}
                  alt={card.alt}
                  className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#102B4E] group-hover:text-blue-700">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {card.caption}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#163A6B]">
                    <span>Read guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom Regulations-to-FAQ Link Banner */}
        <section className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0E2646] text-white flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-sans text-sm font-semibold text-[#102B4E]">
                Need quick answers on periodic tenancies or notice periods?
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Read the Renters’ Rights Act Frequently Asked Questions below or
                review official guidance on GOV.UK.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#renters-act-faq"
              onClick={(e) => {
                e.preventDefault();
                scrollToFaq();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] transition-colors"
            >
              <span>Go to FAQ</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.gov.uk/government/publications/guide-to-the-renters-rights-act"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-[#163A6B] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <span>GOV.UK Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Frequently Asked Questions (FAQ) Section with Schema.org FAQPage SEO */}
        <section
          id="renters-act-faq"
          aria-labelledby="faq-section-heading"
          className="bg-white border border-blue-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-blue-100">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Frequently Asked Questions ({UK_TENANCY_FAQS.length} UK Topics)
              </p>
              <h2
                id="faq-section-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] mt-0.5"
              >
                UK Tenancy &amp; Renters’ Rights Act FAQ
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setOpenFaqIds(
                  openFaqIds.length === UK_TENANCY_FAQS.length
                    ? []
                    : UK_TENANCY_FAQS.map((f) => f.id)
                )
              }
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              {openFaqIds.length === UK_TENANCY_FAQS.length
                ? 'Collapse All'
                : 'Expand All'}
            </button>
          </div>

          {/* Search & Topic Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              {FAQ_CATEGORIES.map((cat) => {
                const active = faqCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFaqCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#163A6B] text-white border-[#163A6B]'
                        : 'bg-blue-50/70 text-[#163A6B] border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative sm:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search UK tenancy FAQ"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search deposits, pets, notice..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-blue-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-600">
              No matching tenancy questions found.{' '}
              <button
                type="button"
                onClick={() => {
                  setFaqCategory('All');
                  setFaqQuery('');
                }}
                className="font-semibold text-blue-700 hover:underline"
              >
                Reset FAQ filter
              </button>
            </div>
          ) : (
            <div className="divide-y divide-blue-100">
              {filteredFaqs.map((faq) => {
                const isOpen =
                  faqQuery.trim().length > 0 || openFaqIds.includes(faq.id);
                return (
                  <article
                    key={faq.id}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleFaq(faq.id)}
                        className="w-full flex items-start justify-between gap-4 text-left py-1 group"
                      >
                        <div className="space-y-0.5">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                            {faq.category}
                          </span>
                          <span className="block font-sans text-sm sm:text-base font-semibold text-[#102B4E] group-hover:text-blue-700 transition-colors">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-blue-700 shrink-0 mt-3 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                        {faq.answer}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <p className="pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            Informational summary only (not formal legal advice). England
            private residential tenancies only; Scotland, Wales, and Northern
            Ireland operate separate statutory tenancy legislation.
          </p>
        </section>
      </div>
    </div>
  );
};
