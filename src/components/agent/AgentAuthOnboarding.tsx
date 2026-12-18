import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe2,
  KeyRound,
  Lock,
  LogIn,
  Scale,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AccountRole, AgencyJurisdictionType } from '../../types';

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
  legalNote: string;
  defaultRoleTitle: string;
}[] = [
  {
    id: 'agent',
    title: 'Agent',
    subtitle: 'Letting & Estate Agency (UK or International)',
    legalNote:
      'Subject to mandatory UK Redress Scheme (2014 Order) & Client Money Protection (2019 Regs) for direct UK listings, or home-country licensing for International Introducing Partners.',
    defaultRoleTitle: 'Principal Lettings Director',
  },
  {
    id: 'property_manager',
    title: 'Property Manager',
    subtitle: 'Residential Block & Portfolio Management',
    legalNote:
      'Subject to the Property Management Work Redress Order 2014, CMP Regulations 2019, Gas Safety (Installation and Use) Regulations 1998, and Electrical Safety Standards 2020.',
    defaultRoleTitle: 'Senior Property Manager',
  },
  {
    id: 'landlord',
    title: 'Landlord',
    subtitle: 'Private or Portfolio Residential Landlord',
    legalNote:
      'Exempt from Letting Agent Redress/CMP obligations. Instructs a UK-regulated lead agent while retaining full legal confidentiality under UK GDPR & the Landlord Mandate Charter.',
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

  const [landlordCharterAccepted, setLandlordCharterAccepted] = useState(false);
  const [rentersActAccepted, setRentersActAccepted] = useState(false);
  const [gdprAmlAccepted, setGdprAmlAccepted] = useState(false);
  const [amlChecksConfirmed, setAmlChecksConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      setAgentName((prev) => prev || firebaseUser.displayName || '');
      setContactEmail((prev) => prev || firebaseUser.email || '');
      setComplianceOfficerName((prev) => prev || firebaseUser.displayName || '');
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
      setRegion('Dubai / International');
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

    const resolvedAgentName =
      agentName.trim() || firebaseUser?.displayName?.trim() || '';
    const resolvedLegalName = legalEntityName.trim() || agencyName.trim();
    const resolvedEmail =
      contactEmail.trim() || firebaseUser?.email?.trim() || '';
    const resolvedOfficer =
      complianceOfficerName.trim() || resolvedAgentName;
    const resolvedCompanyReg =
      companyRegNumber.trim() || (isLandlordRole ? 'Private Landlord' : '');

    if (agencyName.trim().length < 2 || resolvedLegalName.length < 2) {
      setFormError(
        'Please enter a valid Trading / Agency Name and Registered Legal Entity Name (minimum 2 characters).'
      );
      return;
    }

    if (resolvedAgentName.length < 2 || resolvedOfficer.length < 2) {
      setFormError(
        'Please enter the full legal name of the Authorised Signatory and Compliance Officer (minimum 2 characters).'
      );
      return;
    }

    if (resolvedCompanyReg.length < 2) {
      setFormError(
        'Please provide a valid Company Registration Number (minimum 2 characters).'
      );
      return;
    }

    if (region.trim().length < 2 || postcodeCoverage.trim().length < 1) {
      setFormError(
        'Please provide your Primary City / Region and Postcode Coverage.'
      );
      return;
    }

    if (resolvedEmail.length < 5 || !resolvedEmail.includes('@')) {
      setFormError('Please provide a valid Compliance / Signatory Email address.');
      return;
    }

    if (contactPhone.trim().length < 6) {
      setFormError(
        'Please enter a valid Direct Business Telephone number (at least 6 characters).'
      );
      return;
    }

    if (registeredOfficeAddress.trim().length < 5) {
      setFormError(
        'Please enter a complete Registered Office / Service Address (at least 5 characters).'
      );
      return;
    }

    if (requiresUkRegulation && (!redressNumber.trim() || !cmpNumber.trim())) {
      setFormError(
        'Statutory Requirement: UK Property Redress Scheme membership number and Client Money Protection (CMP) certificate number are legally mandatory to act as a UK Letting Agent or Property Manager.'
      );
      return;
    }

    if (
      !isLandlordRole &&
      jurisdictionType === 'International' &&
      !internationalLicenseNo.trim()
    ) {
      setFormError(
        'Statutory Requirement: Please provide your home-country real estate regulator and licence reference.'
      );
      return;
    }

    if (
      !landlordCharterAccepted ||
      !rentersActAccepted ||
      !gdprAmlAccepted ||
      !amlChecksConfirmed
    ) {
      setFormError(
        'Legal Execution Required: All four statutory undertakings must be accepted prior to account activation.'
      );
      return;
    }

    const countryName =
      COUNTRY_OPTIONS.find((c) => c.code === countryCode)?.name ?? countryCode;

    setSubmitting(true);
    const res = await registerAgency({
      agencyName,
      legalEntityName: legalEntityName || agencyName,
      agentName: agentName || firebaseUser?.displayName || 'Principal Signatory',
      roleTitle,
      jurisdictionType,
      accountRole,
      countryCode,
      countryName,
      region,
      postcodeCoverage,
      companyRegNumber: companyRegNumber || (isLandlordRole ? 'Private Landlord' : ''),
      redressScheme: isLandlordRole
        ? 'Private Residential Landlord (Statutory Direct)'
        : redressScheme,
      redressNumber: isLandlordRole ? '' : redressNumber,
      cmpScheme: isLandlordRole ? '' : cmpScheme,
      cmpNumber: isLandlordRole ? '' : cmpNumber,
      icoNumber,
      internationalLicenseNo: isLandlordRole ? '' : internationalLicenseNo,
      hasUkRegulatedBranch: isLandlordRole ? false : hasUkRegulatedBranch,
      defaultSplitListing,
      bio,
      contactEmail: contactEmail || firebaseUser?.email || '',
      contactPhone,
      registeredOfficeAddress,
      complianceOfficerName:
        complianceOfficerName || agentName || 'Compliance Officer',
      landlordCharterAccepted,
      rentersActAccepted,
      gdprAmlAccepted,
      amlChecksConfirmed,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Failed to execute account registration.');
    }
  };

  /* -------------------------------------------------------------------------- */
  /* Step 1: Black Role-Selector + Dark Blue, Yellow & Black Legal Login Gate   */
  /* -------------------------------------------------------------------------- */
  if (!firebaseUser) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* BLACK PAGE ROLE SELECTOR (Choose Agent, Property Manager, or Landlord) */}
        <section className="bg-black text-white border-2 border-black p-6 sm:p-8 space-y-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFDD00]">
                Step 1 · Capacity &amp; Legal Classification Selection
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white mt-1">
                Select Your Account Capacity to Sign In
              </h1>
            </div>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFDD00] text-black text-xs font-bold uppercase tracking-wider">
              <KeyRound className="w-4 h-4" />
              <span>Separated Access</span>
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Choose account role"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {ROLE_OPTIONS.map((role) => {
              const selected = accountRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleRoleSelect(role.id)}
                  className={`p-5 text-left border-2 transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFDD00] text-black border-[#FFDD00]'
                      : 'bg-[#0B1F3A] text-white border-[#1D70B8] hover:border-[#FFDD00]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl font-bold">{role.title}</span>
                    <UserCheck
                      className={`w-5 h-5 ${
                        selected ? 'text-black' : 'text-[#FFDD00]'
                      }`}
                    />
                  </div>
                  <p
                    className={`text-sm font-semibold mt-1 ${
                      selected ? 'text-black' : 'text-blue-100'
                    }`}
                  >
                    {role.subtitle}
                  </p>
                  <p
                    className={`text-xs mt-3 leading-relaxed ${
                      selected ? 'text-black/90' : 'text-slate-300'
                    }`}
                  >
                    {role.legalNote}
                  </p>
                </button>
              );
            })}
          </div>

          {accountRole === 'landlord' && (
            <div className="bg-white text-black border-2 border-[#FFDD00] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-sm font-bold uppercase tracking-wider text-[#1D70B8]">
                  Separated Landlord Portal Available
                </p>
                <p className="text-base font-medium text-black">
                  Private and portfolio Landlords may proceed directly on the
                  dedicated White &amp; Statutory Blue (#1D70B8) Landlord Login
                  page, or authenticate below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppArea('landlords')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#1D70B8] hover:bg-[#155894] cursor-pointer"
              >
                <span>Open Landlord Login (White / #1D70B8)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        {/* DARK BLUE, YELLOW & BLACK TEXT LEGAL AGENT PORTAL LOGIN PANEL */}
        <section className="bg-white text-black border-2 border-[#0B1F3A] overflow-hidden shadow-md">
          {/* Dark Blue & Statutory Yellow Header */}
          <div className="bg-[#0B1F3A] text-white px-6 sm:px-8 py-6 border-b-4 border-[#FFDD00] flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFDD00] text-black text-xs font-bold uppercase tracking-wider">
                <Scale className="w-4 h-4" />
                <span>
                  Agent &amp; Property Manager Portal · Legal Authentication
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white pt-1">
                Sign In as {selectedRoleMeta.title}
              </h2>
              <p className="text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
                Access is restricted to authorised signatories operating in
                compliance with English housing statutes, cross-border data
                protection rules, and anti-money laundering controls.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 text-black">
            {/* Statutory Yellow Legal Notice Band with Black Text */}
            <div className="bg-[#FFDD00] text-black border-2 border-black p-4 sm:p-5 flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-black shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm sm:text-base text-black">
                <p className="font-bold">
                  STATUTORY COMPLIANCE NOTICE (ENGLAND &amp; INTERNATIONAL
                  CO-BROKING):
                </p>
                <p className="leading-relaxed">
                  Pursuant to the{' '}
                  <strong>
                    Housing Act 1988 (as amended by the Renters’ Rights Act)
                  </strong>
                  , the <strong>Tenant Fees Act 2019</strong>, the{' '}
                  <strong>Redress Schemes Order 2014</strong>, and the{' '}
                  <strong>Client Money Protection Regulations 2019</strong>,
                  all residential lettings advertised via mols.network are
                  strictly Assured Periodic Tenancies capped at{' '}
                  <strong>£7,500 pcm (£90,000 p.a.)</strong> with deposits
                  capped at 5 weeks’ rent (6 weeks ≥ £50,000 p.a.).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-black">
              <div className="bg-white border-2 border-[#0B1F3A] p-5 space-y-2">
                <p className="text-base font-bold text-black flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#0B1F3A]" />
                  <span>UK Letting Agents &amp; Property Managers</span>
                </p>
                <p className="text-sm text-black leading-relaxed">
                  Must maintain active registration with Companies House (where
                  incorporated), an approved UK Property Redress Scheme (TPO or
                  PRS), and an approved Client Money Protection (CMP) provider,
                  alongside ICO registration under the Data Protection Act 2018.
                </p>
              </div>

              <div className="bg-white border-2 border-[#0B1F3A] p-5 space-y-2">
                <p className="text-base font-bold text-black flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[#0B1F3A]" />
                  <span>International Agencies &amp; Relocation Partners</span>
                </p>
                <p className="text-sm text-black leading-relaxed">
                  Overseas practices licensed in their home jurisdiction may
                  execute co-broking introductions under UK GDPR International
                  Data Transfer safeguards and AML/OFSI screening rules; direct
                  UK listings remain reserved for UK-regulated entities.
                </p>
              </div>
            </div>

            {!isLandlordRole && (
              <div className="bg-[#0B1F3A] text-white border-2 border-black p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFDD00]">
                    Agency Membership &amp; First-to-List Priority Rights
                  </p>
                  <p className="text-sm sm:text-base text-white font-semibold">
                    First Month Free (30-Day Trial), then £50.00/year + VAT
                  </p>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-2xl">
                    Includes immediate priority right to list your properties
                    first. We do not publish repeated listings for the same
                    property unit—whoever uploads a unit first keeps that unit
                    registered in the system.
                  </p>
                </div>
                <div className="shrink-0 bg-[#FFDD00] text-black px-4 py-2.5 border-2 border-black text-center">
                  <p className="font-mono text-lg font-bold">£50 / yr + VAT</p>
                  <p className="text-xs font-bold uppercase">1st Month Free</p>
                </div>
              </div>
            )}

            {authError && (
              <div className="bg-[#FFDD00] border-2 border-black p-4 text-sm font-bold text-black">
                {authError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t-2 border-slate-200">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={authLoading}
                className="inline-flex items-center gap-2.5 px-6 py-4 text-base font-bold text-black bg-[#FFDD00] border-2 border-black hover:bg-[#f2d000] disabled:opacity-60 shadow-[4px_4px_0_0_#0B1F3A] transition-all cursor-pointer"
              >
                <LogIn className="w-5 h-5 text-black" />
                <span>
                  {authLoading
                    ? 'Authenticating Signatory...'
                    : `Sign In / Register as ${selectedRoleMeta.title} with Google`}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAppArea('landlords')}
                  className="px-4 py-3 text-sm font-bold text-white bg-[#1D70B8] hover:bg-[#155894] cursor-pointer"
                >
                  Separated Landlord Portal →
                </button>
                {onDismissToDemo && (
                  <button
                    type="button"
                    onClick={onDismissToDemo}
                    className="px-4 py-3 text-sm font-bold text-black bg-white border-2 border-black hover:bg-slate-100 cursor-pointer"
                  >
                    Inspect Demo Sandbox
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* -------------------------------------------------------------------------- */
  /* Step 2: Legal Registration Execution Form (Dark Blue, Yellow & Black Text) */
  /* -------------------------------------------------------------------------- */
  return (
    <div className="max-w-4xl mx-auto bg-white text-black border-2 border-[#0B1F3A] shadow-md overflow-hidden">
      <div className="bg-[#0B1F3A] text-white px-6 sm:px-8 py-6 border-b-4 border-[#FFDD00] flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFDD00] text-black text-xs font-bold uppercase tracking-wider">
            <Scale className="w-4 h-4" />
            <span>
              Statutory Compliance &amp; Legal Execution ·{' '}
              {selectedRoleMeta.title}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            Complete Your Registered Account Declaration
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            Authenticated Signatory:{' '}
            <span className="font-bold text-[#FFDD00]">
              {firebaseUser.email}
            </span>{' '}
            (Verified). Saved to encrypted network compliance storage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onDismissToDemo && (
            <button
              type="button"
              onClick={onDismissToDemo}
              className="px-3.5 py-2 text-xs font-bold text-black bg-[#FFDD00] border border-black hover:bg-[#f2d000]"
            >
              Demo View
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutAgent()}
            className="px-3.5 py-2 text-xs font-bold text-white bg-black border border-white/30 hover:bg-slate-900"
          >
            Sign Out
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-7 text-black">
        {/* Role Selection on Black Bar */}
        <section className="bg-black text-white p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFDD00]">
            0. Registered Capacity (Agent · Property Manager · Landlord)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ROLE_OPTIONS.map((role) => {
              const selected = accountRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSelect(role.id)}
                  className={`px-4 py-3 text-left border-2 transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFDD00] text-black border-[#FFDD00] font-bold'
                      : 'bg-[#0B1F3A] text-white border-[#1D70B8] hover:border-[#FFDD00]'
                  }`}
                >
                  <p className="text-sm font-bold">{role.title}</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      selected ? 'text-black' : 'text-blue-100'
                    }`}
                  >
                    {role.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Jurisdiction Toggle */}
        {!isLandlordRole && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              1. Operating Jurisdiction &amp; Country
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleJurisdictionChange('UK')}
                className={`p-4 border-2 text-left transition-all cursor-pointer ${
                  jurisdictionType === 'UK'
                    ? 'border-[#0B1F3A] bg-[#FFDD00]/25'
                    : 'border-black/30 hover:border-[#0B1F3A]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-black">
                    UK Regulated Entity
                  </span>
                  <Building2 className="w-5 h-5 text-[#0B1F3A]" />
                </div>
                <p className="text-xs text-black mt-1 leading-relaxed">
                  England, Wales, Scotland or Northern Ireland practice holding
                  mandatory UK Redress &amp; CMP certification.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleJurisdictionChange('International')}
                className={`p-4 border-2 text-left transition-all cursor-pointer ${
                  jurisdictionType === 'International'
                    ? 'border-[#0B1F3A] bg-[#FFDD00]/25'
                    : 'border-black/30 hover:border-[#0B1F3A]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-black">
                    International Partner Agency
                  </span>
                  <Globe2 className="w-5 h-5 text-[#0B1F3A]" />
                </div>
                <p className="text-xs text-black mt-1 leading-relaxed">
                  Overseas brokerage introducing international applicants to UK
                  lead agents under co-broking terms.
                </p>
              </button>
            </div>
          </section>
        )}

        {/* Corporate Identity */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
            2. Corporate / Principal Identity &amp; Market Coverage
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Country of Incorporation / Domicile *
              </label>
              <select
                value={countryCode}
                onChange={(e) => handleCountrySelect(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              >
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                {isLandlordRole
                  ? 'Company / Portfolio Ref (Optional for Private)'
                  : 'Company Registration Number *'}
              </label>
              <input
                type="text"
                required={!isLandlordRole}
                value={companyRegNumber}
                onChange={(e) => setCompanyRegNumber(e.target.value)}
                placeholder={
                  isLandlordRole
                    ? 'Private Landlord or SPV Reg No.'
                    : jurisdictionType === 'UK'
                    ? 'e.g. Companies House 12345678'
                    : 'e.g. Local Trade / Corporate Reg No.'
                }
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                {isLandlordRole
                  ? 'Portfolio / Landlord Trading Title *'
                  : 'Trading / Agency Name *'}
              </label>
              <input
                type="text"
                required
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder={
                  isLandlordRole
                    ? 'e.g. Kensington Residential Holdings'
                    : 'e.g. Mayfair & Belgravia Lettings'
                }
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Registered Legal Entity Name *
              </label>
              <input
                type="text"
                required
                value={legalEntityName}
                onChange={(e) => setLegalEntityName(e.target.value)}
                placeholder="Full legal name of company or proprietor"
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Authorised Signatory Full Name *
              </label>
              <input
                type="text"
                required
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Official Capacity / Role Title *
              </label>
              <input
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Primary City / Region *
              </label>
              <input
                type="text"
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Postcode / Market Coverage *
              </label>
              <input
                type="text"
                required
                value={postcodeCoverage}
                onChange={(e) => setPostcodeCoverage(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
              />
            </div>
          </div>
        </section>

        {/* Statutory Regulatory Credentials */}
        {!isLandlordRole && (
          <section className="space-y-4 bg-[#F4F7FB] border-2 border-[#0B1F3A] p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              3. Statutory Licensing &amp; Consumer Protection
            </h2>

            {jurisdictionType === 'International' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Home-Country Real Estate Regulator &amp; Licence Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={internationalLicenseNo}
                    onChange={(e) => setInternationalLicenseNo(e.target.value)}
                    placeholder="e.g. RERA ORN 12345 / Carte T / NY DOS Licence"
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasUkRegulatedBranch}
                    onChange={(e) => setHasUkRegulatedBranch(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
                  />
                  <span>
                    Our agency also operates a UK-registered lettings branch
                    with mandatory UK Property Redress &amp; Client Money
                    Protection (otherwise registered as an{' '}
                    <strong>International Introducing Partner</strong>).
                  </span>
                </label>
              </div>
            )}

            {requiresUkRegulation && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Approved UK Redress Scheme (2014 Order) *
                  </label>
                  <select
                    value={redressScheme}
                    onChange={(e) => setRedressScheme(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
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
                  <label className="block text-xs font-bold text-black mb-1">
                    Redress Membership No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={redressNumber}
                    onChange={(e) => setRedressNumber(e.target.value)}
                    placeholder="e.g. T09876 or PRS012345"
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Client Money Protection (CMP 2019 Regs) *
                  </label>
                  <select
                    value={cmpScheme}
                    onChange={(e) => setCmpScheme(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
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
                  <label className="block text-xs font-bold text-black mb-1">
                    CMP Certificate Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={cmpNumber}
                    onChange={(e) => setCmpNumber(e.target.value)}
                    placeholder="e.g. CMP-2026-8841"
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-black mb-1">
                    ICO Data Protection Registration No. (Data Protection Act
                    2018)
                  </label>
                  <input
                    type="text"
                    value={icoNumber}
                    onChange={(e) => setIcoNumber(e.target.value)}
                    placeholder="e.g. ZB123456"
                    className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* Private Isolated Compliance Contact */}
        <section className="space-y-4 border-2 border-black bg-[#FFDD00]/25 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black">
            <Lock className="w-4 h-4 text-[#0B1F3A]" />
            <span>
              4. Confidential Compliance &amp; MLRO Record (Isolated — Never
              Disclosed Publicly)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Compliance / Signatory Email *
              </label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Direct Business Telephone *
              </label>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+44 20 7946 0192"
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-black mb-1">
                Registered Office / Service Address *
              </label>
              <input
                type="text"
                required
                value={registeredOfficeAddress}
                onChange={(e) => setRegisteredOfficeAddress(e.target.value)}
                placeholder="Full registered address including postcode and jurisdiction"
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Nominated Compliance / AML Officer *
              </label>
              <input
                type="text"
                required
                value={complianceOfficerName}
                onChange={(e) => setComplianceOfficerName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-black border-2 border-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">
                Default Co-Broking Fee Split ({defaultSplitListing}% Listing /{' '}
                {100 - defaultSplitListing}% Intro)
              </label>
              <input
                type="range"
                min={30}
                max={70}
                step={5}
                value={defaultSplitListing}
                onChange={(e) => setDefaultSplitListing(Number(e.target.value))}
                className="w-full mt-2 accent-[#0B1F3A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-black mb-1">
              Practice / Portfolio Overview
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Summary of your lettings practice, property management scope, or landlord mandate..."
              className="w-full px-3 py-2 text-sm text-black border-2 border-black bg-white"
            />
          </div>
        </section>

        {/* Mandatory Legal Undertakings */}
        <section className="space-y-3 border-2 border-[#0B1F3A] bg-white p-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFDD00] text-black text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>5. Binding Legal &amp; Statutory Undertakings</span>
          </div>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-black cursor-pointer">
            <input
              type="checkbox"
              checked={landlordCharterAccepted}
              onChange={(e) => setLandlordCharterAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
            />
            <span>
              <strong>
                Membership Fee (£50/yr + VAT after 1st Month Free), First-to-List
                Priority &amp; Anti-Solicitation Undertaking:
              </strong>{' '}
              The Signatory accepts the commercial membership schedule (
              {isLandlordRole
                ? 'Private Landlord access'
                : '30-day free trial, then £50.00 per annum plus VAT'}
              ), acknowledges that repeated listings for the same unit are
              prohibited (the first uploader retains sole unit listing
              priority), and covenants never to solicit another member’s
              landlord client.
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-black cursor-pointer">
            <input
              type="checkbox"
              checked={rentersActAccepted}
              onChange={(e) => setRentersActAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
            />
            <span>
              <strong>
                Housing Act 1988, Renters’ Rights Act &amp; Tenant Fees Act 2019
                Compliance:
              </strong>{' '}
              All English residential properties advertised or introduced shall
              be Assured Periodic Tenancies (no fixed minimum term), capped at
              £7,500 pcm (£90,000 p.a.), free of rental bidding above advertised
              rent, subject to statutory 5/6-week security deposit and 1-week
              holding deposit limits, and zero prohibited fees.
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-black cursor-pointer">
            <input
              type="checkbox"
              checked={gdprAmlAccepted}
              onChange={(e) => setGdprAmlAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
            />
            <span>
              <strong>
                UK GDPR, Data Protection Act 2018 &amp; Cross-Border Transfers:
              </strong>{' '}
              Applicant data exchanged prior to formal viewing consent shall
              remain strictly pseudonymous (<span className="font-mono">TEN-XXXX</span>),
              and any international transfer shall occur strictly under the UK
              International Data Transfer Addendum or approved adequacy rules.
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-black cursor-pointer">
            <input
              type="checkbox"
              checked={amlChecksConfirmed}
              onChange={(e) => setAmlChecksConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0B1F3A]"
            />
            <span>
              <strong>
                Money Laundering Regulations 2017, OFSI Sanctions &amp;
                Immigration Act 2014:
              </strong>{' '}
              The Signatory maintains Customer Due Diligence &amp; UK sanctions
              screening and acknowledges that statutory Right to Rent checks,
              CP12 gas safety, 5-year EICR, EPC Band E+, and tenancy deposit
              protection must be executed prior to occupation.
            </span>
          </label>
        </section>

        {formError && (
          <div className="bg-[#FFDD00] border-2 border-black p-4 text-sm font-bold text-black">
            {formError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs sm:text-sm text-black">
            Accounts commence in <strong>Under Review</strong> status pending
            compliance verification; you may immediately configure your profile
            and draft compliant listings.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-bold text-black bg-[#FFDD00] border-2 border-black hover:bg-[#f2d000] disabled:opacity-60 shadow-[4px_4px_0_0_#0B1F3A] cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>
              {submitting
                ? 'Executing Registration...'
                : 'Execute Declaration & Enter Portal'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
