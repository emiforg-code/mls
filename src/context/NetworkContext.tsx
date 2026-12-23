import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  ActivityEvent,
  AdminAgentStatus,
  AdminListingStatus,
  AgencyRegistrationInput,
  AgentId,
  AgentPrivateProfile,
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
import {
  clampAdvertisedRentPcm,
  findDuplicateUnitListing,
  getStatutoryDepositCapWeeks,
  MAX_ADVERTISED_RENT_PCM,
} from '../utils/tenancyLaws';
import {
  adminUpdateAgencyStatusInFirestore,
  adminUpdateListingStatusInFirestore,
  createListingInFirestore,
  fetchAgentAccessibleListings,
  fetchDirectoryAgencies,
  fetchOwnAgencyPrivateProfile,
  fetchOwnAgencyProfile,
  fetchPublicVerifiedListings,
  isAdminEmail,
  registerAgencyInFirestore,
  updateAgencyProfileInFirestore,
  updateListingInFirestore,
} from '../services/firestoreAgents';

interface NetworkContextValue {
  appArea: AppArea;
  setAppArea: (area: AppArea) => void;
  agentSection: AgentSection;
  setAgentSection: (section: AgentSection) => void;
  activeAgentId: AgentId;
  setActiveAgentId: (id: AgentId) => void;
  selectedPublicPropertyId: string | null;
  setSelectedPublicPropertyId: (id: string | null) => void;
  selectedGuideId: string | null;
  setSelectedGuideId: (id: string | null) => void;
  openGuideArticle: (guideId?: string | null) => void;

  // Firebase Auth & Real Agency State
  authReady: boolean;
  firebaseUser: User | null;
  authLoading: boolean;
  authError: string | null;
  isAdminUser: boolean;
  registeredAgency: AgentProfile | null;
  registeredPrivateProfile: AgentPrivateProfile | null;
  needsAgencyOnboarding: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutAgent: () => Promise<void>;
  registerAgency: (input: AgencyRegistrationInput) => Promise<{ ok: boolean; error?: string }>;
  refreshCloudData: () => Promise<void>;

  agents: Record<AgentId, AgentProfile>;
  properties: PropertyListing[];
  introductions: TenantIntroduction[];
  viewings: ViewingAppointment[];
  activity: ActivityEvent[];
  updateAgentProfile: (
    id: AgentId,
    updates: Partial<AgentProfile>,
    privateUpdates?: Partial<AgentPrivateProfile>
  ) => Promise<void>;
  adminUpdateAgentStatus: (id: AgentId, status: AdminAgentStatus) => Promise<void>;
  adminUpdateListingStatus: (
    propertyId: string,
    status: AdminListingStatus
  ) => Promise<void>;
  addProperty: (
    listing: Omit<PropertyListing, 'id' | 'reference' | 'createdAt' | 'adminStatus'>
  ) => Promise<PropertyListing>;
  updateProperty: (id: string, updates: Partial<PropertyListing>) => Promise<void>;
  updateSharingSettings: (
    id: string,
    scope: SharingScope,
    permissionGranted: boolean,
    selectedPartners: AgentId[],
    splitListing: number,
    splitIntroducing: number
  ) => Promise<void>;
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
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [registeredAgency, setRegisteredAgency] = useState<AgentProfile | null>(null);
  const [registeredPrivateProfile, setRegisteredPrivateProfile] =
    useState<AgentPrivateProfile | null>(null);

  const [demoAgents, setDemoAgents] =
    useState<Record<AgentId, AgentProfile>>(INITIAL_AGENTS);
  const [cloudAgencies, setCloudAgencies] = useState<Record<string, AgentProfile>>({});

  const [demoProperties, setDemoProperties] =
    useState<PropertyListing[]>(INITIAL_PROPERTIES);
  const [cloudProperties, setCloudProperties] = useState<PropertyListing[]>([]);

  const [introductions, setIntroductions] =
    useState<TenantIntroduction[]>(INITIAL_INTRODUCTIONS);
  const [viewings, setViewings] =
    useState<ViewingAppointment[]>(INITIAL_VIEWINGS);
  const [activity, setActivity] = useState<ActivityEvent[]>(INITIAL_ACTIVITY);

