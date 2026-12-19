import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { AgentId, PropertyListing, PropertyType, SharingScope } from '../types';
import { CommissionSplitSelector } from './CommissionSplitBar';
import { PropertyImage } from './PropertyImage';
import {
  HeroSplitListingVisual,
  SplitMathsShowcase,
} from './SplitMathsShowcase';
import {
  calculateAnnualisedCommissionEstimate,
  formatCurrencyPcm,
} from '../utils/format';
import {
  clampAdvertisedRentPcm,
  getStatutoryDepositCapWeeks,
  MAX_ADVERTISED_RENT_PCM,
} from '../utils/tenancyLaws';

const SAMPLE_PHOTOS: Record<PropertyType, string> = {
  Apartment: '/src/assets/images/prop_kensington_apartment_1796307180008.jpg',
  House: '/src/assets/images/prop_clapham_house_1796307178861.jpg',
  Flat: '/src/assets/images/prop_canary_wharf_flat_1796307178849.jpg',
  Maisonette: '/src/assets/images/prop_islington_maisonette_1796307179556.jpg',
  Studio: '/src/assets/images/prop_shoreditch_studio_1796307178813.jpg',
};

export const LandlordsPortal: React.FC = () => {
  const {
    agents,
    addProperty,
    setAppArea,
    setActiveAgentId,
    setAgentSection,
    setSelectedPublicPropertyId,
    openGuideArticle,
    firebaseUser,
    authLoading,
    authError,
    registeredAgency,
    signInWithGoogle,
    signOutAgent,
    registerAgency,
  } = useNetwork();

  // Landlord Quick Account Registration State (when signed in without an account)
  const [landlordFullName, setLandlordFullName] = useState(
    firebaseUser?.displayName ?? ''
  );
  const [landlordPortfolioName, setLandlordPortfolioName] = useState('');
  const [landlordRegion, setLandlordRegion] = useState('London');
  const [landlordEmail, setLandlordEmail] = useState(
    firebaseUser?.email ?? ''
  );
  const [landlordPhone, setLandlordPhone] = useState('');
  const [landlordCharterOk, setLandlordCharterOk] = useState(false);
  const [landlordRegBusy, setLandlordRegBusy] = useState(false);
  const [landlordRegError, setLandlordRegError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      setLandlordFullName((prev) => prev || firebaseUser.displayName || '');
      setLandlordEmail((prev) => prev || firebaseUser.email || '');
    }
  }, [firebaseUser]);

  // Landlord Property Instruction Form State
  const [leadAgentId, setLeadAgentId] = useState<AgentId>('agent-a');
  const [propertyType, setPropertyType] = useState<PropertyType>('Apartment');
  const [area, setArea] = useState('Chelsea');
  const [city, setCity] = useState('London');
  const [postcode, setPostcode] = useState('SW3 4LY');
  const [bedrooms, setBedrooms] = useState(2);
  const [rentPcm, setRentPcm] = useState(3200);
  const [furnishing, setFurnishing] =
    useState<PropertyListing['furnishing']>('Furnished');
  const [sharingScope, setSharingScope] =
    useState<SharingScope>('Open Network');
  const [partnerCommissionPct, setPartnerCommissionPct] = useState(50);
  const [createdProp, setCreatedProp] = useState<PropertyListing | null>(null);
  const [instructionError, setInstructionError] = useState<string | null>(null);

  const listingAgentPct = 100 - partnerCommissionPct;

  const handleLandlordRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLandlordRegError(null);

    const resolvedName =
      landlordFullName.trim() || firebaseUser?.displayName?.trim() || '';
    const resolvedEmail =
      landlordEmail.trim() || firebaseUser?.email?.trim() || '';

    if (resolvedName.length < 2) {
      setLandlordRegError(
        'Please enter your full legal name (minimum 2 characters).'
      );
      return;
    }

    if (landlordRegion.trim().length < 2) {
      setLandlordRegError('Please enter a valid UK City / Borough.');
      return;
    }

    if (resolvedEmail.length < 5 || !resolvedEmail.includes('@')) {
      setLandlordRegError('Please enter a valid email address.');
      return;
    }

    if (landlordPhone.trim().length < 6) {
      setLandlordRegError(
        'Please enter a valid telephone number (at least 6 characters).'
      );
      return;
    }

    if (!landlordCharterOk) {
      setLandlordRegError(
        'Please confirm the statutory landlord compliance declaration before creating your account.'
      );
      return;
    }

    setLandlordRegBusy(true);
    const portfolioLabel =
      landlordPortfolioName.trim() ||
      `${landlordFullName.trim() || 'Private'} Residential Portfolio`;

    const res = await registerAgency({
      agencyName: portfolioLabel,
      legalEntityName: portfolioLabel,
      agentName:
        landlordFullName.trim() || firebaseUser?.displayName || 'UK Landlord',
      roleTitle: 'Private Residential Landlord',
      jurisdictionType: 'UK',
      accountRole: 'landlord',
      countryCode: 'GB',
      countryName: 'United Kingdom',
      region: landlordRegion.trim() || 'London',
      postcodeCoverage: 'Private Landlord Portfolio',
      companyRegNumber: 'Private Landlord',
      redressScheme: 'Private Residential Landlord (Statutory Direct)',
      redressNumber: '',
      cmpScheme: '',
      cmpNumber: '',
      icoNumber: '',
      internationalLicenseNo: '',
      hasUkRegulatedBranch: false,
      defaultSplitListing: 50,
      bio: 'Verified UK Residential Landlord instructing UK-regulated lead letting agencies on mols.network.',
      contactEmail: landlordEmail.trim() || firebaseUser?.email || '',
      contactPhone: landlordPhone.trim() || '+44 20 0000 0000',
      registeredOfficeAddress: 'Confidential Landlord Record — UK GDPR Protected',
      complianceOfficerName:
        landlordFullName.trim() || firebaseUser?.displayName || 'Landlord',
      landlordCharterAccepted: true,
      rentersActAccepted: true,
      gdprAmlAccepted: true,
      amlChecksConfirmed: true,
    });
    setLandlordRegBusy(false);

    if (!res.ok) {
      setLandlordRegError(res.error ?? 'Could not save landlord profile.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstructionError(null);
    const otherPartners = (Object.keys(agents) as AgentId[]).filter(
      (id) => id !== leadAgentId
    );
    const leadAgency = agents[leadAgentId] ?? Object.values(agents)[0];
    try {
      const created = await addProperty({
        title: `Landlord ${propertyType} in ${area}`,
        addressLine: `Private Residence, ${area}`,
        area,
        city,
        postcode,
        propertyType,
        bedrooms: propertyType === 'Studio' ? 0 : bedrooms,
        bathrooms: bedrooms >= 3 ? 2 : 1,
        rentPcm: clampAdvertisedRentPcm(rentPcm),
        depositWeeks: getStatutoryDepositCapWeeks(clampAdvertisedRentPcm(rentPcm)),
        furnishing,
        epcRating: 'B',
        councilTaxBand: 'Band E',
        availableFrom: 'Available Now',
        imageUrl: SAMPLE_PHOTOS[propertyType],
        description: `Submitted via the Landlord Portal. Managed exclusively by the appointed lead agency with ${partnerCommissionPct}% partner commission offered.`,
        features: [
          'Single agency landlord instruction',
          'Protected landlord contact details',
          'Vetted UK tenant referencing',
          `${partnerCommissionPct}% partner commission offered`,
        ],
        listingAgentId: leadAgency.id,
        sharingScope,
        selectedPartnerIds: otherPartners,
        sharingPermissionGranted: sharingScope !== 'Private',
        proposedSplitListing: listingAgentPct,
        proposedSplitIntroducing: partnerCommissionPct,
        publicListed: true,
        landlordProtectedNote:
          'Landlord Instruction via Landlord Portal (Sole contact held by appointed lead agency).',
      });
      setCreatedProp(created);
    } catch (err) {
      setInstructionError(
        err instanceof Error
          ? err.message
          : 'Could not submit property instruction.'
      );
    }
  };

  return (
    <div className="bg-white text-black">
      {/* Separated White + HEX #1D70B8 Landlord Hero & Free Offer */}
      <section className="bg-white border-b-4 border-[#1D70B8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-bold tracking-wider uppercase text-[#1D70B8]">
              Landlord Portal · Free Onboarding · Units Priority
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-black leading-[1.1] [text-wrap:balance]">
              Register for free. Instruct one agency and work on an agreed
              commission split.
            </h1>
            <p className="text-lg sm:text-xl text-black leading-relaxed max-w-2xl">
              Instead of signing multiple-agency contracts or answering dozens
              of cold calls, you keep <strong>one UK-regulated lead agent</strong>{' '}
              for keys, referencing, and contracts—while vetted partner agencies
              introduce qualified tenants under your agreed commission split.
            </p>

            {/* Clear Landlord Onboarding & Units Priority Offer Box */}
            <div className="bg-[#F3F8FD] border-2 border-black p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D70B8]">
                  Free Onboarding · Agreed Split · Units Priority
                </p>
                <p className="text-lg sm:text-xl font-bold text-black">
                  Register for Free — Work Upon Agreed Split
                </p>
                <p className="text-sm sm:text-base text-black leading-relaxed max-w-xl">
                  Free registration and onboarding with zero upfront fee. Each
                  property unit gets first-to-list priority so duplicate copies
                  are blocked, and collaboration works strictly on your agreed
                  commission split.
                </p>
              </div>
              <div className="shrink-0 bg-[#FFDD00] text-black px-5 py-3 border-2 border-black text-center">
                <p className="font-mono text-xl font-bold">Free Onboarding</p>
                <p className="text-xs font-bold uppercase">
                  Units Priority · Agreed Split
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-base font-bold text-black">
              <span className="inline-flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#1D70B8]" />
                <span>Private Contact Details</span>
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#1D70B8]" />
                <span>Assured Periodic Tenancy Compliant</span>
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#1D70B8]" />
                <span>2-Minute Setup</span>
              </span>
            </div>
          </div>

          {/* Separated Landlord Login Card (White + #1D70B8 + Large Black Fonts) */}
          <div className="lg:col-span-5 bg-white border-2 border-black shadow-[6px_6px_0_0_#1D70B8] p-6 sm:p-7 space-y-5">
            <div className="border-b-2 border-[#1D70B8] pb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D70B8]">
                  Free Onboarding · Agreed Split
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-black mt-0.5">
                  Landlord Sign In
                </h2>
              </div>
              <Building2 className="w-7 h-7 text-[#1D70B8] shrink-0" />
            </div>

            {!firebaseUser ? (
              <div className="space-y-4">
                <p className="text-base sm:text-lg text-black leading-relaxed">
                  Register for free as a <strong>Landlord</strong> to complete
                  free onboarding, instruct a single UK lead agency, and
                  collaborate on an agreed commission split.
                </p>

                <ul className="space-y-2 text-sm sm:text-base text-black border-y border-slate-200 py-3.5">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-[#1D70B8] shrink-0 mt-0.5" />
                    <span>
                      <strong>Free registration &amp; onboarding</strong> — get
                      started with zero upfront cost
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-[#1D70B8] shrink-0 mt-0.5" />
                    <span>
                      <strong>Work upon agreed split</strong> — clear partner
                      commission agreed upfront
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-[#1D70B8] shrink-0 mt-0.5" />
                    <span>
                      <strong>Units priority</strong> — first unit uploaded
                      keeps priority with no duplicates
                    </span>
                  </li>
                </ul>

                {authError && (
                  <div className="p-3.5 border-2 border-black bg-[#FFDD00] text-black text-sm font-bold">
                    {authError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-lg font-bold text-white bg-[#1D70B8] hover:bg-[#155894] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <LogIn className="w-5 h-5" />
                  <span>
                    {authLoading
                      ? 'Connecting to Google...'
                      : 'Register Free as Landlord with Google'}
                  </span>
                </button>

                <div className="pt-3 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-sm text-black">
                  <span className="font-medium">
                    Are you an Agent or Property Manager?
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppArea('agent')}
                    className="font-bold text-[#1D70B8] underline underline-offset-4 hover:text-black"
                  >
                    Go to Agent Portal Login →
                  </button>
                </div>
              </div>
            ) : registeredAgency ? (
              <div className="space-y-4">
                <div className="p-4 border-2 border-[#1D70B8] bg-[#F3F8FD] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1D70B8]">
                      Verified Landlord / Partner Account
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-bold text-white bg-[#1D70B8]">
                      {registeredAgency.status}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-black">
                    {registeredAgency.agencyName}
                  </p>
                  <p className="text-base text-black font-mono">
                    {registeredAgency.code} · {firebaseUser.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAgentId(registeredAgency.id);
                      setAppArea('agent');
                      setAgentSection('profile');
                    }}
                    className="px-5 py-3 text-base font-bold text-white bg-[#1D70B8] hover:bg-[#155894]"
                  >
                    View Saved Account →
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutAgent()}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-base font-bold text-black bg-white border-2 border-black hover:bg-slate-100"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLandlordRegister} className="space-y-3.5">
                <p className="text-base text-black font-medium">
                  Signed in as <strong>{firebaseUser.email}</strong>. Save your
                  free private Landlord account below:
                </p>

                <div>
                  <label className="block text-sm font-bold text-black mb-1">
                    Landlord Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={landlordFullName}
                    onChange={(e) => setLandlordFullName(e.target.value)}
                    placeholder="e.g. Full Legal Name"
                    className="w-full px-3.5 py-2.5 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-black mb-1">
                      Portfolio / Property Name
                    </label>
                    <input
                      type="text"
                      value={landlordPortfolioName}
                      onChange={(e) => setLandlordPortfolioName(e.target.value)}
                      placeholder="e.g. Chelsea Lettings Portfolio"
                      className="w-full px-3.5 py-2.5 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-black mb-1">
                      UK City / Borough *
                    </label>
                    <input
                      type="text"
                      required
                      value={landlordRegion}
                      onChange={(e) => setLandlordRegion(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-black mb-1">
                      Private Email (Confidential) *
                    </label>
                    <input
                      type="email"
                      required
                      value={landlordEmail}
                      onChange={(e) => setLandlordEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-black mb-1">
                      Private Phone (Confidential) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={landlordPhone}
                      onChange={(e) => setLandlordPhone(e.target.value)}
                      placeholder="+44 7700 900000"
                      className="w-full px-3.5 py-2.5 text-base text-black border-2 border-black bg-white font-mono focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-sm text-black cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={landlordCharterOk}
                    onChange={(e) => setLandlordCharterOk(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#1D70B8]"
                  />
                  <span>
                    I confirm UK Renters’ Rights Act (Assured Periodic Tenancy,
                    £7,500 pcm max) and Tenant Fees Act 2019 deposit rules apply
                    and understand my private details are held confidentially.
                  </span>
                </label>

                {landlordRegError && (
                  <p className="text-sm font-bold text-black bg-[#FFDD00] border-2 border-black p-2.5">
                    {landlordRegError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={landlordRegBusy}
                    className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-white bg-[#1D70B8] hover:bg-[#155894] disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      {landlordRegBusy
                        ? 'Saving Landlord Account...'
                        : 'Save Free Landlord Account'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutAgent()}
                    className="px-4 py-3 text-sm font-bold text-black border-2 border-black hover:bg-slate-100"
                  >
                    Sign Out
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Ease of Use: 3 Simple Steps + The Landlord Offer Explained */}
      <section className="bg-[#F3F8FD] border-b-2 border-black">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-12 space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-sm font-bold uppercase tracking-wider text-[#1D70B8]">
              Free Onboarding · Units Priority · Agreed Split
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-black [text-wrap:balance]">
              How easy it is to let your home across the network
            </h2>
            <p className="text-base sm:text-lg text-black leading-relaxed">
              Register for free, keep one trusted managing agency, and work upon
              an agreed commission split with protected unit priority.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01.',
                title: 'Register for Free (Free Onboarding)',
                summary:
                  'Sign in with Google and complete free onboarding in seconds with zero upfront joining cost.',
              },
              {
                step: '02.',
                title: 'Lock In Your Units Priority',
                summary:
                  'Submit your property once—the first listing uploaded for a unit keeps priority while duplicate uploads are blocked.',
              },
              {
                step: '03.',
                title: 'Work Upon Agreed Split',
                summary:
                  'Set your partner commission split upfront, appoint one UK-regulated agency, and keep personal contacts private.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white border-2 border-black p-6 space-y-2.5"
              >
                <p className="font-mono text-xl font-bold text-[#1D70B8] tabular-nums">
                  {item.step}
                </p>
                <h3 className="text-xl font-bold text-black">{item.title}</h3>
                <p className="text-base text-black leading-relaxed">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>

          {/* PropSplit-style Clear "What a split is actually worth" Interactive Breakdown */}
          <SplitMathsShowcase
            selectedListingPercent={listingAgentPct}
            onSelectListingPercent={(nextListing) =>
              setPartnerCommissionPct(100 - nextListing)
            }
            eyebrow="Agreed Commission Split · 0% Platform Cut"
            heading="See how simple the split is"
          />

          {/* Landlord Offer Table + Live Property Share Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 bg-white border-2 border-black p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b-2 border-slate-200 pb-3">
                <h3 className="font-display text-2xl font-bold text-black">
                  Why landlords register on mols.network
                </h3>
                <FileCheck2 className="w-6 h-6 text-[#1D70B8] shrink-0" />
              </div>
              <div className="divide-y divide-slate-200 text-base text-black">
                <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <span className="font-bold">Registration &amp; Onboarding</span>
                  <span className="font-mono font-bold text-[#1D70B8]">
                    Free Registration &amp; Free Onboarding
                  </span>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <span className="font-bold">Commercial Terms</span>
                  <span>Work Upon Agreed Commission Split</span>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <span className="font-bold">Units Priority</span>
                  <span>
                    First-to-list priority per unit (repeated listings blocked)
                  </span>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <span className="font-bold">Tenancy &amp; Deposit Rules</span>
                  <span>
                    Assured Periodic Tenancy · 5-Week Statutory Deposit Cap
                  </span>
                </div>
                <div className="pt-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <span className="font-bold">Landlord Contact Privacy</span>
                  <span>Zero public exposure of phone, email, or name</span>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="#landlord-instruction-form"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-bold text-black bg-[#FFDD00] hover:bg-yellow-300 border-2 border-black transition-colors"
                >
                  <span>Register &amp; Submit Unit Below</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroSplitListingVisual
                listingPercent={listingAgentPct}
                rentPcm={rentPcm}
                onSelectListingPercent={(nextListing) =>
                  setPartnerCommissionPct(100 - nextListing)
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Landlord Content */}
      <section
        id="landlord-instruction-form"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: 3 Core Landlord Benefits */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border-2 border-black p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-3xl font-bold text-black">
              What stays protected for you
            </h2>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="w-11 h-11 bg-[#1D70B8] text-white inline-flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-black">
                    One Agent Holds Your Mandate
                  </h3>
                  <p className="text-base text-black mt-1 leading-relaxed">
                    Your chosen UK agency handles inventory, referencing,
                    deposit registration, and Assured Periodic Tenancy agreements.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-11 h-11 bg-[#1D70B8] text-white inline-flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-black">
                    Clear Partner Commission Offered
                  </h3>
                  <p className="text-base text-black mt-1 leading-relaxed">
                    Every listing carries an explicit co-broking split so
                    introducing agencies collaborate instantly with zero extra
                    fees to you.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-11 h-11 bg-[#1D70B8] text-white inline-flex items-center justify-center shrink-0">
                  <Lock className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-black">
                    Zero Landlord Contact Exposure
                  </h3>
                  <p className="text-base text-black mt-1 leading-relaxed">
                    Your phone number, email, and personal identity are never
                    shared with partner agencies or published online.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Landlord Property Instruction Form */}
        <div className="lg:col-span-7 bg-white border-2 border-black p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-sm font-bold text-[#1D70B8] uppercase tracking-wider">
              Free Onboarding · Units Priority · Takes 2 Minutes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-black mt-1">
              Offer your rental listing &amp; set agreed split
            </h2>
          </div>

          {createdProp ? (
            <div className="bg-[#F3F8FD] border-2 border-[#1D70B8] p-6 space-y-4">
              <div className="w-11 h-11 bg-[#1D70B8] text-white flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-black">
                  Listing Instruction Created · {createdProp.reference}
                </h3>
                <p className="text-base sm:text-lg text-black mt-2 leading-relaxed">
                  Your {createdProp.propertyType.toLowerCase()} in{' '}
                  <strong>{createdProp.area}</strong> (
                  <span className="font-mono font-bold">
                    {formatCurrencyPcm(createdProp.rentPcm)}
                  </span>
                  ) has been assigned to{' '}
                  <strong>
                    {firebaseUser
                      ? agents[createdProp.listingAgentId]?.agencyName ??
                        'Lead UK Agency'
                      : 'your appointed UK Lead Agency (name visible after sign-in)'}
                  </strong>{' '}
                  offering{' '}
                  <strong className="text-[#1D70B8]">
                    {createdProp.proposedSplitIntroducing}% partner commission
                  </strong>{' '}
                  ({createdProp.sharingScope}).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPublicPropertyId(createdProp.id);
                    setAppArea('public');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-white bg-[#1D70B8] hover:bg-[#155894]"
                >
                  <span>View on Public Website</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAgentId(createdProp.listingAgentId);
                    setAppArea('agent');
                    setAgentSection('my-listings');
                  }}
                  className="px-5 py-3 text-base font-bold text-black bg-white border-2 border-black hover:bg-slate-100"
                >
                  {firebaseUser
                    ? `Open in ${agents[createdProp.listingAgentId]?.code ?? 'Agency'} Portal`
                    : 'Open Agent Portal'}
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedProp(null)}
                  className="px-4 py-3 text-base font-bold text-[#1D70B8] underline underline-offset-4 hover:text-black"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="p-4 bg-[#F3F8FD] border-2 border-[#1D70B8] text-base text-black font-medium">
                Statutory Compliance Notice: Do not include personal landlord
                phone numbers or email addresses in public property notes.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-base font-bold text-black mb-1.5">
                    Choose Your Lead UK Listing Agency
                  </label>
                  <select
                    value={leadAgentId}
                    onChange={(e) => setLeadAgentId(e.target.value as AgentId)}
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                  >
                    {(Object.keys(agents) as AgentId[])
                      .filter((id) => agents[id].canListUkDirectly !== false)
                      .map((id, idx) => (
                        <option key={id} value={id}>
                          {firebaseUser
                            ? `${agents[id].agencyName} (${agents[id].code}) — ${agents[id].region}`
                            : `Verified UK Lead Agency #${idx + 1} — ${agents[id].region} (${agents[id].postcodeCoverage}) · Sign in to view name`}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-base font-bold text-black mb-1.5">
                    Property Type
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) =>
                      setPropertyType(e.target.value as PropertyType)
                    }
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Flat">Flat</option>
                    <option value="Maisonette">Maisonette</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-base font-bold text-black mb-1.5">
                    Target Monthly Rent (£ PCM · Max £7,500)
                  </label>
                  <input
                    type="number"
                    min={600}
                    max={MAX_ADVERTISED_RENT_PCM}
                    step={50}
                    value={rentPcm}
                    onChange={(e) =>
                      setRentPcm(
                        Math.min(Number(e.target.value), MAX_ADVERTISED_RENT_PCM)
                      )
                    }
                    required
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white font-mono focus:outline-none focus:border-[#1D70B8]"
                  />
                  <p className="text-sm text-black mt-1">
                    Statutory platform cap: £7,500 pcm (£90,000/yr Assured
                    Periodic Tenancy limit).
                  </p>
                </div>

                <div>
                  <label className="block text-base font-bold text-black mb-1.5">
                    Area / Neighbourhood
                  </label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    required
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-base font-bold text-black mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-black mb-1.5">
                      Postcode Area
                    </label>
                    <input
                      type="text"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      required
                      className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white font-mono focus:outline-none focus:border-[#1D70B8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-base font-bold text-black mb-1.5">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    disabled={propertyType === 'Studio'}
                    value={propertyType === 'Studio' ? 0 : bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white font-mono disabled:bg-slate-100 focus:outline-none focus:border-[#1D70B8]"
                  />
                </div>

                <div>
                  <label className="block text-base font-bold text-black mb-1.5">
                    Furnishing
                  </label>
                  <select
                    value={furnishing}
                    onChange={(e) =>
                      setFurnishing(
                        e.target.value as PropertyListing['furnishing']
                      )
                    }
                    className="w-full px-3.5 py-3 text-base text-black border-2 border-black bg-white focus:outline-none focus:border-[#1D70B8]"
                  >
                    <option value="Furnished">Furnished</option>
                    <option value="Unfurnished">Unfurnished</option>
                    <option value="Part-Furnished">Part-Furnished</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-base font-bold text-black mb-2">
                    Network Collaboration Permission
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        'Open Network',
                        'Selected Partners',
                        'Private',
                      ] as SharingScope[]
                    ).map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setSharingScope(scope)}
                        className={`px-4 py-3 text-base font-bold border-2 text-center transition-colors ${
                          sharingScope === scope
                            ? 'bg-[#1D70B8] text-white border-black'
                            : 'bg-white text-black border-black hover:bg-[#F3F8FD]'
                        }`}
                      >
                        {scope}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Partner Commission Offered */}
                <div className="sm:col-span-2">
                  <CommissionSplitSelector
                    listingPercent={listingAgentPct}
                    onChangeListingPercent={(nextListing) =>
                      setPartnerCommissionPct(100 - nextListing)
                    }
                    estimatedTotalFee={calculateAnnualisedCommissionEstimate(
                      rentPcm,
                      100
                    )}
                    theme="blue"
                    title="Set Agreed Commission Split"
                  />
                </div>
              </div>

              {instructionError && (
                <div className="p-4 bg-[#FFDD00] border-2 border-black text-base font-bold text-black">
                  {instructionError}
                </div>
              )}

              <div className="pt-3 flex items-center justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 px-7 py-4 text-lg font-bold text-white bg-[#1D70B8] hover:bg-[#155894] transition-colors cursor-pointer"
                >
                  <span>Submit Landlord Listing Instruction</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Landlord Requirements & Standards Desk */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 pb-14 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 pt-6 border-t-2 border-black">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#1D70B8]">
              Landlord Guidance &amp; UK Law
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-black mt-1">
              Essential statutory checks before letting your property
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openGuideArticle('landlord-requirements')}
            className="text-base font-bold text-[#1D70B8] underline underline-offset-4 hover:text-black inline-flex items-center gap-1.5"
          >
            <span>Open Full Landlord Checklist</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              guideId: 'landlord-requirements',
              title: 'Safety Certificates, Licensing & Right to Rent',
              summary:
                'CP12 gas checks, 5-year EICR, EPC Band E+, smoke & CO alarms, and local borough selective licences.',
              imageUrl: '/assets/aistudio/kensngton_house_e94e1ad6.jpeg',
              alt: 'London period reception room with tall steel garden doors',
            },
            {
              guideId: 'deposits-and-inventory',
              title: 'Deposits, Inventories & Fair Wear Standards',
              summary:
                'Statutory 5-week caps, TDS/DPS registration within 30 days, and photographic check-in records.',
              imageUrl: '/assets/aistudio/home33_d6e43c89.jpeg',
              alt: 'Period apartment drawing room with brass chandelier and upholstery',
            },
            {
              guideId: 'home-connections',
              title: 'Utilities, Meters & Day-One Move-In Setup',
              summary:
                'Smart meter photos, water registration, Council Tax handovers, and full-fibre ONT readiness.',
              imageUrl: '/assets/aistudio/houses_f7cf2121.jpeg',
              alt: 'Navy bespoke kitchen with marble island and brass pendant lights',
            },
          ].map((item) => (
            <article
              key={item.guideId}
              onClick={() => openGuideArticle(item.guideId)}
              className="group bg-white border-2 border-black overflow-hidden cursor-pointer hover:border-[#1D70B8] transition-all flex flex-col"
            >
              <PropertyImage
                src={item.imageUrl}
                alt={item.alt}
                className="w-full aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-black group-hover:text-[#1D70B8]">
                    {item.title}
                  </h3>
                  <p className="text-base text-black mt-1.5 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#1D70B8] pt-1">
                  <span>Read landlord guide</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
