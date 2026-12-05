import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { AgentId, PropertyListing, PropertyType, SharingScope } from '../../types';

interface ListingEditorModalProps {
  existingListing?: PropertyListing;
  onClose: () => void;
}

const DEMO_PHOTO_CHOICES = [
  {
    label: 'Kensington Georgian Apartment',
    url: '/src/assets/images/prop_kensington_apartment_1796307180008.jpg',
  },
  {
    label: 'Clapham Victorian Terraced House',
    url: '/src/assets/images/prop_clapham_house_1796307178861.jpg',
  },
  {
    label: 'Canary Wharf Docklands Flat',
    url: '/src/assets/images/prop_canary_wharf_flat_1796307178849.jpg',
  },
  {
    label: 'Islington Period Maisonette',
    url: '/src/assets/images/prop_islington_maisonette_1796307179556.jpg',
  },
  {
    label: 'Shoreditch Crittall Studio',
    url: '/src/assets/images/prop_shoreditch_studio_1796307178813.jpg',
  },
  {
    label: 'Manchester Didsbury Townhouse',
    url: '/src/assets/images/prop_didsbury_townhouse_1796307179118.jpg',
  },
];

export const ListingEditorModal: React.FC<ListingEditorModalProps> = ({
  existingListing,
  onClose,
}) => {
  const { activeAgentId, agents, addProperty, updateProperty, updateSharingSettings } =
    useNetwork();

  const otherAgents = (Object.keys(agents) as AgentId[]).filter(
    (id) => id !== (existingListing?.listingAgentId ?? activeAgentId)
  );

  const [title, setTitle] = useState(
    existingListing?.title ?? 'Period Two-Bedroom Apartment'
  );
  const [addressLine, setAddressLine] = useState(
    existingListing?.addressLine ?? '42 Holland Park Avenue'
  );
  const [area, setArea] = useState(existingListing?.area ?? 'Holland Park');
  const [city, setCity] = useState(existingListing?.city ?? 'London');
  const [postcode, setPostcode] = useState(existingListing?.postcode ?? 'W11 3QY');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    existingListing?.propertyType ?? 'Apartment'
  );
  const [bedrooms, setBedrooms] = useState(existingListing?.bedrooms ?? 2);
  const [bathrooms, setBathrooms] = useState(existingListing?.bathrooms ?? 1);
  const [rentPcm, setRentPcm] = useState(existingListing?.rentPcm ?? 2850);
  const [furnishing, setFurnishing] = useState<PropertyListing['furnishing']>(
    existingListing?.furnishing ?? 'Furnished'
  );
  const [epcRating, setEpcRating] = useState<PropertyListing['epcRating']>(
    existingListing?.epcRating ?? 'B'
  );
  const [councilTaxBand, setCouncilTaxBand] = useState(
    existingListing?.councilTaxBand ?? 'Band E (RBKC)'
  );
  const [availableFrom, setAvailableFrom] = useState(
    existingListing?.availableFrom ?? '10 Jan 2027'
  );
  const [imageUrl, setImageUrl] = useState(
    existingListing?.imageUrl ?? DEMO_PHOTO_CHOICES[0].url
  );
  const [description, setDescription] = useState(
    existingListing?.description ??
      'Well-proportioned residential letting featuring bright reception room, modern fitted kitchen, and convenient transport links.'
  );
  const [featuresRaw, setFeaturesRaw] = useState(
    existingListing?.features.join(', ') ??
      'High ceilings, Fitted kitchen, Double glazing, Close to Underground'
  );

  const [sharingScope, setSharingScope] = useState<SharingScope>(
    existingListing?.sharingScope ?? 'Open Network'
  );
  const [sharingPermissionGranted, setSharingPermissionGranted] = useState<boolean>(
    existingListing?.sharingPermissionGranted ?? true
  );
  const [selectedPartnerIds, setSelectedPartnerIds] = useState<AgentId[]>(
    existingListing?.selectedPartnerIds ?? otherAgents
  );
  const [splitListing, setSplitListing] = useState<number>(
    existingListing?.proposedSplitListing ?? 50
  );
  const [publicListed, setPublicListed] = useState<boolean>(
    existingListing?.publicListed ?? true
  );
  const [landlordProtectedNote, setLandlordProtectedNote] = useState(
    existingListing?.landlordProtectedNote ??
      `Private Landlord Instruction Ref: LND-DEMO-${Math.floor(100 + Math.random() * 899)} (Protected — never visible to partner agents).`
  );

  const splitIntroducing = 100 - splitListing;

  const togglePartner = (partnerId: AgentId) => {
    setSelectedPartnerIds((prev) =>
      prev.includes(partnerId)
        ? prev.filter((id) => id !== partnerId)
        : [...prev, partnerId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const features = featuresRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const effectivePermission =
      sharingScope === 'Private' ? false : sharingPermissionGranted;

    if (existingListing) {
      updateProperty(existingListing.id, {
        title,
        addressLine,
        area,
        city,
        postcode,
        propertyType,
        bedrooms: propertyType === 'Studio' ? 0 : bedrooms,
        bathrooms,
        rentPcm,
        furnishing,
        epcRating,
        councilTaxBand,
        availableFrom,
        imageUrl,
        description,
        features,
        publicListed,
        landlordProtectedNote,
      });
      updateSharingSettings(
        existingListing.id,
        sharingScope,
        effectivePermission,
        selectedPartnerIds,
        splitListing,
        splitIntroducing
      );
    } else {
      addProperty({
        title,
        addressLine,
        area,
        city,
        postcode,
        propertyType,
        bedrooms: propertyType === 'Studio' ? 0 : bedrooms,
        bathrooms,
        rentPcm,
        depositWeeks: 5,
        furnishing,
        epcRating,
        councilTaxBand,
        availableFrom,
        minTermMonths: 12,
        imageUrl,
        description,
        features,
        listingAgentId: activeAgentId,
        sharingScope,
        selectedPartnerIds,
        sharingPermissionGranted: effectivePermission,
        proposedSplitListing: splitListing,
        proposedSplitIntroducing: splitIntroducing,
        publicListed,
        landlordProtectedNote,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-modal-title"
    >
      <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl my-8 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2
              id="listing-modal-title"
              className="font-sans text-base font-semibold text-slate-900"
            >
              {existingListing
                ? `Edit Listing · ${existingListing.reference}`
                : 'Add New Rental Listing'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Original listing agent:{' '}
              <span className="font-medium text-slate-800">
                {agents[existingListing?.listingAgentId ?? activeAgentId].agencyName}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Property Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-500">
              Property Particulars
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Listing Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street Address (Public Line)
                </label>
                <input
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Area / Neighbourhood
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Postcode
                  </label>
                  <input
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="House">House</option>
                  <option value="Flat">Flat</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Studio">Studio</option>
                  <option value="Maisonette">Maisonette</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Beds
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    disabled={propertyType === 'Studio'}
                    value={propertyType === 'Studio' ? 0 : bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Baths
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    EPC
                  </label>
                  <select
                    value={epcRating}
                    onChange={(e) =>
                      setEpcRating(e.target.value as PropertyListing['epcRating'])
                    }
                    className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Rent (£ PCM)
                </label>
                <input
                  type="number"
                  min={500}
                  step={50}
                  value={rentPcm}
                  onChange={(e) => setRentPcm(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Furnishing
                </label>
                <select
                  value={furnishing}
                  onChange={(e) =>
                    setFurnishing(e.target.value as PropertyListing['furnishing'])
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Furnished">Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Part-Furnished">Part-Furnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Council Tax Band
                </label>
                <input
                  type="text"
                  value={councilTaxBand}
                  onChange={(e) => setCouncilTaxBand(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Available From
                </label>
                <input
                  type="text"
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sample Photograph
                </label>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {DEMO_PHOTO_CHOICES.map((choice) => (
                    <option key={choice.url} value={choice.url}>
                      {choice.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Key Features (comma-separated)
                </label>
                <input
                  type="text"
                  value={featuresRaw}
                  onChange={(e) => setFeaturesRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Non-Exclusive Sharing & Commission Split */}
          <div className="pt-5 border-t border-slate-200 space-y-4">
            <h3 className="text-xs font-semibold text-slate-500">
              Non-Exclusive Network Sharing &amp; Commission Terms
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['Private', 'Selected Partners', 'Open Network'] as SharingScope[]).map(
                (scope) => {
                  const active = sharingScope === scope;
                  return (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => {
                        setSharingScope(scope);
                        setSharingPermissionGranted(scope !== 'Private');
                      }}
                      className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-left transition-colors ${
                        active
                          ? 'border-[#1B365D] bg-[#1B365D]/5 text-[#1B365D]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {scope}
                    </button>
                  );
                }
              )}
            </div>

            {sharingScope !== 'Private' && (
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sharingPermissionGranted}
                    onChange={(e) =>
                      setSharingPermissionGranted(e.target.checked)
                    }
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span>
                    <strong className="font-semibold text-slate-900">
                      Listing Agent Sharing Permission Granted:
                    </strong>{' '}
                    I confirm landlord authorisation to accept non-exclusive
                    tenant introductions from partner agencies while retaining
                    sole landlord representation.
                  </span>
                </label>

                {sharingScope === 'Selected Partners' && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-700 mb-2">
                      Select Permitted Partner Agencies:
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {otherAgents.map((partnerId) => (
                        <label
                          key={partnerId}
                          className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedPartnerIds.includes(partnerId)}
                            onChange={() => togglePartner(partnerId)}
                            className="rounded border-slate-300"
                          />
                          <span>
                            {agents[partnerId].code} · {agents[partnerId].agencyName}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                    <span>Proposed Commission Split</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {splitListing}% Listing / {splitIntroducing}% Introducing
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={70}
                    step={5}
                    value={splitListing}
                    onChange={(e) => setSplitListing(Number(e.target.value))}
                    className="w-full accent-[#1B365D]"
                  />
                </div>
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={publicListed}
                onChange={(e) => setPublicListed(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Publish property on the Public Tenant Website</span>
            </label>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Private Landlord Instruction Note (Internal Only)</span>
              </label>
              <input
                type="text"
                value={landlordProtectedNote}
                onChange={(e) => setLandlordProtectedNote(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
            >
              {existingListing ? 'Save Listing Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
