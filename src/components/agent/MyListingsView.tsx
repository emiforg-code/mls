import React, { useState } from 'react';
import { Cloud, Edit3, Globe, Globe2, Lock, Plus, Search } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing, SharingScope } from '../../types';
import { PropertyImage } from '../PropertyImage';
import { CommissionSplitBar } from '../CommissionSplitBar';
import { ListingEditorModal } from './ListingEditorModal';
import { formatBedrooms, formatCurrencyPcm } from '../../utils/format';

export const MyListingsView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    updateSharingSettings,
    setAgentSection,
  } = useNetwork();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<
    PropertyListing | undefined
  >(undefined);

  const myListings = properties.filter(
    (p) => p.listingAgentId === activeAgentId
  );
  const currentAgent = agents[activeAgentId];
  const canListUkDirectly =
    currentAgent.status !== 'Suspended' &&
    currentAgent.canListUkDirectly !== false;

  const handleQuickScopeChange = (
    prop: PropertyListing,
    scope: SharingScope
  ) => {
    const partners =
      scope === 'Selected Partners' && prop.selectedPartnerIds.length === 0
        ? currentAgent.partnerIds
        : prop.selectedPartnerIds;
    void updateSharingSettings(
      prop.id,
      scope,
      scope !== 'Private',
      partners,
      prop.proposedSplitListing,
      prop.proposedSplitIntroducing
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            My Listings
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {currentAgent.agencyName} · First agent to upload each unit keeps
            sole listing priority (no repeated listings)
          </p>
        </div>

        {canListUkDirectly && (
          <button
            type="button"
            onClick={() => {
              setEditingProperty(undefined);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add Listing</span>
          </button>
        )}
      </div>

      {!canListUkDirectly ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#102B4E]">
            <Globe2 className="w-4 h-4 text-blue-700" />
            <span>
              {currentAgent.status === 'Suspended'
                ? 'Account Currently Suspended'
                : currentAgent.accountRole === 'landlord'
                ? 'Private Residential Landlord Account'
                : 'International Introducing Partner Account'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
            {currentAgent.status === 'Suspended'
              ? 'New UK listings cannot be published while your agency status is Suspended. Please contact network compliance.'
              : currentAgent.accountRole === 'landlord'
              ? 'Private landlords remain confidential and instruct a UK-regulated lead letting agency (with TPO/PRS Redress & Client Money Protection) to market properties directly on mols.network. Use the Landlord Portal to submit or assign instructions.'
              : 'Under UK lettings legislation, direct UK property marketing requires a UK-registered Property Redress Scheme (TPO/PRS) and Client Money Protection (CMP). As an International Introducing Partner, your agency can immediately search all shared UK homes, book joint viewings, and earn agreed co-broking commission splits by introducing relocating clients.'}
          </p>
          {currentAgent.status !== 'Suspended' && (
            <button
              type="button"
              onClick={() => setAgentSection('network-search')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E]"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Browse Shared Network Listings</span>
            </button>
          )}
        </div>
      ) : myListings.length === 0 ? (
        <div className="bg-white border border-purple-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            No listings under {currentAgent.agencyName}.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProperty(undefined);
              setEditorOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg"
          >
            Add First Listing
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {myListings.map((prop) => (
            <div
              key={prop.id}
              className="bg-white border border-purple-200/80 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
            >
              {/* Thumbnail + Core Info */}
              <div className="lg:col-span-5 flex items-center gap-3.5 min-w-0">
                <div className="w-24 h-18 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <PropertyImage
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-full h-full aspect-[4/3]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                    <span className="font-semibold text-purple-900">
                      {prop.reference}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatBedrooms(prop.bedrooms)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{prop.postcode}</span>
                    {prop.isCloudPersisted && (
                      <span
                        title="Saved persistently in cloud database"
                        className="inline-flex items-center gap-0.5 text-emerald-700 font-sans font-semibold"
                      >
                        <Cloud className="w-3 h-3" />
                        <span>Saved</span>
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                    {prop.addressLine}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                    <span className="font-mono font-semibold text-pink-700 tabular-nums">
                      {formatCurrencyPcm(prop.rentPcm)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                        prop.adminStatus === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : prop.adminStatus === 'Pending Review'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {prop.adminStatus}
                    </span>
                    <span
                      title={prop.landlordProtectedNote}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 cursor-help"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Landlord Private</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Inline Sharing Segmented Toggle + Always Visible Partner Commission Offered */}
              <div className="lg:col-span-4 space-y-2">
                <div className="flex items-center gap-1 p-1 bg-purple-50 border border-purple-100 rounded-lg w-fit">
                  {(
                    [
                      { id: 'Private', label: 'Private' },
                      { id: 'Selected Partners', label: 'Partners' },
                      { id: 'Open Network', label: 'Open' },
                    ] as { id: SharingScope; label: string }[]
                  ).map((opt) => {
                    const active = prop.sharingScope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleQuickScopeChange(prop, opt.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                          active
                            ? opt.id === 'Private'
                              ? 'bg-slate-800 text-white'
                              : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                            : 'text-purple-800 hover:text-purple-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <CommissionSplitBar
                    listingPercent={prop.proposedSplitListing}
                    introducingPercent={prop.proposedSplitIntroducing}
                    compact
                    theme="purple"
                  />
                  {prop.sharingScope === 'Private' && (
                    <p className="text-[10px] text-slate-500">
                      Private mode · {prop.proposedSplitIntroducing}% partner
                      offer applies when shared
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="lg:col-span-3 flex items-center lg:justify-end gap-2">
                <span
                  title={
                    prop.publicListed
                      ? 'Visible on Public Website'
                      : 'Hidden from Public Website'
                  }
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded ${
                    prop.publicListed
                      ? 'text-purple-800 bg-purple-100'
                      : 'text-slate-500 bg-slate-100'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>{prop.publicListed ? 'Public' : 'Hidden'}</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setEditingProperty(prop);
                    setEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-purple-900 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editorOpen && (
        <ListingEditorModal
          existingListing={editingProperty}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  );
};