  const isAdminUser = Boolean(
    firebaseUser?.emailVerified && isAdminEmail(firebaseUser.email)
  );
  const needsAgencyOnboarding = Boolean(firebaseUser && !registeredAgency);

  const agents: Record<AgentId, AgentProfile> = {
    ...demoAgents,
    ...cloudAgencies,
    ...(registeredAgency ? { [registeredAgency.id]: registeredAgency } : {}),
  };

  const properties: PropertyListing[] = [
    ...cloudProperties,
    ...demoProperties,
  ];

  const openGuideArticle = (guideId: string | null = null) => {
    setSelectedGuideId(guideId);
    setAppArea('guides');
  };

  const pushActivity = (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const newEvent: ActivityEvent = {
      ...event,
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    setActivity((prev) => [newEvent, ...prev]);
  };

  const loadCloudState = useCallback(async (user: User | null) => {
    const admin = Boolean(user?.emailVerified && isAdminEmail(user?.email));

    const [dirRes, publicRes] = await Promise.allSettled([
      fetchDirectoryAgencies(admin),
      fetchPublicVerifiedListings(),
    ]);

    const dirAgencies = dirRes.status === 'fulfilled' ? dirRes.value : [];
    const publicListings = publicRes.status === 'fulfilled' ? publicRes.value : [];

    const agencyMap: Record<string, AgentProfile> = {};
    for (const a of dirAgencies) {
      agencyMap[a.id] = a;
    }

    if (user) {
      const [ownAgencyRes, ownPrivateRes, agentListingsRes] =
        await Promise.allSettled([
          fetchOwnAgencyProfile(user.uid),
          fetchOwnAgencyPrivateProfile(user.uid),
          fetchAgentAccessibleListings(user.uid, admin),
        ]);

      const ownAgency =
        ownAgencyRes.status === 'fulfilled' ? ownAgencyRes.value : null;
      const ownPrivate =
        ownPrivateRes.status === 'fulfilled' ? ownPrivateRes.value : null;
      const agentListings =
        agentListingsRes.status === 'fulfilled' ? agentListingsRes.value : [];

      if (ownAgency) {
        agencyMap[ownAgency.id] = ownAgency;
        setRegisteredAgency(ownAgency);
        setActiveAgentId(ownAgency.id);
      } else if (ownAgencyRes.status === 'fulfilled') {
        setRegisteredAgency(null);
      }
      setRegisteredPrivateProfile(ownPrivate);

      const mergedListings = new Map<string, PropertyListing>();
      for (const p of [...agentListings, ...publicListings]) {
        mergedListings.set(p.id, p);
      }
      setCloudProperties(Array.from(mergedListings.values()));
    } else {
      setRegisteredAgency(null);
      setRegisteredPrivateProfile(null);
      setCloudProperties(publicListings);
    }

    setCloudAgencies(agencyMap);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      void loadCloudState(user);
    });
    return unsubscribe;
  }, [loadCloudState]);

  const refreshCloudData = async () => {
    await loadCloudState(auth.currentUser);
  };

  const signInWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (msg.includes('popup-closed-by-user')) {
        return;
      }
      if (msg.includes('popup-blocked')) {
        setAuthError(
          'Your browser blocked the Google sign-in window. Please allow pop-ups for this site and try again.'
        );
      } else if (msg.includes('unauthorized-domain')) {
        setAuthError(
          'This domain is not yet authorised in Firebase Authentication. Add your custom domain (mols.network) in Firebase Console → Authentication → Settings → Authorised domains.'
        );
      } else if (msg.includes('operation-not-supported-in-this-environment')) {
        setAuthError(
          'Google pop-up sign-in is blocked in this embedded browser view. Open the site directly in a full browser tab to sign in.'
        );
      } else if (!msg.includes('cancelled-popup-request')) {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutAgent = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setRegisteredAgency(null);
      setRegisteredPrivateProfile(null);
      setActiveAgentId('agent-a');
      await loadCloudState(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setAuthLoading(false);
    }
  };

  const registerAgency: NetworkContextValue['registerAgency'] = async (input) => {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, error: 'Please sign in with Google first.' };
    }
    if (!user.emailVerified) {
      return {
        ok: false,
        error: 'A verified email account is required before agency registration.',
      };
    }

    try {
      const { agency, privateInfo } = await registerAgencyInFirestore(
        user.uid,
        input,
        isAdminUser
      );
      setRegisteredAgency(agency);
      setRegisteredPrivateProfile(privateInfo);
      setCloudAgencies((prev) => ({ ...prev, [agency.id]: agency }));
      setActiveAgentId(agency.id);
      pushActivity({
        actorId: agency.id,
        category: 'Admin',
        summary: `Registered ${agency.agencyName} (${agency.jurisdictionType})`,
        detail: `${agency.agencyName} completed UK/International legal onboarding and saved their agency profile.`,
      });
      return { ok: true };
    } catch (err) {
      let readable =
        err instanceof Error
          ? err.message
          : 'Unable to save agency registration.';
      try {
        const parsed = JSON.parse(readable) as { error?: string };
        if (parsed && typeof parsed.error === 'string') {
          readable = parsed.error;
        }
      } catch {
        // plain string message
      }
      if (readable.includes('Missing or insufficient permissions')) {
        readable =
          'Could not save your profile due to missing permissions. Please verify all required fields and try again.';
      }
      return {
        ok: false,
        error: readable,
      };
    }
  };

  const updateAgentProfile: NetworkContextValue['updateAgentProfile'] = async (
    id,
    updates,
    privateUpdates
  ) => {
    const target = agents[id];
    if (target?.isRegisteredAccount && firebaseUser?.uid === id) {
      await updateAgencyProfileInFirestore(id, updates, privateUpdates);
      setRegisteredAgency((prev) => (prev ? { ...prev, ...updates } : prev));
      setCloudAgencies((prev) => ({
        ...prev,
        [id]: { ...(prev[id] ?? target), ...updates },
      }));
      if (privateUpdates) {
        setRegisteredPrivateProfile((prev) =>
          prev ? { ...prev, ...privateUpdates } : prev
        );
      }
    } else {
      setDemoAgents((prev) => ({
        ...prev,
        [id]: { ...prev[id], ...updates },
      }));
    }

    pushActivity({
      actorId: id,
      category: 'Admin',
      summary: `${agents[id]?.agencyName ?? id} updated agency profile`,
      detail: `Updated agency profile settings and collaboration preferences.`,
    });
  };

  const adminUpdateAgentStatus: NetworkContextValue['adminUpdateAgentStatus'] = async (
    id,
    status
  ) => {
    const target = agents[id];
    if (target?.isRegisteredAccount) {
      await adminUpdateAgencyStatusInFirestore(id, status);
      setCloudAgencies((prev) => ({
        ...prev,
        [id]: { ...(prev[id] ?? target), status },
      }));
      if (registeredAgency?.id === id) {
        setRegisteredAgency((prev) => (prev ? { ...prev, status } : prev));
      }
    } else {
      setDemoAgents((prev) => ({
        ...prev,
        [id]: { ...prev[id], status },
      }));
    }

    pushActivity({
      actorId: 'admin',
      category: 'Admin',
      summary: `Admin set ${agents[id]?.code ?? id} (${agents[id]?.agencyName ?? id}) to ${status}`,
      detail: `Compliance review updated agency status to ${status}.`,
    });
  };

  const adminUpdateListingStatus: NetworkContextValue['adminUpdateListingStatus'] = async (
    propertyId,
    adminStatus
  ) => {
    const prop = properties.find((p) => p.id === propertyId);
    if (prop?.isCloudPersisted) {
      await adminUpdateListingStatusInFirestore(propertyId, adminStatus);
      setCloudProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, adminStatus } : p))
      );
    } else {
      setDemoProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, adminStatus } : p))
      );
    }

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

  const addProperty: NetworkContextValue['addProperty'] = async (input) => {
    const duplicate = findDuplicateUnitListing(
      properties,
      input.addressLine,
      input.postcode
    );
    if (duplicate) {
      const holder =
        agents[duplicate.listingAgentId]?.agencyName ?? duplicate.listingAgentId;
      throw new Error(
        `Repeated listing blocked: this unit (${duplicate.addressLine}, ${duplicate.postcode}) is already registered under ${duplicate.reference} by ${holder}. The first agent to upload a unit retains sole listing priority.`
      );
    }

    const actorAgency = agents[input.listingAgentId];
    if (
      actorAgency?.isRegisteredAccount &&
      firebaseUser &&
      firebaseUser.uid === input.listingAgentId
    ) {
      const created = await createListingInFirestore(
        firebaseUser.uid,
        isAdminUser,
        input
      );
      setCloudProperties((prev) => [created, ...prev]);
      pushActivity({
        actorId: input.listingAgentId,
        propertyId: created.id,
        category: 'Listing',
        summary: `${actorAgency.code} published ${created.reference}`,
        detail: `Persistent ${created.propertyType.toLowerCase()} in ${created.area} (£${created.rentPcm.toLocaleString()} pcm) saved to database.`,
      });
      return created;
    }

    const id = `prop-${Date.now()}`;
    const cleanPostcode = input.postcode.split(' ')[0]?.toUpperCase() || 'UK';
    const refNum = Math.floor(100 + Math.random() * 899);
    const cappedRent = clampAdvertisedRentPcm(input.rentPcm);
    const newListing: PropertyListing = {
      ...input,
      rentPcm: cappedRent,
      depositWeeks: Math.min(
        input.depositWeeks,
        getStatutoryDepositCapWeeks(cappedRent)
      ),
      id,
      reference: `MOLS-${cleanPostcode}-${refNum}`,
      adminStatus: 'Verified',
      createdAt: new Date().toISOString(),
    };
    setDemoProperties((prev) => [newListing, ...prev]);
    pushActivity({
      actorId: input.listingAgentId,
      propertyId: id,
      category: 'Listing',
      summary: `${agents[input.listingAgentId]?.code ?? input.listingAgentId} added ${newListing.reference}`,
      detail: `New ${newListing.propertyType.toLowerCase()} in ${newListing.area} (£${newListing.rentPcm.toLocaleString()} pcm) added with sharing scope: ${newListing.sharingScope}.`,
    });
    return newListing;
  };

  const updateProperty: NetworkContextValue['updateProperty'] = async (
    id,
    updates
  ) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;

    const nextAddr = updates.addressLine ?? target.addressLine;
    const nextPostcode = updates.postcode ?? target.postcode;
    const duplicate = findDuplicateUnitListing(
      properties,
      nextAddr,
      nextPostcode,
      id
    );
    if (duplicate) {
      throw new Error(
        `Repeated listing blocked: this unit is already registered under ${duplicate.reference}. The first agent to upload a unit retains sole listing priority.`
      );
    }

    const nextRent =
      typeof updates.rentPcm === 'number'
        ? clampAdvertisedRentPcm(updates.rentPcm)
        : target.rentPcm;
    const maxWeeks = getStatutoryDepositCapWeeks(nextRent);
    const nextDepositWeeks =
      typeof updates.depositWeeks === 'number'
        ? Math.min(updates.depositWeeks, maxWeeks)
        : maxWeeks;

    const mergedUpdates: Partial<PropertyListing> = {
      ...updates,
      rentPcm: nextRent,
      depositWeeks: nextDepositWeeks,
      listingAgentId: target.listingAgentId,
    };

    if (target.isCloudPersisted) {
      await updateListingInFirestore(id, mergedUpdates);
      setCloudProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...mergedUpdates } : p))
      );
    } else {
      setDemoProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...mergedUpdates } : p))
      );
    }

    pushActivity({
      actorId: target.listingAgentId,
      propertyId: id,
      category: 'Listing',
      summary: `${agents[target.listingAgentId]?.code ?? target.listingAgentId} updated ${target.reference}`,
      detail: `Property details or availability updated for ${target.addressLine}.`,
    });
  };

  const updateSharingSettings: NetworkContextValue['updateSharingSettings'] = async (
    id,
    sharingScope,
    sharingPermissionGranted,
    selectedPartnerIds,
    proposedSplitListing,
    proposedSplitIntroducing
  ) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;

    const effectiveGranted =
      sharingScope === 'Private' ? false : sharingPermissionGranted;

    const patch: Partial<PropertyListing> = {
      sharingScope,
      sharingPermissionGranted: effectiveGranted,
      selectedPartnerIds,
      proposedSplitListing,
      proposedSplitIntroducing,
    };

    if (target.isCloudPersisted) {
      await updateListingInFirestore(id, patch);
      setCloudProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
    } else {
      setDemoProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
    }

    pushActivity({
      actorId: target.listingAgentId,
      propertyId: id,
      category: 'Sharing',
      summary: `${target.reference} sharing set to ${sharingScope}`,
      detail:
        sharingScope === 'Private'
          ? `Sharing disabled — listing retained strictly internal to ${agents[target.listingAgentId]?.agencyName ?? target.listingAgentId}.`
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
    const introAgency = agents[introducingAgentId];
    const listAgency = agents[property.listingAgentId];
    pushActivity({
      actorId: introducingAgentId,
      propertyId,
      category: 'Introduction',
      summary: `Tenant introduction ${newIntro.anonymisedTenantRef} logged by ${introAgency?.code ?? introducingAgentId}`,
      detail: `${introAgency?.agencyName ?? introducingAgentId} registered anonymised applicant ${newIntro.anonymisedTenantRef} against ${property.reference} (Listed by ${listAgency?.code ?? property.listingAgentId}). Proposed split: ${splitListingPercent}/${splitIntroducingPercent}.`,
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
      detail: `${agents[actorAgentId]?.agencyName ?? actorAgentId} ${decision.toLowerCase()} the ${intro.splitListingPercent}/${intro.splitIntroducingPercent} commission split on ${prop?.reference ?? intro.propertyId}.`,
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
    const maxAllowedOffer = Math.min(
      prop?.rentPcm ?? MAX_ADVERTISED_RENT_PCM,
      MAX_ADVERTISED_RENT_PCM
    );
    const safeOffer =
      typeof offerRentPcm === 'number'
        ? Math.min(Math.max(0, offerRentPcm), maxAllowedOffer)
        : undefined;

    setIntroductions((prev) =>
      prev.map((i) =>
        i.id === introId
          ? {
              ...i,
              stage,
              offerRentPcm: safeOffer ?? i.offerRentPcm,
            }
          : i
      )
    );

    pushActivity({
      actorId: intro.listingAgentId,
      propertyId: intro.propertyId,
      category: 'Progression',
      summary: `${intro.anonymisedTenantRef} moved to ${stage}`,
      detail: `Progression updated on ${prop?.reference ?? intro.propertyId}${safeOffer ? ` at £${safeOffer.toLocaleString()} pcm` : ''}.`,
    });
  };

  const createViewing: NetworkContextValue['createViewing'] = (input) => {
    const prop = properties.find((p) => p.id === input.propertyId);
    const listingAgentId = prop?.listingAgentId ?? 'agent-a';
    const newViewing: ViewingAppointment = {
      ...input,
      id: `view-${Date.now()}`,
      listingAgentId,
      status:
        input.visitorType === 'Direct Tenant Enquiry (Demo)'
          ? 'Requested'
          : 'Confirmed',
    };
    setViewings((prev) => [newViewing, ...prev]);

    pushActivity({
      actorId: input.introducingAgentId ?? 'public',
      propertyId: input.propertyId,
      category: 'Viewing',
      summary: `Viewing ${newViewing.status.toLowerCase()} for ${prop?.reference ?? input.propertyId}`,
      detail: `${input.date} at ${input.timeSlot} · ${input.visitorRef}. Hosted by ${agents[listingAgentId]?.agencyName ?? listingAgentId}.`,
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
    setDemoAgents(INITIAL_AGENTS);
    setDemoProperties(INITIAL_PROPERTIES);
    setIntroductions(INITIAL_INTRODUCTIONS);
    setViewings(INITIAL_VIEWINGS);
    setActivity(INITIAL_ACTIVITY);
    setActiveAgentId(registeredAgency?.id ?? 'agent-a');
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
        selectedGuideId,
        setSelectedGuideId,
        openGuideArticle,
        authReady,
        firebaseUser,
        authLoading,
        authError,
        isAdminUser,
        registeredAgency,
        registeredPrivateProfile,
        needsAgencyOnboarding,
        signInWithGoogle,
        signOutAgent,
        registerAgency,
        refreshCloudData,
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
