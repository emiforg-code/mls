import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe2,
  Lock,
  LogIn,
} from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AccountRole, AgencyJurisdictionType } from '../../types';
import { CommissionSplitSelector } from '../CommissionSplitBar';
import { PropertyImage } from '../PropertyImage';

interface AgentAuthOnboardingProps {
  onDismissToDemo?: () => void;
}

const COUNTRY_OPTIONS = [
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'US', name: 'United States' },
  { code: 'SG', name: 'Singapore' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' },
  { code: 'IE', name: 'Ireland' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'IN', name: 'India' },
];

const ROLE_OPTIONS: {
  id: AccountRole;
  title: string;
  subtitle: string;
  defaultRoleTitle: string;
}[] = [
  {
    id: 'agent',
    title: 'Agent',
    subtitle: 'UK or International Letting Agency',
    defaultRoleTitle: 'Principal Lettings Director',
  },
  {
    id: 'property_manager',
    title: 'Property Manager',
    subtitle: 'Block & Portfolio Management',
    defaultRoleTitle: 'Senior Property Manager',
  },
  {
    id: 'landlord',
    title: 'Landlord',
    subtitle: 'Private or Portfolio Owner',
    defaultRoleTitle: 'Private Residential Landlord',
  },
];

export const AgentAuthOnboarding: React.FC<AgentAuthOnboardingProps> = ({
  onDismissToDemo,
}) => {
  const {
    firebaseUser,
    authLoading,
    authError,
    signInWithGoogle,
    signOutAgent,
    registerAgency,
    setAppArea,
  } = useNetwork();

  const [accountRole, setAccountRole] = useState<AccountRole>('agent');
  const [jurisdictionType, setJurisdictionType] =
    useState<AgencyJurisdictionType>('UK');
  const [countryCode, setCountryCode] = useState('GB');
  const [agencyName, setAgencyName] = useState('');
  const [legalEntityName, setLegalEntityName] = useState('');
  const [agentName, setAgentName] = useState(
    firebaseUser?.displayName ?? ''
  );
  const [roleTitle, setRoleTitle] = useState('Principal Lettings Director');
  const [region, setRegion] = useState('London');
  const [postcodeCoverage, setPostcodeCoverage] = useState('SW1, SW3, W1, NW1');
  const [companyRegNumber, setCompanyRegNumber] = useState('');
  const [hasUkRegulatedBranch, setHasUkRegulatedBranch] = useState(false);
  const [redressScheme, setRedressScheme] = useState(
    'The Property Ombudsman (TPO)'
  );
  const [redressNumber, setRedressNumber] = useState('');
  const [cmpScheme, setCmpScheme] = useState('Propertymark CMP');
  const [cmpNumber, setCmpNumber] = useState('');
  const [icoNumber, setIcoNumber] = useState('');
  const [internationalLicenseNo, setInternationalLicenseNo] = useState('');
  const [defaultSplitListing, setDefaultSplitListing] = useState(50);
  const [bio, setBio] = useState('');

  const [contactEmail, setContactEmail] = useState(firebaseUser?.email ?? '');
  const [contactPhone, setContactPhone] = useState('');
  const [registeredOfficeAddress, setRegisteredOfficeAddress] = useState('');
  const [complianceOfficerName, setComplianceOfficerName] = useState(
    firebaseUser?.displayName ?? ''
  );

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      setAgentName((prev) => prev || firebaseUser.displayName || '');
      setContactEmail((prev) => prev || firebaseUser.email || '');
      setComplianceOfficerName((prev) => prev || firebaseUser.displayName || '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [firebaseUser]);

  const isLandlordRole = accountRole === 'landlord';
  const requiresUkRegulation =
    !isLandlordRole && (jurisdictionType === 'UK' || hasUkRegulatedBranch);

  const selectedRoleMeta =
    ROLE_OPTIONS.find((r) => r.id === accountRole) ?? ROLE_OPTIONS[0];

  const handleRoleSelect = (role: AccountRole) => {
    setAccountRole(role);
    const meta = ROLE_OPTIONS.find((r) => r.id === role);
    if (meta) {
      setRoleTitle(meta.defaultRoleTitle);
    }
    if (role === 'landlord') {
      setJurisdictionType('UK');
      setCountryCode('GB');
      setPostcodeCoverage('Private Landlord Portfolio');
    } else if (postcodeCoverage === 'Private Landlord Portfolio') {
      setPostcodeCoverage('SW1, SW3, W1, NW1');
    }
  };

  const handleJurisdictionChange = (next: AgencyJurisdictionType) => {
    setJurisdictionType(next);
    if (next === 'UK') {
      setCountryCode('GB');
      setRegion('London');
      setPostcodeCoverage('SW1, W1, N1');
    } else {
      if (countryCode === 'GB') setCountryCode('AE');
      setRegion('International Partner');
      setPostcodeCoverage('London & UK Relocations');
    }
  };

  const handleCountrySelect = (code: string) => {
    setCountryCode(code);
    if (code === 'GB') {
      setJurisdictionType('UK');
    } else {
      setJurisdictionType('International');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const resolvedAgencyName = agencyName.trim();
    const resolvedAgentName =
      agentName.trim() || firebaseUser?.displayName?.trim() || '';
    const resolvedLegalName = legalEntityName.trim() || resolvedAgencyName;
    const resolvedEmail =
      contactEmail.trim() || firebaseUser?.email?.trim() || '';
    const resolvedOfficer =
      complianceOfficerName.trim() || resolvedAgentName;
    const resolvedCompanyReg =
      companyRegNumber.trim() ||
      (isLandlordRole
        ? 'Private Landlord'
        : jurisdictionType === 'UK'
        ? 'UK Registered Practice'
        : 'International Partner');

    if (resolvedAgencyName.length < 2) {
      setFormError('Please enter your Agency / Trading Name (min 2 characters).');
      return;
    }

    if (resolvedAgentName.length < 2) {
      setFormError('Please enter your full name (min 2 characters).');
      return;
    }

    if (region.trim().length < 2 || postcodeCoverage.trim().length < 1) {
      setFormError('Please enter your primary city and postcode coverage.');
      return;
    }

    if (resolvedEmail.length < 5 || !resolvedEmail.includes('@')) {
      setFormError('Please provide a valid email address.');
      return;
    }

    if (contactPhone.trim().length < 6) {
      setFormError('Please enter a valid contact telephone number.');
      return;
    }

    if (registeredOfficeAddress.trim().length < 5) {
      setFormError('Please enter your business / service address.');
      return;
    }

    if (!termsAccepted) {
      setFormError(
        'Please accept the statutory compliance & membership terms to continue.'
      );
      return;
    }

    const countryName =
      COUNTRY_OPTIONS.find((c) => c.code === countryCode)?.name ?? countryCode;

    setSubmitting(true);
    const res = await registerAgency({
      agencyName: resolvedAgencyName,
      legalEntityName: resolvedLegalName,
      agentName: resolvedAgentName,
      roleTitle: roleTitle.trim() || selectedRoleMeta.defaultRoleTitle,
      jurisdictionType,
      accountRole,
      countryCode,
      countryName,
      region: region.trim(),
      postcodeCoverage: postcodeCoverage.trim(),
      companyRegNumber: resolvedCompanyReg,
      redressScheme: isLandlordRole
        ? 'Private Residential Landlord (Statutory Direct)'
        : redressScheme,
      redressNumber: isLandlordRole ? '' : redressNumber.trim(),
      cmpScheme: isLandlordRole ? '' : cmpScheme,
      cmpNumber: isLandlordRole ? '' : cmpNumber.trim(),
      icoNumber: icoNumber.trim(),
      internationalLicenseNo: isLandlordRole
        ? ''
        : internationalLicenseNo.trim(),
      hasUkRegulatedBranch: isLandlordRole ? false : hasUkRegulatedBranch,
      defaultSplitListing,
      bio: bio.trim(),
      contactEmail: resolvedEmail,
      contactPhone: contactPhone.trim(),
      registeredOfficeAddress: registeredOfficeAddress.trim(),
      complianceOfficerName: resolvedOfficer,
      landlordCharterAccepted: true,
      rentersActAccepted: true,
      gdprAmlAccepted: true,
      amlChecksConfirmed: true,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Could not save your account.');
    }
  };

  /* -------------------------------------------------------------------------- */
  /* Step 1: Spacious Introductory Pre-Login Screen (No Numbers, No Fees)       */
  /* -------------------------------------------------------------------------- */
  if (!firebaseUser) {
    const heroRoleOptions = ROLE_OPTIONS.filter((r) => r.id !== 'landlord');

    return (
      <div className="bg-white text-[#0B1F3A]">
        {/* Section 1: Spacious Hero */}
        <section className="bg-gradient-to-b from-[#EDF2FA] via-[#F7F9FD] to-white py-14 sm:py-24">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1D70B8]">
                Verified letting professionals only
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0B1F3A] leading-[1.04] tracking-tight [text-wrap:balance]">
                Cooperate together, on every let.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
                The private network where registered letting agents and
                property managers cooperate together. Share instructions with
                trusted partners, or match applicants to available homes.
              </p>

              {/* Simple Role Selector */}
              <div
                role="radiogroup"
                aria-label="Choose account role"
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-full shadow-xs"
              >
                {heroRoleOptions.map((role) => {
                  const selected = accountRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleRoleSelect(role.id)}
                      className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[#0B1F3A] text-white'
                          : 'text-slate-600 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {role.title}
                    </button>
                  );
                })}
              </div>

              {authError && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-sm font-medium text-amber-950">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authLoading}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold text-black bg-[#FFDD00] rounded-full hover:bg-[#f2d000] disabled:opacity-60 shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4 text-black shrink-0" />
                  <span>
                    {authLoading
                      ? 'Signing in...'
                      : `Register & Sign In as ${selectedRoleMeta.title}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAppArea('landlords')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Landlord Portal →
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs sm:text-sm text-slate-500">
                <span>
                  Private members-only workspace · Cooperation terms shown inside
                  after registration
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('mols-open-christmas-gift')
                    )
                  }
                  className="font-semibold text-[#1D70B8] hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer"
                >
                  Watch Christmas Gift Reel
                </button>
              </div>
            </div>

            {/* Right: Airy Visual Listing Card + Floating Cooperation Note (Zero Numbers/Fees) */}
            <div className="lg:col-span-6 relative pb-10 sm:pb-14">
              <div className="bg-white rounded-2xl shadow-[0_24px_60px_rgba(11,31,58,0.12)] border border-slate-200/70 overflow-hidden sm:mr-8">
                <PropertyImage
                  src="/assets/aistudio/kensngton_house_e94e1ad6.jpeg"
                  alt="Residential London home interior"
                  className="w-full aspect-[16/10]"
                />
                <div className="p-6 sm:pr-44 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Member workspace
                  </p>
                  <p className="font-display text-xl font-bold text-[#0B1F3A]">
                    Shared Partner Stock
                  </p>
                  <p className="text-sm text-slate-500">
                    Visible exclusively to registered partners
                  </p>
                </div>
              </div>

              <div className="sm:w-[270px] bg-[#0B1F3A] text-white rounded-2xl shadow-2xl p-6 -mt-6 sm:mt-0 sm:ml-auto sm:absolute sm:bottom-0 sm:right-0">
                <p className="text-xs font-medium text-blue-200">
                  Direct cooperation
                </p>
                <p className="font-display text-2xl font-bold text-white mt-1">
                  Agreed upfront
                </p>
                <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
                  Work together on shared instructions with clear terms inside
                  after login.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Trust Strip */}
        <div className="border-y border-slate-200/80 bg-white">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-2.5 text-sm font-medium text-slate-600">
            <span>Verified agencies only</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Agent-to-agent cooperation</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Landlord details stay private</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Workspace opens after login</span>
          </div>
        </div>

        {/* Section 2: Spacious "Why cooperate" Editorial Split */}
        <section className="py-20 sm:py-28 bg-white">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="overflow-hidden rounded-2xl shadow-lg bg-slate-100">
              <PropertyImage
                src="/assets/aistudio/house_london_aafa2cac.jpeg"
                alt="London residential terrace properties"
                className="w-full aspect-[3/2]"
              />
            </div>

            <div className="space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1D70B8]">
                Why cooperate
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] leading-[1.1] [text-wrap:balance]">
                The right tenant is often on another agent’s books.
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-md">
                Every agency holds instructions that would suit someone else’s
                applicants, and applicants waiting for stock sitting with
                another office.
              </p>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-md">
                Registering gives members a private way to work across that
                line—matching vetted applicants to available homes before a
                viewing is arranged.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Spacious "How it works" 3 Steps (Zero Numbers/Fees) */}
        <section className="pb-20 sm:pb-28 bg-white">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 space-y-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1D70B8]">
                How it works
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] leading-[1.1] [text-wrap:balance]">
                Cooperate smoothly, no intermediary.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  step: 'Step One',
                  title: 'Register and verify',
                  copy: 'Sign in with Google and register your agency or property management profile. Only registered members enter the workspace.',
                },
                {
                  step: 'Step Two',
                  title: 'Share or find stock',
                  copy: 'List instructions open to cooperation with unit priority, or search partner stock for your waiting applicants.',
                },
                {
                  step: 'Step Three',
                  title: 'Work together',
                  copy: 'Coordinate viewings directly between offices while the appointed listing agency keeps full control of the landlord mandate.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-7 sm:p-8 space-y-3"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D70B8]">
                    {item.step}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Spacious Dark Principles Band */}
        <section className="bg-[#0B1F3A] text-white py-20 sm:py-28">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FFDD00]">
                Where we stand
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-[1.1] [text-wrap:balance]">
                A private noticeboard for cooperating agencies.
              </h2>
              <div className="space-y-5 pt-2 text-blue-100 text-base leading-relaxed">
                <p>
                  <strong className="text-white">Hidden from tenants.</strong>{' '}
                  Tenants searching homes never see internal agency workflows or
                  cooperation discussions.
                </p>
                <p>
                  <strong className="text-white">
                    Protected landlord relationships.
                  </strong>{' '}
                  Landlord identity and contact records remain solely with the
                  original listing agency.
                </p>
                <p>
                  <strong className="text-white">
                    Members only inside.
                  </strong>{' '}
                  Agency names, property instructions, and agreed terms open
                  strictly after registration and login.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 overflow-hidden rounded-2xl shadow-2xl bg-slate-800">
              <PropertyImage
                src="/assets/aistudio/home33_d6e43c89.jpeg"
                alt="Period London drawing room interior"
                className="w-full aspect-[3/2]"
              />
            </div>
          </div>
        </section>

        {/* Section 5: Spacious Closing Invitation */}
        <section className="py-20 sm:py-28 bg-gradient-to-b from-white to-[#EDF2FA] text-center">
          <div className="max-w-2xl mx-auto px-5 space-y-6">
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#0B1F3A] leading-[1.08] [text-wrap:balance]">
              Register to cooperate together.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Join verified letting agents and property managers inside your
              private agency workspace.
            </p>
            {authError && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-sm font-medium text-amber-950 text-left">
                {authError}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={authLoading}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base font-bold text-black bg-[#FFDD00] rounded-full hover:bg-[#f2d000] disabled:opacity-60 shadow-sm transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-black shrink-0" />
                <span>
                  {authLoading
                    ? 'Signing in...'
                    : `Register & Sign In as ${selectedRoleMeta.title}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setAppArea('landlords')}
                className="px-6 py-4 text-sm sm:text-base font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-full hover:border-[#0B1F3A] transition-colors cursor-pointer"
              >
                Are you a Landlord? →
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* -------------------------------------------------------------------------- */
  /* Step 2: Simple 60-Second Agency Setup (Post-Login)                        */
  /* -------------------------------------------------------------------------- */
  return (
    <div className="max-w-2xl mx-auto bg-white text-[#0B1F3A] border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-[#0B1F3A] text-white px-6 sm:px-8 py-6 border-b-4 border-[#FFDD00] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#FFDD00]">
            Quick Sign-Up · Step 2 of 2
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Create Your {selectedRoleMeta.title} Profile
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            Signed in as{' '}
            <span className="font-semibold text-[#FFDD00]">
              {firebaseUser.email}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onDismissToDemo && (
            <button
              type="button"
              onClick={onDismissToDemo}
              className="px-3.5 py-1.5 text-xs font-bold text-black bg-[#FFDD00] rounded-full hover:bg-[#f2d000] transition-colors cursor-pointer"
            >
              Skip to Demo
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutAgent()}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-white/10 border border-white/25 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 text-slate-900">
        {/* Compact Role & Jurisdiction Row */}
        <div className="grid grid-cols-3 gap-2">
          {ROLE_OPTIONS.map((role) => {
            const selected = accountRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => handleRoleSelect(role.id)}
                className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F3A]'
                }`}
              >
                {role.title}
              </button>
            );
          })}
        </div>

        {!isLandlordRole && (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleJurisdictionChange('UK')}
              className={`p-3 rounded-xl border text-left flex items-center gap-2 text-sm font-semibold cursor-pointer transition-colors ${
                jurisdictionType === 'UK'
                  ? 'border-[#0B1F3A] bg-[#F4F7FB] text-[#0B1F3A]'
                  : 'border-slate-300 text-slate-700 hover:border-[#0B1F3A]'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#0B1F3A] shrink-0" />
              <span>UK Agency</span>
            </button>
            <button
              type="button"
              onClick={() => handleJurisdictionChange('International')}
              className={`p-3 rounded-xl border text-left flex items-center gap-2 text-sm font-semibold cursor-pointer transition-colors ${
                jurisdictionType === 'International'
                  ? 'border-[#0B1F3A] bg-[#F4F7FB] text-[#0B1F3A]'
                  : 'border-slate-300 text-slate-700 hover:border-[#0B1F3A]'
              }`}
            >
              <Globe2 className="w-4 h-4 text-[#0B1F3A] shrink-0" />
              <span>International Partner</span>
            </button>
          </div>
        )}

        {/* Essential Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isLandlordRole ? 'Portfolio / Title *' : 'Agency Name *'}
            </label>
            <input
              type="text"
              required
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder={
                isLandlordRole
                  ? 'e.g. Kensington Portfolio'
                  : 'e.g. Mayfair Lettings Ltd'
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Your Full Name *
            </label>
            <input
              type="text"
              required
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Country *
            </label>
            <select
              value={countryCode}
              onChange={(e) => handleCountrySelect(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            >
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              City / Region *
            </label>
            <input
              type="text"
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Business Email *
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Telephone *
            </label>
            <input
              type="tel"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+44 20 7946 0192"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white font-mono focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Office / Service Address *
            </label>
            <input
              type="text"
              required
              value={registeredOfficeAddress}
              onChange={(e) => setRegisteredOfficeAddress(e.target.value)}
              placeholder="Street, city, and postcode (kept private)"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
            />
          </div>
        </div>

        {/* Collapsible Optional Compliance & Profile Details */}
        <div className="border border-slate-200 rounded-xl bg-[#F4F7FB]">
          <button
            type="button"
            onClick={() => setShowOptionalDetails((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#0B1F3A] cursor-pointer"
          >
            <span>
              Optional Regulatory &amp; Split Details (Redress, CMP, Company
              Reg, Split)
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showOptionalDetails ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showOptionalDetails && (
            <div className="px-4 pb-4 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Legal Entity Name
                </label>
                <input
                  type="text"
                  value={legalEntityName}
                  onChange={(e) => setLegalEntityName(e.target.value)}
                  placeholder="Defaults to Agency Name"
                  className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Reg / Licence No.
                </label>
                <input
                  type="text"
                  value={companyRegNumber}
                  onChange={(e) => setCompanyRegNumber(e.target.value)}
                  placeholder="e.g. Companies House 12345678"
                  className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Postcode Coverage
                </label>
                <input
                  type="text"
                  value={postcodeCoverage}
                  onChange={(e) => setPostcodeCoverage(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              {!isLandlordRole && jurisdictionType === 'International' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Overseas Regulator / Licence No.
                  </label>
                  <input
                    type="text"
                    value={internationalLicenseNo}
                    onChange={(e) => setInternationalLicenseNo(e.target.value)}
                    placeholder="e.g. RERA ORN 12345"
                    className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                  />
                </div>
              )}

              {requiresUkRegulation && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      UK Redress Scheme
                    </label>
                    <select
                      value={redressScheme}
                      onChange={(e) => setRedressScheme(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="The Property Ombudsman (TPO)">
                        The Property Ombudsman (TPO)
                      </option>
                      <option value="Property Redress Scheme (PRS)">
                        Property Redress Scheme (PRS)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Redress Membership No.
                    </label>
                    <input
                      type="text"
                      value={redressNumber}
                      onChange={(e) => setRedressNumber(e.target.value)}
                      placeholder="e.g. T09876"
                      className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CMP Scheme
                    </label>
                    <select
                      value={cmpScheme}
                      onChange={(e) => setCmpScheme(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Propertymark CMP">Propertymark CMP</option>
                      <option value="Client Money Protect">
                        Client Money Protect
                      </option>
                      <option value="Safeagent">Safeagent</option>
                      <option value="Money Shield">Money Shield</option>
                      <option value="UKALA">UKALA</option>
                      <option value="RICS">RICS</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CMP Certificate No.
                    </label>
                    <input
                      type="text"
                      value={cmpNumber}
                      onChange={(e) => setCmpNumber(e.target.value)}
                      placeholder="e.g. CMP-2026-8841"
                      className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                    />
                  </div>
                </>
              )}

              {!isLandlordRole && jurisdictionType === 'International' && (
                <label className="sm:col-span-2 flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasUkRegulatedBranch}
                    onChange={(e) => setHasUkRegulatedBranch(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
                  />
                  <span>Also holds a UK-regulated Redress &amp; CMP branch</span>
                </label>
              )}

              <div className="sm:col-span-2">
                <CommissionSplitSelector
                  listingPercent={defaultSplitListing}
                  onChangeListingPercent={setDefaultSplitListing}
                  theme="navy"
                  title="Default Agency Commission Split"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ICO / AML Officer (Optional)
                </label>
                <input
                  type="text"
                  value={icoNumber}
                  onChange={(e) => setIcoNumber(e.target.value)}
                  placeholder="e.g. ICO ZB123456"
                  className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Bio (Optional)
                </label>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Brief overview of your lettings team"
                  className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Single Legal & Membership Undertaking Checkbox */}
        <label className="flex items-start gap-2.5 p-4 rounded-xl border border-amber-300 bg-[#FFDD00]/15 text-xs sm:text-sm text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
          />
          <span>
            I accept the{' '}
            {isLandlordRole
              ? 'Free Landlord Onboarding & Agreed Split Terms'
              : 'membership terms (1st month free, then £50/yr + VAT)'}
            , first-to-list unit priority (no duplicate units), anti-solicitation
            rules, UK Renters’ Rights Act / Tenant Fees Act 2019 (£7,500 pcm
            cap), UK GDPR, and AML compliance checks.
          </span>
        </label>

        {formError && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-sm font-medium text-amber-950 flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600">
            <Check className="w-4 h-4 text-[#0B1F3A]" />
            <span>Opens full Agent Panel immediately</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold text-black bg-[#FFDD00] rounded-full hover:bg-[#f2d000] disabled:opacity-60 shadow-sm transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>
              {submitting ? 'Saving Profile...' : 'Complete Sign-Up & Enter Panel'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
