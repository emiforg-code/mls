import React, { useEffect, useState } from 'react';
import { Check, Cloud, Globe2, Lock, ShieldCheck } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentId } from '../../types';

export const AgentProfileView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    firebaseUser,
    registeredPrivateProfile,
    updateAgentProfile,
  } = useNetwork();
  const profile = agents[activeAgentId] ?? Object.values(agents)[0];
  const isCloudOwner = Boolean(
    profile.isRegisteredAccount && firebaseUser?.uid === activeAgentId
  );

  const [agentName, setAgentName] = useState(profile.agentName);
  const [agencyName, setAgencyName] = useState(profile.agencyName);
  const [legalEntityName, setLegalEntityName] = useState(
    profile.legalEntityName ?? profile.agencyName
  );
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [region, setRegion] = useState(profile.region);
  const [postcodeCoverage, setPostcodeCoverage] = useState(
    profile.postcodeCoverage
  );
  const [companyRegNumber, setCompanyRegNumber] = useState(
    profile.companyRegNumber ?? ''
  );
  const [accreditation, setAccreditation] = useState(profile.accreditation);
  const [redressScheme, setRedressScheme] = useState(
    profile.redressScheme ?? ''
  );
  const [redressNumber, setRedressNumber] = useState(
    profile.redressNumber ?? ''
  );
  const [cmpScheme, setCmpScheme] = useState(profile.cmpScheme ?? '');
  const [cmpNumber, setCmpNumber] = useState(profile.cmpNumber ?? '');
  const [icoNumber, setIcoNumber] = useState(profile.icoNumber ?? '');
  const [internationalLicenseNo, setInternationalLicenseNo] = useState(
    profile.internationalLicenseNo ?? ''
  );
  const [defaultSplitListing, setDefaultSplitListing] = useState(
    profile.defaultSplitListing
  );
  const [bio, setBio] = useState(profile.bio);
  const [partnerIds, setPartnerIds] = useState<AgentId[]>(profile.partnerIds);

  // Private compliance contact fields (stored in isolated agencyPrivate doc)
  const [contactEmail, setContactEmail] = useState(
    registeredPrivateProfile?.contactEmail ?? ''
  );
  const [contactPhone, setContactPhone] = useState(
    registeredPrivateProfile?.contactPhone ?? ''
  );
  const [registeredOfficeAddress, setRegisteredOfficeAddress] = useState(
    registeredPrivateProfile?.registeredOfficeAddress ?? ''
  );
  const [complianceOfficerName, setComplianceOfficerName] = useState(
    registeredPrivateProfile?.complianceOfficerName ?? ''
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setAgentName(profile.agentName);
    setAgencyName(profile.agencyName);
    setLegalEntityName(profile.legalEntityName ?? profile.agencyName);
    setRoleTitle(profile.roleTitle);
    setRegion(profile.region);
    setPostcodeCoverage(profile.postcodeCoverage);
    setCompanyRegNumber(profile.companyRegNumber ?? '');
    setAccreditation(profile.accreditation);
    setRedressScheme(profile.redressScheme ?? '');
    setRedressNumber(profile.redressNumber ?? '');
    setCmpScheme(profile.cmpScheme ?? '');
    setCmpNumber(profile.cmpNumber ?? '');
    setIcoNumber(profile.icoNumber ?? '');
    setInternationalLicenseNo(profile.internationalLicenseNo ?? '');
    setDefaultSplitListing(profile.defaultSplitListing);
    setBio(profile.bio);
    setPartnerIds(profile.partnerIds);
    setSavedNotice(false);
    setSaveError(null);
  }, [activeAgentId, profile]);

  useEffect(() => {
    if (registeredPrivateProfile) {
      setContactEmail(registeredPrivateProfile.contactEmail);
      setContactPhone(registeredPrivateProfile.contactPhone);
      setRegisteredOfficeAddress(
        registeredPrivateProfile.registeredOfficeAddress
      );
      setComplianceOfficerName(registeredPrivateProfile.complianceOfficerName);
    }
  }, [registeredPrivateProfile]);

  const otherAgents = (Object.keys(agents) as AgentId[]).filter(
    (id) => id !== activeAgentId
  );

  const togglePartner = (id: AgentId) => {
    setPartnerIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await updateAgentProfile(
        activeAgentId,
        {
          agentName,
          agencyName,
          legalEntityName,
          roleTitle,
          region,
          postcodeCoverage,
          companyRegNumber,
          accreditation,
          redressScheme,
          redressNumber,
          cmpScheme,
          cmpNumber,
          icoNumber,
          internationalLicenseNo,
          defaultSplitListing,
          defaultSplitIntroducing: 100 - defaultSplitListing,
          bio,
          partnerIds,
        },
        isCloudOwner
          ? {
              contactEmail,
              contactPhone,
              registeredOfficeAddress,
              complianceOfficerName,
            }
          : undefined
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      let readable =
        err instanceof Error ? err.message : 'Unable to save agency profile.';
      try {
        const parsed = JSON.parse(readable) as { error?: string };
        if (parsed && typeof parsed.error === 'string') {
          readable = parsed.error;
        }
      } catch {
        // plain string message
      }
      setSaveError(readable);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-slate-500">
            {profile.code} · {profile.membershipNo} · Status: {profile.status}
          </p>
          <h1 className="font-display text-2xl font-semibold text-slate-900 mt-1">
            Agent &amp; Agency Profile
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isCloudOwner
              ? 'Persistent UK & international agency record saved to your verified cloud account.'
              : 'Demonstration agency profile, postcode coverage, and trusted partner network preferences.'}
          </p>
        </div>

        {isCloudOwner && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Cloud className="w-3.5 h-3.5" />
            <span>Cloud Persisted</span>
          </span>
        )}
      </div>

      {profile.jurisdictionType === 'International' && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-2.5 text-xs text-blue-900">
          <Globe2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <span>
            <strong>
              {profile.countryName} ({profile.countryCode}) —{' '}
              {profile.canListUkDirectly
                ? 'International Agency with UK Regulated Branch'
                : 'International Introducing Partner'}
              :
            </strong>{' '}
            {profile.canListUkDirectly
              ? 'UK Redress & CMP verified for direct UK listings and international co-broking.'
              : 'Licensed to introduce relocating international tenants to UK lead agents on co-broking commission splits. Direct UK listings require UK Property Redress & CMP.'}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Trading / Agency Name
            </label>
            <input
              type="text"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lead Agent Name
            </label>
            <input
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          {isCloudOwner && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Legal Entity
                </label>
                <input
                  type="text"
                  value={legalEntityName}
                  onChange={(e) => setLegalEntityName(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Registration No.
                </label>
                <input
                  type="text"
                  value={companyRegNumber}
                  onChange={(e) => setCompanyRegNumber(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role Title
            </label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Accreditation Summary
            </label>
            <input
              type="text"
              value={accreditation}
              onChange={(e) => setAccreditation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Region
            </label>
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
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
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
        </div>

        {isCloudOwner && (
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Regulatory &amp; Licensing Identifiers
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Redress Scheme
                </label>
                <input
                  type="text"
                  value={redressScheme}
                  onChange={(e) => setRedressScheme(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Redress Membership No.
                </label>
                <input
                  type="text"
                  value={redressNumber}
                  onChange={(e) => setRedressNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CMP Scheme
                </label>
                <input
                  type="text"
                  value={cmpScheme}
                  onChange={(e) => setCmpScheme(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CMP Certificate No.
                </label>
                <input
                  type="text"
                  value={cmpNumber}
                  onChange={(e) => setCmpNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ICO Data Protection No.
                </label>
                <input
                  type="text"
                  value={icoNumber}
                  onChange={(e) => setIcoNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  International Regulator / Licence No.
                </label>
                <input
                  type="text"
                  value={internationalLicenseNo}
                  onChange={(e) => setInternationalLicenseNo(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {isCloudOwner && registeredPrivateProfile && (
          <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <Lock className="w-3.5 h-3.5" />
              <span>
                Private Compliance &amp; Contact Record (Isolated from Public &amp;
                Partner Views)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Compliance Email
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Direct Telephone
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Office Address
                </label>
                <input
                  type="text"
                  required
                  value={registeredOfficeAddress}
                  onChange={(e) => setRegisteredOfficeAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nominated AML / Compliance Officer
                </label>
                <input
                  type="text"
                  required
                  value={complianceOfficerName}
                  onChange={(e) => setComplianceOfficerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Agency Practice Overview
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Default Co-Broking Commission Split</span>
            <span className="font-mono text-slate-900 tabular-nums">
              {defaultSplitListing}% Listing / {100 - defaultSplitListing}% Introducing
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={70}
            step={5}
            value={defaultSplitListing}
            onChange={(e) => setDefaultSplitListing(Number(e.target.value))}
            className="w-full accent-[#1B365D]"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            Selected Partner Agencies (for Restricted Sharing)
          </p>
          <div className="flex flex-wrap gap-4">
            {otherAgents.map((id) => (
              <label
                key={id}
                className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={partnerIds.includes(id)}
                  onChange={() => togglePartner(id)}
                  className="rounded border-slate-300"
                />
                <span>
                  {agents[id].code} · {agents[id].agencyName}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
          <span>
            Non-Exclusive Landlord Charter &amp; Renters’ Rights Act accepted:
            sharing listings never transfers landlord mandates, personal PII
            remains strictly isolated, and UK lets comply with Assured Periodic
            Tenancy &amp; £7,500 pcm cap rules.
          </span>
        </div>

        {saveError && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5 text-xs text-rose-800">
            {saveError}
          </div>
        )}

        <div className="pt-2 flex items-center justify-between gap-4">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
              <Check className="w-4 h-4" />
              <span>
                {isCloudOwner
                  ? 'Agency profile saved to cloud database'
                  : 'Demo agency profile updated'}
              </span>
            </span>
          ) : (
            <span className="text-xs text-slate-500">
              {isCloudOwner
                ? 'Updates save permanently to your verified agency record.'
                : 'Demo changes apply to this browser session only.'}
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};
