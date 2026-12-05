import React, { useEffect, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentId } from '../../types';

export const AgentProfileView: React.FC = () => {
  const { activeAgentId, agents, updateAgentProfile } = useNetwork();
  const profile = agents[activeAgentId];

  const [agentName, setAgentName] = useState(profile.agentName);
  const [agencyName, setAgencyName] = useState(profile.agencyName);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [region, setRegion] = useState(profile.region);
  const [postcodeCoverage, setPostcodeCoverage] = useState(
    profile.postcodeCoverage
  );
  const [accreditation, setAccreditation] = useState(profile.accreditation);
  const [defaultSplitListing, setDefaultSplitListing] = useState(
    profile.defaultSplitListing
  );
  const [bio, setBio] = useState(profile.bio);
  const [partnerIds, setPartnerIds] = useState<AgentId[]>(profile.partnerIds);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setAgentName(profile.agentName);
    setAgencyName(profile.agencyName);
    setRoleTitle(profile.roleTitle);
    setRegion(profile.region);
    setPostcodeCoverage(profile.postcodeCoverage);
    setAccreditation(profile.accreditation);
    setDefaultSplitListing(profile.defaultSplitListing);
    setBio(profile.bio);
    setPartnerIds(profile.partnerIds);
    setSavedNotice(false);
  }, [activeAgentId, profile]);

  const otherAgents = (Object.keys(agents) as AgentId[]).filter(
    (id) => id !== activeAgentId
  );

  const togglePartner = (id: AgentId) => {
    setPartnerIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAgentProfile(activeAgentId, {
      agentName,
      agencyName,
      roleTitle,
      region,
      postcodeCoverage,
      accreditation,
      defaultSplitListing,
      defaultSplitIntroducing: 100 - defaultSplitListing,
      bio,
      partnerIds,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-mono text-slate-500">
          {profile.code} · {profile.membershipNo} · Status: {profile.status}
        </p>
        <h1 className="font-display text-2xl font-semibold text-slate-900 mt-1">
          Agent &amp; Agency Profile
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Fictional demonstration agency profile, postcode coverage, and trusted
          partner network preferences.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Agency Name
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
              UK Accreditation (Demo)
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
            Non-Exclusive Landlord Charter accepted: This agency agrees that
            sharing listings never transfers landlord mandates and that personal
            contact details remain strictly confidential.
          </span>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
              <Check className="w-4 h-4" />
              <span>Demo agency profile updated</span>
            </span>
          ) : (
            <span className="text-xs text-slate-500">
              Changes apply across this demonstration session only.
            </span>
          )}
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};
