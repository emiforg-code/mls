import React, { useState } from 'react';
import { Edit3, Globe, Lock, Plus, Share2 } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { PropertyListing } from '../../types';
import { PropertyImage } from '../PropertyImage';
import { ListingEditorModal } from './ListingEditorModal';
import { formatBedrooms, formatCurrencyPcm } from '../../utils/format';

export const MyListingsView: React.FC = () => {
  const { activeAgentId, agents, properties } = useNetwork();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<
    PropertyListing | undefined
  >(undefined);

  const myListings = properties.filter((p) => p.listingAgentId === activeAgentId);
  const currentAgent = agents[activeAgentId];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            My Agency Listings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage properties listed by {currentAgent.agencyName} and control
            non-exclusive sharing permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProperty(undefined);
            setEditorOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Listing</span>
        </button>
      </div>

      {myListings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No properties listed under {currentAgent.agencyName} yet.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProperty(undefined);
              setEditorOpen(true);
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg"
          >
            Add First Listing
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myListings.map((prop) => (
            <div
              key={prop.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row gap-5"
            >
              <div className="w-full lg:w-56 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <PropertyImage
                  src={prop.imageUrl}
                  alt={prop.title}
                  className="w-full aspect-[4/3]"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-700">
                        {prop.reference}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{prop.propertyType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBedrooms(prop.bedrooms)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prop.postcode}</span>
                    </div>
                    <h2 className="font-sans text-base font-semibold text-slate-900 mt-1">
                      {prop.addressLine}, {prop.city}
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">{prop.title}</p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {formatCurrencyPcm(prop.rentPcm)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Admin: {prop.adminStatus}
                    </p>
                  </div>
                </div>

                {/* Internal Landlord Privacy Note (only visible to listing agent) */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-600 flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{prop.landlordProtectedNote}</span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <Share2 className="w-3.5 h-3.5 text-[#1B365D]" />
                      <span>
                        Sharing:{' '}
                        <strong className="text-slate-900">
                          {prop.sharingScope}
                        </strong>
                        {prop.sharingScope !== 'Private' &&
                          ` (${prop.proposedSplitListing}/${prop.proposedSplitIntroducing} split)`}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {prop.publicListed
                          ? 'Visible on Public Website'
                          : 'Off-Market (Agents Only)'}
                      </span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProperty(prop);
                      setEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit &amp; Sharing Settings</span>
                  </button>
                </div>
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
