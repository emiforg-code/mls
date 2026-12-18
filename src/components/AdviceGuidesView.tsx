import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckSquare,
  ExternalLink,
  HelpCircle,
  Link2,
  Search,
  Square,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import {
  ARTICLE_REFERENCES,
  EDITORIAL_GUIDES,
  EditorialGuide,
  GuideCategory,
  VISUAL_QA_ITEMS,
} from '../data/guidesData';
import { PropertyImage } from './PropertyImage';

const CATEGORIES: ('All' | GuideCategory)[] = [
  'All',
  'Schools & Area',
  'Landlord Requirements',
  'Deposits & Money',
  'Movers & Connections',
  'Renters’ Advice',
];

export const AdviceGuidesView: React.FC = () => {
  const {
    selectedGuideId,
    setSelectedGuideId,
    setAppArea,
    setSelectedPublicPropertyId,
  } = useNetwork();

  const [activeCategory, setActiveCategory] = useState<'All' | GuideCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [calcRentPcm, setCalcRentPcm] = useState<number>(2400);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedGuideId]);

  const activeGuide: EditorialGuide | null = useMemo(() => {
    if (!selectedGuideId) return null;
    return EDITORIAL_GUIDES.find((g) => g.id === selectedGuideId) ?? null;
  }, [selectedGuideId]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EDITORIAL_GUIDES.filter((g) => {
      if (activeCategory !== 'All' && g.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.deck.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.body.some((p) => p.toLowerCase().includes(q))
        )
      );
    });
  }, [activeCategory, searchQuery]);

  const weeklyRent = (calcRentPcm * 12) / 52;
  const annualRent = calcRentPcm * 12;
  const securityWeeks = annualRent >= 50000 ? 6 : 5;
  const holdingDepositMax = Math.round(weeklyRent);
  const securityDepositMax = Math.round(weeklyRent * securityWeeks);

  const handleRelatedAction = (
    target?: EditorialGuide['relatedActionTarget']
  ) => {
    if (!target) return;
    if (target === 'map') {
      setSelectedPublicPropertyId(null);
      setAppArea('public');
      window.setTimeout(() => {
        document
          .getElementById('neighbourhood-map-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    setAppArea(target);
  };

  const toggleChecklistStep = (guideId: string, idx: number) => {
    const key = `${guideId}:${idx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* -------------------------------------------------------------------------- */
  /* Article Reader View                                                        */
  /* -------------------------------------------------------------------------- */
  if (activeGuide) {
    const relatedGuides = EDITORIAL_GUIDES.filter(
      (g) => g.id !== activeGuide.id
    ).slice(0, 3);

    return (
      <div className="bg-[#F4F7FB]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setSelectedGuideId(null)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#163A6B] hover:text-[#102B4E] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Guides</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{activeGuide.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.updatedLabel}</span>
            </div>
          </div>

          <header className="max-w-3xl space-y-3 border-b border-blue-200/80 pb-6">
            <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#102B4E] leading-[1.08] [text-wrap:balance]">
              {activeGuide.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {activeGuide.deck}
            </p>
          </header>

          <figure className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white">
              <PropertyImage
                src={activeGuide.imageUrl}
                alt={activeGuide.imageAlt}
                className="w-full aspect-[16/9] max-h-[500px]"
              />
            </div>
            <figcaption className="text-xs font-display italic text-slate-500">
              {activeGuide.figureCaption}
            </figcaption>
          </figure>

          {/* 2-Column Editorial Reading Canvas + Margin Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
            <article className="lg:col-span-8 space-y-8 max-w-2xl">
              {activeGuide.sections.map((section, sIdx) => (
                <section key={section.heading} className="space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E]">
                    {section.heading}
                  </h2>
                  {section.body.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className={`text-sm sm:text-base text-slate-700 leading-relaxed ${
                        sIdx === 0 && pIdx === 0
                          ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:text-[#102B4E] first-letter:float-left first-letter:mr-3 first-letter:leading-none'
                          : ''
                      }`}
                    >
                      {para}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-2 border-t border-blue-100">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                        >
                          <Check className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {/* Article References */}
              <section
                aria-labelledby="article-references-heading"
                className="pt-6 border-t border-blue-200/80 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-blue-700" />
                  <h2
                    id="article-references-heading"
                    className="font-display text-2xl font-semibold text-[#102B4E]"
                  >
                    Article References &amp; UK Resources
                  </h2>
                </div>
                <div className="bg-white border border-blue-200/80 rounded-2xl divide-y divide-slate-100">
                  {(activeGuide.references ?? ARTICLE_REFERENCES).map((ref) => (
                    <a
                      key={ref.url}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-4 p-4 hover:bg-blue-50/50 transition-colors first:rounded-t-2xl last:rounded-b-2xl group"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#102B4E] group-hover:text-blue-700">
                            {ref.label}
                          </span>
                          <span className="text-xs font-mono text-blue-700 truncate">
                            {ref.url}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {ref.note}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </section>
            </article>

            {/* Right Margin: Key Facts + Interactive Checklist */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="bg-white border border-blue-200/80 rounded-2xl p-5 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Key UK Figures
                </h3>
                <dl className="divide-y divide-slate-100">
                  {activeGuide.keyFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-baseline justify-between gap-3 text-xs"
                    >
                      <dt className="text-slate-500">{fact.label}</dt>
                      <dd className="font-mono font-semibold text-[#102B4E] tabular-nums text-right">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="bg-white border border-blue-200/80 rounded-2xl p-5 space-y-3.5">
                <h3 className="font-display text-xl font-semibold text-[#102B4E]">
                  {activeGuide.checklistTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  Tick items off as you prepare your move or instruction.
                </p>
                <div className="space-y-2">
                  {activeGuide.checklist.map((item, idx) => {
                    const isChecked = Boolean(
                      checkedSteps[`${activeGuide.id}:${idx}`]
                    );
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleChecklistStep(activeGuide.id, idx)}
                        className={`w-full flex items-start gap-2.5 text-left p-2 rounded-lg text-xs transition-colors ${
                          isChecked
                            ? 'bg-blue-50/70 text-slate-500 line-through'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-[#163A6B] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>

                {activeGuide.relatedActionLabel && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRelatedAction(activeGuide.relatedActionTarget)
                    }
                    className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] transition-colors"
                  >
                    <span>{activeGuide.relatedActionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </aside>
          </div>

          {/* Further Reading */}
          <section className="pt-8 border-t border-blue-200/80 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#102B4E]">
              Continue Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedGuides.map((g) => (
                <article
                  key={g.id}
                  onClick={() => setSelectedGuideId(g.id)}
                  className="group bg-white border border-blue-100 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
                >
                  <PropertyImage
                    src={g.imageUrl}
                    alt={g.imageAlt}
                    className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {g.category} · {g.readTime}
                      </p>
                      <h3 className="font-sans text-sm font-semibold text-[#102B4E] group-hover:text-blue-700 mt-1">
                        {g.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 pt-1">
                      <span>Read article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------------------- */
  /* Guides Front Page & Visual Q&A Hub                                         */
  /* -------------------------------------------------------------------------- */
  const leadGuide = filteredGuides[0] ?? null;
  const secondaryGuides = filteredGuides.slice(1);

  return (
    <div className="bg-[#F4F7FB]">
      {/* Coastal Blue Editorial Hero */}
      <section className="bg-gradient-to-r from-[#0E2646] via-[#163A6B] to-[#1D4E89] text-white border-b border-blue-900">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-sky-200 font-semibold">
              <BookOpen className="w-4 h-4" />
              <span>mols.network Editorial · UK Renting &amp; Landlord Desk</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-medium text-white leading-[1.08] [text-wrap:balance]">
              Practical guides for UK renters, families &amp; landlords
            </h1>
            <p className="text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
              Clear answers on school catchment networks, statutory deposit
              caps, removals &amp; utilities connections, and full landlord
              safety compliance under England’s latest rules.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-blue-300/30 shadow-lg">
              <PropertyImage
                src="/assets/aistudio/blue_white_3eb84329.jpeg"
                alt="Warm sunlit London period sitting room with sash window"
                className="w-full aspect-[4/3] max-h-[290px]"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Interactive Filter Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-blue-100/80 rounded-lg max-w-full overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#163A6B] text-white shadow-sm'
                      : 'text-[#163A6B] hover:bg-white/60'
                  }`}
                >
                  {cat === 'All' ? 'All Guides' : cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search schools, deposits, EICR, movers..."
              aria-label="Search renting and landlord guides"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-blue-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A6B]"
            />
          </div>
        </div>

        {/* Featured Lead Story + Articles Grid */}
        {filteredGuides.length === 0 ? (
          <div className="bg-white border border-blue-200 rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-2xl font-semibold text-[#102B4E]">
              No matching guides found
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
            >
              Show All Guides
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {leadGuide && (
              <article
                onClick={() => setSelectedGuideId(leadGuide.id)}
                className="group bg-white border border-blue-200/80 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-7 overflow-hidden bg-slate-100">
                  <PropertyImage
                    src={leadGuide.imageUrl}
                    alt={leadGuide.imageAlt}
                    className="w-full h-64 sm:h-80 lg:h-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">
                        {leadGuide.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{leadGuide.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadGuide.updatedLabel}</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] group-hover:text-blue-700 leading-tight [text-wrap:balance]">
                      {leadGuide.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {leadGuide.deck}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {leadGuide.checklist.length} action steps inside
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163A6B]">
                      <span>Read Full Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {secondaryGuides.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {secondaryGuides.map((guide) => (
                  <article
                    key={guide.id}
                    onClick={() => setSelectedGuideId(guide.id)}
                    className="group bg-white border border-blue-100 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="overflow-hidden bg-slate-100">
                      <PropertyImage
                        src={guide.imageUrl}
                        alt={guide.imageAlt}
                        className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-blue-700">
                            {guide.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{guide.readTime}</span>
                        </div>
                        <h3 className="font-display text-xl font-semibold text-[#102B4E] group-hover:text-blue-700 leading-snug">
                          {guide.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {guide.deck}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#163A6B]">
                        <span>Open Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive UK Statutory Deposit Calculator */}
        <section className="bg-white border border-blue-200 rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Calculator className="w-4 h-4" />
              <span>Tenant Fees Act 2019 Calculator</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E]">
              Check maximum legal holding &amp; security deposits
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Enter any monthly rent (£ PCM) to see the exact statutory ceiling
              your landlord or letting agent may request in England.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label
                htmlFor="deposit-calc-rent"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Monthly Rent (£ PCM)
              </label>
              <input
                id="deposit-calc-rent"
                type="number"
                min={300}
                step={50}
                value={calcRentPcm}
                onChange={(e) =>
                  setCalcRentPcm(Math.max(300, Number(e.target.value) || 0))
                }
                className="w-full px-3 py-2.5 text-sm font-mono border border-blue-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#163A6B]"
              />
            </div>

            <div className="bg-[#F4F7FB] border border-blue-100 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">
                Max Holding Deposit (1 wk)
              </p>
              <p className="font-mono text-xl font-semibold text-[#102B4E] tabular-nums mt-0.5">
                £{holdingDepositMax.toLocaleString('en-GB')}
              </p>
            </div>

            <div className="bg-[#F4F7FB] border border-blue-100 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">
                Max Security ({securityWeeks} wks)
              </p>
              <p className="font-mono text-xl font-semibold text-[#163A6B] tabular-nums mt-0.5">
                £{securityDepositMax.toLocaleString('en-GB')}
              </p>
            </div>
          </div>
        </section>

        {/* Visual Q&A Explainer Grid (Images Answering Key Questions) */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <HelpCircle className="w-4 h-4" />
                <span>Visual Q&amp;A Desk</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] mt-1">
                Common questions answered clearly
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAppArea('regulations')}
              className="text-xs font-semibold text-[#163A6B] hover:underline inline-flex items-center gap-1"
            >
              <span>Full Renters’ Rights Act FAQ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {VISUAL_QA_ITEMS.map((qa) => (
              <article
                key={qa.id}
                onClick={() => setSelectedGuideId(qa.guideId)}
                className="group bg-white border border-blue-100 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative overflow-hidden bg-slate-100">
                  <PropertyImage
                    src={qa.imageUrl}
                    alt={qa.imageAlt}
                    className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2444]/85 via-transparent to-transparent" />
                  <p className="absolute bottom-3 left-4 right-4 text-xs font-semibold text-white">
                    {qa.topic}
                  </p>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <h3 className="font-sans text-sm sm:text-base font-semibold text-[#102B4E] group-hover:text-blue-700 leading-snug">
                      {qa.question}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {qa.shortAnswer}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#163A6B] pt-1">
                    <span>Read step-by-step guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Article Reference Directory */}
        <section
          aria-labelledby="guides-reference-directory-heading"
          className="bg-white border border-blue-200/80 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-blue-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <Link2 className="w-4 h-4" />
                <span>Article Reference</span>
              </div>
              <h2
                id="guides-reference-directory-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] mt-1"
              >
                UK Lettings, Schools &amp; Partner Reference Links
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              External portals, school catchment references, and partner agencies
              cited across our UK renting and landlord guides.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {ARTICLE_REFERENCES.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-[#F4F7FB] border border-blue-100 hover:border-blue-300 hover:bg-blue-50/60 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#102B4E] group-hover:text-blue-700">
                      {ref.label}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ref.note}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-blue-700 truncate">
                  {ref.url}
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
