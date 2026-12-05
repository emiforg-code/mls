import React, { createContext, useContext, useState } from 'react';
import {
  ActivityEvent,
  AdminAgentStatus,
  AdminListingStatus,
  AgentId,
  AgentProfile,
  AgentSection,
  AppArea,
  CommissionAgreementStatus,
  ProgressionStage,
  PropertyListing,
  SharingScope,
  TenantIntroduction,
  ViewingAppointment,
} from '../types';
import {
  INITIAL_ACTIVITY,
  INITIAL_AGENTS,
  INITIAL_INTRODUCTIONS,
  INITIAL_PROPERTIES,
  INITIAL_VIEWINGS,
} from '../data/seedData';

interface NetworkContextValue {
  appArea: AppArea;
  setAppArea: (area: AppArea) => void;
  agentSection: AgentSection;
  setAgentSection: (section: AgentSection) => void;
  activeAgentId: AgentId;
  setActiveAgentId: (id: AgentId) => void;
  selectedPublicPropertyId: string | null;
  setSelectedPublicPropertyId: (id: string | null) => void;
  agents: Record<AgentId, AgentProfile>;
  properties: PropertyListing[];
  introductions: TenantIntroduction[];
  viewings: ViewingAppointment[];
  activity: ActivityEvent[];
  updateAgentProfile: (id: AgentId, updates: Partial<AgentProfile>) => void;
  adminUpdateAgentStatus: (id: AgentId, status: AdminAgentStatus) => void;
  adminUpdateListingStatus: (propertyId: string, status: AdminListingStatus) => void;
  addProperty: (
    listing: Omit<PropertyListing, 'id' | 'reference' | 'createdAt' | 'adminStatus'>
  ) => PropertyListing;
  updateProperty: (id: string, updates: Partial<PropertyListing>) => void;
  updateSharingSettings: (
    id: string,
    scope: SharingScope,
    permissionGranted: boolean,
    selectedPartners: AgentId[],
    splitListing: number,
    splitIntroducing: number
  ) => void;
  registerIntroduction: (input: {
    propertyId: string;
    introducingAgentId: AgentId;
    tenantProfileSummary: string;
    splitListingPercent: number;
    splitIntroducingPercent: number;
    notes: string;
  }) => { ok: boolean; error?: string; introduction?: TenantIntroduction };
  respondToCommissionSplit: (
    introId: string,
    decision: Exclude<CommissionAgreementStatus, 'Proposed'>,
    actorAgentId: AgentId
  ) => void;
  advanceProgressionStage: (
    introId: string,
    stage: ProgressionStage,
    offerRentPcm?: number
  ) => void;
  createViewing: (input: {
    propertyId: string;
    introductionId?: string;
    introducingAgentId?: AgentId;
    visitorType: 'Direct Tenant Enquiry (Demo)' | 'Partner Agent Introduction';
    visitorRef: string;
    date: string;
    timeSlot: string;
    notes: string;
  }) => ViewingAppointment;
  updateViewingStatus: (
    viewingId: string,
    status: ViewingAppointment['status']
  ) => void;
  resetDemoData: () => void;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [appArea, setAppArea] = useState<AppArea>('public');
  const [agentSection, setAgentSection] = useState<AgentSection>('dashboard');
  const [activeAgentId, setActiveAgentId] = useState<AgentId>('agent-a');
  const [selectedPublicPropertyId, setSelectedPublicPropertyId] = useState<
    string | null
  >(null);

  const [agents, setAgents] =
    useState<Record<AgentId, AgentProfile>>(INITIAL_AGENTS);
  const [properties, setProperties] =
    useState<PropertyListing[]>(INITIAL_PROPERTIES);
  const [introductions, setIntroductions] =
    useState<TenantIntroduction[]>(INITIAL_INTRODUCTIONS);
  const [viewings, setViewings] =
    useState<ViewingAppointment[]>(INITIAL_VIEWINGS);
  const [activity, setActivity] = useState<ActivityEvent[]>(INITIAL_ACTIVITY);

  const pushActivity = (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const newEvent: ActivityEvent = {
      ...event,
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    setActivity((prev) => [newEvent, ...prev]);
  };

  const updateAgentProfile = (id: AgentId, updates: Partial<AgentProfile>) => {
    setAgents((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...updates },
    }));
    pushActivity({
      actorId: id,
      category: 'Admin',
      summary: `${agents[id].agencyName} updated agency profile`,
      detail: `Updated agency profile settings and collaboration preferences.`,
    });
  };

  const adminUpdateAgentStatus = (id: AgentId, status: AdminAgentStatus) => {
    setAgents((prev) => ({
      ...prev,
      [id]: { ...prev[id], status },
    }));
    pushActivity({
      actorId: 'admin',
      category: 'Admin',
      summary: `Admin set ${agents[id].code} (${agents[id].agencyName}) to ${status}`,
      detail: `Demonstration compliance review updated agency status to ${status}.`,
    });
  };

  const adminUpdateListingStatus = (
    propertyId: string,
    adminStatus: AdminListingStatus
  ) => {
    const prop = properties.find((p) => p.id === propertyId);
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, adminStatus } : p))
    );
    if (prop) {
      pushActivity({
        actorId: 'admin',
        propertyId,
        category: 'Admin',
        summary: `Admin marked ${prop.reference} as ${adminStatus}`,
        detail: `Listing review status changed to ${adminStatus} for ${prop.addressLine}.`,
      });
    }
  };

  const addProperty: NetworkContextValue['addProperty'] = (input) => {
    const id = `prop-${Date.now()}`;
    const cleanPostcode = input.postcode.split(' ')[0]?.toUpperCase() || 'UK';
    const refNum = Math.floor(100 + Math.random() * 899);
    const newListing: PropertyListing = {
      ...input,
      id,
      reference: `MLS-${cleanPostcode}-${refNum}`,
      adminStatus: 'Verified',
      createdAt: new Date().toISOString(),
    };
    setProperties((prev) => [newListing, ...prev]);
    pushActivity({
      actorId: input.listingAgentId,
      propertyId: id,
      category: 'Listing',
      summary: `${agents[input.listingAgentId].code} added ${newListing.reference}`,
      detail: `New ${newListing.propertyType.toLowerCase()} in ${newListing.area} (£${newListing.rentPcm.toLocaleString()} pcm) added with sharing scope: ${newListing.sharingScope}.`,
    });
    return newListing;
  };

  const updateProperty = (id: string, updates: Partial<PropertyListing>) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        // Enforce non-exclusive rule: listingAgentId cannot be reassigned via general edit
        return { ...p, ...updates, listingAgentId: p.listingAgentId };
      })
    );
    const target = properties.find((p) => p.id === id);
    if (target) {
      pushActivity({
        actorId: target.listingAgentId,
        propertyId: id,
        category: 'Listing',
        summary: `${agents[target.listingAgentId].code} updated ${target.reference}`,
        detail: `Property details or availability updated for ${target.addressLine}.`,
      });
    }
  };

  const updateSharingSettings = (
    id: string,
    sharingScope: SharingScope,
    sharingPermissionGranted: boolean,
    selectedPartnerIds: AgentId[],
    proposedSplitListing: number,
    proposedSplitIntroducing: number
  ) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;
    setProperties((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              sharingScope,
              sharingPermissionGranted:
                sharingScope === 'Private' ? false : sharingPermissionGranted,
              selectedPartnerIds,
              proposedSplitListing,
              proposedSplitIntroducing,
            }
          : p
      )
    );
    pushActivity({
      actorId: target.listingAgentId,
      propertyId: id,
      category: 'Sharing',
      summary: `${target.reference} sharing set to ${sharingScope}`,
      detail:
        sharingScope === 'Private'
          ? `Sharing disabled — listing retained strictly internal to ${agents[target.listingAgentId].agencyName}.`
          : `Sharing enabled (${sharingScope}) with ${proposedSplitListing}/${proposedSplitIntroducing} proposed fee split.`,
    });
  };

  const registerIntroduction: NetworkContextValue['registerIntroduction'] = ({
    propertyId,
    introducingAgentId,
    tenantProfileSummary,
    splitListingPercent,
    splitIntroducingPercent,
    notes,
  }) => {
    const property = properties.find((p) => p.id === propertyId);
    if (!property) {
      return { ok: false, error: 'Property not found.' };
    }
    if (property.listingAgentId === introducingAgentId) {
      return {
        ok: false,
        error:
          'You are already the original listing agent for this property. Introductions are for partner collaboration.',
      };
    }
    if (!property.sharingPermissionGranted || property.sharingScope === 'Private') {
      return {
        ok: false,
        error:
          'Sharing permission has not been granted by the listing agent for this property.',
      };
    }
    if (
      property.sharingScope === 'Selected Partners' &&
      !property.selectedPartnerIds.includes(introducingAgentId)
    ) {
      return {
        ok: false,
        error:
          'This property is restricted to selected partner agencies only.',
      };
    }
    if (splitListingPercent + splitIntroducingPercent !== 100) {
      return {
        ok: false,
        error: 'Commission split percentages must total 100%.',
      };
    }

    const introId = `intro-${Date.now()}`;
    const refNum = Math.floor(1000 + Math.random() * 8999);
    const nowIso = new Date().toISOString();
    const newIntro: TenantIntroduction = {
      id: introId,
      propertyId,
      listingAgentId: property.listingAgentId,
      introducingAgentId,
      anonymisedTenantRef: `TEN-${refNum}`,
      tenantProfileSummary,
      introducedAt: nowIso,
      splitListingPercent,
      splitIntroducingPercent,
      commissionStatus: 'Proposed',
      stage: 'Introduction Logged',
      notes,
    };

    setIntroductions((prev) => [newIntro, ...prev]);
    pushActivity({
      actorId: introducingAgentId,
      propertyId,
      category: 'Introduction',
      summary: `Tenant introduction ${newIntro.anonymisedTenantRef} logged by ${agents[introducingAgentId].code}`,
      detail: `${agents[introducingAgentId].agencyName} registered anonymised applicant ${newIntro.anonymisedTenantRef} against ${property.reference} (Listed by ${agents[property.listingAgentId].code}). Proposed split: ${splitListingPercent}/${splitIntroducingPercent}.`,
    });

    return { ok: true, introduction: newIntro };
  };

  const respondToCommissionSplit = (
    introId: string,
    decision: Exclude<CommissionAgreementStatus, 'Proposed'>,
    actorAgentId: AgentId
  ) => {
    const intro = introductions.find((i) => i.id === introId);
    if (!intro) return;
    const prop = properties.find((p) => p.id === intro.propertyId);
    const nowIso = new Date().toISOString();

    setIntroductions((prev) =>
      prev.map((i) =>
        i.id === introId
          ? {
              ...i,
              commissionStatus: decision,
              commissionAgreedAt: decision === 'Agreed' ? nowIso : undefined,
              commissionAgreedBy: decision === 'Agreed' ? actorAgentId : undefined,
            }
          : i
      )
    );

    pushActivity({
      actorId: actorAgentId,
      propertyId: intro.propertyId,
      category: 'Commission',
      summary: `Commission split ${decision.toLowerCase()} for ${intro.anonymisedTenantRef}`,
      detail: `${agents[actorAgentId].agencyName} ${decision.toLowerCase()} the ${intro.splitListingPercent}/${intro.splitIntroducingPercent} commission split on ${prop?.reference ?? intro.propertyId}.`,
    });
  };

  const advanceProgressionStage = (
    introId: string,
    stage: ProgressionStage,
    offerRentPcm?: number
  ) => {
    const intro = introductions.find((i) => i.id === introId);
    if (!intro) return;
    const prop = properties.find((p) => p.id === intro.propertyId);

    setIntroductions((prev) =>
      prev.map((i) =>
        i.id === introId
          ? {
              ...i,
              stage,
              offerRentPcm: offerRentPcm ?? i.offerRentPcm,
            }
          : i
      )
    );

    pushActivity({
      actorId: intro.listingAgentId,
      propertyId: intro.propertyId,
      category: 'Progression',
      summary: `${intro.anonymisedTenantRef} moved to ${stage}`,
      detail: `Progression updated on ${prop?.reference ?? intro.propertyId}${offerRentPcm ? ` at £${offerRentPcm.toLocaleString()} pcm` : ''}.`,
    });
  };

  const createViewing: NetworkContextValue['createViewing'] = (input) => {
    const prop = properties.find((p) => p.id === input.propertyId);
    const listingAgentId = prop?.listingAgentId ?? 'agent-a';
    const newViewing: ViewingAppointment = {
      ...input,
      id: `view-${Date.now()}`,
      listingAgentId,
      status: input.visitorType === 'Direct Tenant Enquiry (Demo)' ? 'Requested' : 'Confirmed',
    };
    setViewings((prev) => [newViewing, ...prev]);

    pushActivity({
      actorId: input.introducingAgentId ?? 'public',
      propertyId: input.propertyId,
      category: 'Viewing',
      summary: `Viewing ${newViewing.status.toLowerCase()} for ${prop?.reference ?? input.propertyId}`,
      detail: `${input.date} at ${input.timeSlot} · ${input.visitorRef}. Hosted by ${agents[listingAgentId].agencyName}.`,
    });

    return newViewing;
  };

  const updateViewingStatus = (
    viewingId: string,
    status: ViewingAppointment['status']
  ) => {
    const v = viewings.find((item) => item.id === viewingId);
    setViewings((prev) =>
      prev.map((item) => (item.id === viewingId ? { ...item, status } : item))
    );
    if (v) {
      const prop = properties.find((p) => p.id === v.propertyId);
      pushActivity({
        actorId: v.listingAgentId,
        propertyId: v.propertyId,
        category: 'Viewing',
        summary: `Viewing marked ${status} (${prop?.reference ?? v.propertyId})`,
        detail: `${v.date} at ${v.timeSlot} · ${v.visitorRef}.`,
      });
    }
  };

  const resetDemoData = () => {
    setAgents(INITIAL_AGENTS);
    setProperties(INITIAL_PROPERTIES);
    setIntroductions(INITIAL_INTRODUCTIONS);
    setViewings(INITIAL_VIEWINGS);
    setActivity(INITIAL_ACTIVITY);
    setActiveAgentId('agent-a');
    setSelectedPublicPropertyId(null);
  };

  return (
    <NetworkContext.Provider
      value={{
        appArea,
        setAppArea,
        agentSection,
        setAgentSection,
        activeAgentId,
        setActiveAgentId,
        selectedPublicPropertyId,
        setSelectedPublicPropertyId,
        agents,
        properties,
        introductions,
        viewings,
        activity,
        updateAgentProfile,
        adminUpdateAgentStatus,
        adminUpdateListingStatus,
        addProperty,
        updateProperty,
        updateSharingSettings,
        registerIntroduction,
        respondToCommissionSplit,
        advanceProgressionStage,
        createViewing,
        updateViewingStatus,
        resetDemoData,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useNetwork must be used inside NetworkProvider');
  }
  return ctx;
};
