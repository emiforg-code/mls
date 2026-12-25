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
  PropertyType,
  SharingScope,
  TenantApplicantProfile,
  TenantApplicationOffer,
  TenantHubTab,
  TenantIntroduction,
  TenantSavedItem,
  TenantSavedSearch,
  TenantViewingFormat,
  TenantViewingRequest,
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
import {
  createDefaultTenantProfile,
  createTenantApplicationInFirestore,
  createTenantViewingsInFirestore,
  deleteTenantSavedSearchInFirestore,
  fetchAgencyApplications,
  fetchAgencyViewingRequests,
  fetchTenantApplications,
  fetchTenantProfile,
  fetchTenantSavedItems,
  fetchTenantSavedSearches,
  fetchTenantViewingRequests,
  removeTenantSavedPropertyInFirestore,
  saveTenantPropertyInFirestore,
  saveTenantSavedSearchInFirestore,
  updateTenantApplicationInFirestore,
  updateTenantViewingInFirestore,
  upsertTenantProfileInFirestore,
} from '../services/firestoreTenants';
import {
  calculateMaxHoldingDeposit,
  calculateMaxSecurityDeposit,
} from '../utils/tenancyLaws';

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

  // Tenant Applicant Account, Favourites, Compare & Scheduler
  tenantHubTab: TenantHubTab;
  setTenantHubTab: (tab: TenantHubTab) => void;
  openTenantHub: (tab?: TenantHubTab) => void;
  tenantProfile: TenantApplicantProfile;
  savedItemsById: Record<string, TenantSavedItem>;
  savedPropertyIds: string[];
  compareIds: string[];
  tenantViewings: TenantViewingRequest[];
  agencyReceivedViewings: TenantViewingRequest[];
  tenantSyncing: boolean;
  toggleSavedProperty: (propertyId: string) => Promise<void>;
  toggleCompareProperty: (
    propertyId: string
  ) => Promise<{ ok: boolean; reason?: string }>;
  clearCompareProperties: () => Promise<void>;
  updateSavedItemDetails: (
    propertyId: string,
    patch: Partial<
      Pick<
        TenantSavedItem,
        'shortlistStatus' | 'priority' | 'personalNote' | 'commuteLabel'
      >
    >
  ) => Promise<void>;
  saveTenantProfile: (
    updates: Partial<TenantApplicantProfile>
  ) => Promise<{ ok: boolean; error?: string }>;
  submitViewingRequests: (
    items: Array<{
      propertyId: string;
      preferredDate: string;
      timeSlot: string;
      alternativeDate: string;
      viewingFormat: TenantViewingFormat;
      householdSummary: string;
      moveInTarget: string;
      hasPets: boolean;
    }>
  ) => Promise<{ ok: boolean; count: number; error?: string }>;
  updateTenantViewing: (
    viewingId: string,
    patch: Partial<
      Pick<
        TenantViewingRequest,
        | 'preferredDate'
        | 'timeSlot'
        | 'alternativeDate'
        | 'viewingFormat'
        | 'status'
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;

  // Saved Search Alerts & Tenancy Applications / Offers
  savedSearches: TenantSavedSearch[];
  saveSearchAlert: (input: {
    id?: string;
    label: string;
    locationQuery: string;
    propertyType: 'All' | PropertyType;
    minBedrooms: number;
    maxRentPcm: number;
    petFriendlyOnly: boolean;
    alertsEnabled?: boolean;
  }) => Promise<{ ok: boolean; search?: TenantSavedSearch; error?: string }>;
  deleteSearchAlert: (searchId: string) => Promise<void>;
  tenantApplications: TenantApplicationOffer[];
  agencyReceivedApplications: TenantApplicationOffer[];
  submitTenancyOffer: (input: {
    propertyId: string;
    offerRentPcm: number;
    proposedMoveInDate: string;
    occupantsCount: number;
    householdSummary: string;
    employmentSummary: string;
    annualHouseholdIncome: number;
    hasPets: boolean;
    petDetails: string;
    applicantNote: string;
  }) => Promise<{ ok: boolean; application?: TenantApplicationOffer; error?: string }>;
  updateTenantApplication: (
    applicationId: string,
    patch: Partial<
      Pick<
        TenantApplicationOffer,
        'proposedMoveInDate' | 'applicantNote' | 'status' | 'agencyNote'
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;
}

const TENANT_PROFILE_LS_KEY = 'mols_tenant_profile_v1';
const TENANT_SAVED_LS_KEY = 'mols_tenant_saved_v1';
const TENANT_COMPARE_LS_KEY = 'mols_tenant_compare_v1';
const TENANT_VIEWINGS_LS_KEY = 'mols_tenant_viewings_v1';
const TENANT_SEARCHES_LS_KEY = 'mols_tenant_searches_v1';
const TENANT_APPLICATIONS_LS_KEY = 'mols_tenant_apps_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, val: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota failures
  }
}

function parseReadableError(err: unknown, fallback: string): string {
  let readable = err instanceof Error ? err.message : fallback;
  try {
    const parsed = JSON.parse(readable) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      readable = parsed.error;
    }
  } catch {
    // plain message
  }
  if (readable.includes('Missing or insufficient permissions')) {
    return 'Could not save changes due to missing permissions. Please ensure your Google account is signed in and try again.';
  }
  return readable;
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

  const [tenantHubTab, setTenantHubTab] = useState<TenantHubTab>('saved');
  const [tenantProfile, setTenantProfile] = useState<TenantApplicantProfile>(() =>
    readLocalJson<TenantApplicantProfile>(
      TENANT_PROFILE_LS_KEY,
      createDefaultTenantProfile()
    )
  );
  const [savedItemsById, setSavedItemsById] = useState<
    Record<string, TenantSavedItem>
  >(() => readLocalJson<Record<string, TenantSavedItem>>(TENANT_SAVED_LS_KEY, {}));
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readLocalJson<string[]>(TENANT_COMPARE_LS_KEY, []).slice(0, 4)
  );
  const [tenantViewings, setTenantViewings] = useState<TenantViewingRequest[]>(() =>
    readLocalJson<TenantViewingRequest[]>(TENANT_VIEWINGS_LS_KEY, [])
  );
  const [agencyReceivedViewings, setAgencyReceivedViewings] = useState<
    TenantViewingRequest[]
  >([]);
  const [savedSearches, setSavedSearches] = useState<TenantSavedSearch[]>(() =>
    readLocalJson<TenantSavedSearch[]>(TENANT_SEARCHES_LS_KEY, [])
  );
  const [tenantApplications, setTenantApplications] = useState<
    TenantApplicationOffer[]
  >(() => readLocalJson<TenantApplicationOffer[]>(TENANT_APPLICATIONS_LS_KEY, []));
  const [agencyReceivedApplications, setAgencyReceivedApplications] = useState<
    TenantApplicationOffer[]
  >([]);
  const [tenantSyncing, setTenantSyncing] = useState(false);

  const savedPropertyIds = Object.keys(savedItemsById);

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
      const [
        ownAgencyRes,
        ownPrivateRes,
        agentListingsRes,
        tenantProfRes,
        tenantSavedRes,
        tenantViewingsRes,
        agencyViewingsRes,
        tenantSearchesRes,
        tenantAppsRes,
        agencyAppsRes,
      ] = await Promise.allSettled([
        fetchOwnAgencyProfile(user.uid),
        fetchOwnAgencyPrivateProfile(user.uid),
        fetchAgentAccessibleListings(user.uid, admin),
        fetchTenantProfile(user.uid),
        fetchTenantSavedItems(user.uid),
        fetchTenantViewingRequests(user.uid),
        fetchAgencyViewingRequests(user.uid),
        fetchTenantSavedSearches(user.uid),
        fetchTenantApplications(user.uid),
        fetchAgencyApplications(user.uid),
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

      // Merge & sync Tenant Applicant account state
      const cloudTenantProf =
        tenantProfRes.status === 'fulfilled' ? tenantProfRes.value : null;
      const cloudSavedList =
        tenantSavedRes.status === 'fulfilled' ? tenantSavedRes.value : [];
      const cloudTenantViewings =
        tenantViewingsRes.status === 'fulfilled' ? tenantViewingsRes.value : [];
      const cloudAgencyViewings =
        agencyViewingsRes.status === 'fulfilled' ? agencyViewingsRes.value : [];

      const localSaved = readLocalJson<Record<string, TenantSavedItem>>(
        TENANT_SAVED_LS_KEY,
        {}
      );
      const localCompare = readLocalJson<string[]>(TENANT_COMPARE_LS_KEY, []);
      const localProf = readLocalJson<TenantApplicantProfile>(
        TENANT_PROFILE_LS_KEY,
        createDefaultTenantProfile(
          user.uid,
          user.displayName ?? 'Applicant',
          user.email ?? ''
        )
      );

      const mergedSavedMap: Record<string, TenantSavedItem> = {
        ...localSaved,
      };
      for (const item of cloudSavedList) {
        mergedSavedMap[item.propertyId] = item;
      }

      const mergedSavedIds = Array.from(
        new Set([
          ...(cloudTenantProf?.savedPropertyIds ?? []),
          ...Object.keys(mergedSavedMap),
        ])
      ).slice(0, 30);

      const mergedCompareIds = Array.from(
        new Set([
          ...(cloudTenantProf?.comparePropertyIds ?? []),
          ...localCompare,
        ])
      ).slice(0, 4);

      const baseProfile =
        cloudTenantProf ??
        createDefaultTenantProfile(
          user.uid,
          user.displayName ?? localProf.displayName ?? 'Applicant',
          user.email ?? localProf.email ?? ''
        );

      const hydratedProfile: TenantApplicantProfile = {
        ...baseProfile,
        uid: user.uid,
        displayName:
          baseProfile.displayName || user.displayName || 'Applicant',
        email: baseProfile.email || user.email || '',
        savedPropertyIds: mergedSavedIds,
        comparePropertyIds: mergedCompareIds,
      };

      setTenantProfile(hydratedProfile);
      setSavedItemsById(mergedSavedMap);
      setCompareIds(mergedCompareIds);
      writeLocalJson(TENANT_PROFILE_LS_KEY, hydratedProfile);
      writeLocalJson(TENANT_SAVED_LS_KEY, mergedSavedMap);
      writeLocalJson(TENANT_COMPARE_LS_KEY, mergedCompareIds);

      // Push any guest-saved items that were not in Firestore yet
      if (user.emailVerified) {
        const cloudSavedIdsSet = new Set(cloudSavedList.map((i) => i.propertyId));
        const unsyncedSaved = Object.values(localSaved).filter(
          (item) => !cloudSavedIdsSet.has(item.propertyId)
        );
        if (unsyncedSaved.length > 0) {
          void Promise.allSettled(
            unsyncedSaved.map((item) =>
              saveTenantPropertyInFirestore(user.uid, hydratedProfile, item, true)
            )
          );
        }
      }

      const localViewings = readLocalJson<TenantViewingRequest[]>(
        TENANT_VIEWINGS_LS_KEY,
        []
      );
      const viewingById = new Map<string, TenantViewingRequest>();
      for (const tv of [...cloudTenantViewings, ...localViewings.filter((v) => v.tenantUid === user.uid)]) {
        viewingById.set(tv.id, tv);
      }
      const mergedViewings = Array.from(viewingById.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      setTenantViewings(mergedViewings);
      setAgencyReceivedViewings(cloudAgencyViewings);

      // Merge Saved Search Alerts
      const cloudSearches =
        tenantSearchesRes.status === 'fulfilled' ? tenantSearchesRes.value : [];
      const localSearches = readLocalJson<TenantSavedSearch[]>(
        TENANT_SEARCHES_LS_KEY,
        []
      );
      const searchMap = new Map<string, TenantSavedSearch>();
      for (const s of cloudSearches) {
        searchMap.set(s.id, s);
      }
      const unsyncedSearches: TenantSavedSearch[] = [];
      for (const s of localSearches) {
        if (!searchMap.has(s.id) && (s.uid === 'guest' || s.uid === user.uid)) {
          const promoted: TenantSavedSearch = { ...s, uid: user.uid };
          searchMap.set(promoted.id, promoted);
          unsyncedSearches.push(promoted);
        }
      }
      const mergedSearches = Array.from(searchMap.values())
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 20);
      setSavedSearches(mergedSearches);
      writeLocalJson(TENANT_SEARCHES_LS_KEY, mergedSearches);

      if (user.emailVerified && unsyncedSearches.length > 0) {
        void Promise.allSettled(
          unsyncedSearches.map((s) =>
            saveTenantSavedSearchInFirestore(user.uid, hydratedProfile, s, true)
          )
        );
      }

      // Merge Tenancy Offers / Applications
      const cloudApps =
        tenantAppsRes.status === 'fulfilled' ? tenantAppsRes.value : [];
      const cloudAgencyApps =
        agencyAppsRes.status === 'fulfilled' ? agencyAppsRes.value : [];
      const localApps = readLocalJson<TenantApplicationOffer[]>(
        TENANT_APPLICATIONS_LS_KEY,
        []
      );
      const appMap = new Map<string, TenantApplicationOffer>();
      for (const a of [...cloudApps, ...localApps.filter((x) => x.tenantUid === user.uid)]) {
        appMap.set(a.id, a);
      }
      const mergedApps = Array.from(appMap.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      setTenantApplications(mergedApps);
      writeLocalJson(TENANT_APPLICATIONS_LS_KEY, mergedApps);
      setAgencyReceivedApplications(cloudAgencyApps);
    } else {
      setRegisteredAgency(null);
      setRegisteredPrivateProfile(null);
      setCloudProperties(publicListings);
      setAgencyReceivedViewings([]);
      setAgencyReceivedApplications([]);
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

  const openTenantHub = (tab: TenantHubTab = 'saved') => {
    setTenantHubTab(tab);
    setAppArea('tenant');
  };

  const toggleSavedProperty = async (propertyId: string) => {
    const currentlySaved = Boolean(savedItemsById[propertyId]);
    const nowIso = new Date().toISOString();

    if (currentlySaved) {
      const nextSavedMap = { ...savedItemsById };
      delete nextSavedMap[propertyId];
      const nextSavedIds = Object.keys(nextSavedMap);
      const nextCompare = compareIds.filter((id) => id !== propertyId);
      const nextProfile: TenantApplicantProfile = {
        ...tenantProfile,
        savedPropertyIds: nextSavedIds,
        comparePropertyIds: nextCompare,
        updatedAt: nowIso,
      };

      setSavedItemsById(nextSavedMap);
      setCompareIds(nextCompare);
      setTenantProfile(nextProfile);
      writeLocalJson(TENANT_SAVED_LS_KEY, nextSavedMap);
      writeLocalJson(TENANT_COMPARE_LS_KEY, nextCompare);
      writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

      if (firebaseUser?.emailVerified) {
        setTenantSyncing(true);
        try {
          await removeTenantSavedPropertyInFirestore(
            firebaseUser.uid,
            propertyId,
            nextSavedIds,
            nextCompare
          );
        } finally {
          setTenantSyncing(false);
        }
      }
      return;
    }

    if (Object.keys(savedItemsById).length >= 30) {
      return;
    }

    const newItem: TenantSavedItem = {
      propertyId,
      shortlistStatus: 'Shortlisted',
      priority: 'Shortlist',
      personalNote: '',
      commuteLabel: '',
      savedAt: nowIso,
      updatedAt: nowIso,
    };
    const nextSavedMap = { ...savedItemsById, [propertyId]: newItem };
    const nextSavedIds = Object.keys(nextSavedMap);
    const nextProfile: TenantApplicantProfile = {
      ...tenantProfile,
      uid: firebaseUser?.uid ?? tenantProfile.uid,
      savedPropertyIds: nextSavedIds,
      updatedAt: nowIso,
    };

    setSavedItemsById(nextSavedMap);
    setTenantProfile(nextProfile);
    writeLocalJson(TENANT_SAVED_LS_KEY, nextSavedMap);
    writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        await saveTenantPropertyInFirestore(
          firebaseUser.uid,
          nextProfile,
          newItem,
          true
        );
      } finally {
        setTenantSyncing(false);
      }
    }
  };

  const toggleCompareProperty: NetworkContextValue['toggleCompareProperty'] =
    async (propertyId) => {
      const exists = compareIds.includes(propertyId);
      if (!exists && compareIds.length >= 4) {
        return {
          ok: false,
          reason: 'You can compare up to 4 homes side by side at once.',
        };
      }

      const nextCompare = exists
        ? compareIds.filter((id) => id !== propertyId)
        : [...compareIds, propertyId];
      const nowIso = new Date().toISOString();
      const nextProfile: TenantApplicantProfile = {
        ...tenantProfile,
        uid: firebaseUser?.uid ?? tenantProfile.uid,
        comparePropertyIds: nextCompare,
        updatedAt: nowIso,
      };

      setCompareIds(nextCompare);
      setTenantProfile(nextProfile);
      writeLocalJson(TENANT_COMPARE_LS_KEY, nextCompare);
      writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

      if (firebaseUser?.emailVerified) {
        setTenantSyncing(true);
        try {
          await upsertTenantProfileInFirestore(firebaseUser.uid, nextProfile);
        } finally {
          setTenantSyncing(false);
        }
      }

      return { ok: true };
    };

  const clearCompareProperties = async () => {
    const nextProfile: TenantApplicantProfile = {
      ...tenantProfile,
      comparePropertyIds: [],
      updatedAt: new Date().toISOString(),
    };
    setCompareIds([]);
    setTenantProfile(nextProfile);
    writeLocalJson(TENANT_COMPARE_LS_KEY, []);
    writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        await upsertTenantProfileInFirestore(firebaseUser.uid, nextProfile);
      } finally {
        setTenantSyncing(false);
      }
    }
  };

  const updateSavedItemDetails: NetworkContextValue['updateSavedItemDetails'] =
    async (propertyId, patch) => {
      const existing = savedItemsById[propertyId];
      const nowIso = new Date().toISOString();
      const updatedItem: TenantSavedItem = {
        propertyId,
        shortlistStatus: patch.shortlistStatus ?? existing?.shortlistStatus ?? 'Shortlisted',
        priority: patch.priority ?? existing?.priority ?? 'Shortlist',
        personalNote: patch.personalNote ?? existing?.personalNote ?? '',
        commuteLabel: patch.commuteLabel ?? existing?.commuteLabel ?? '',
        savedAt: existing?.savedAt ?? nowIso,
        updatedAt: nowIso,
      };

      const nextSavedMap = { ...savedItemsById, [propertyId]: updatedItem };
      const nextSavedIds = Object.keys(nextSavedMap);
      const nextProfile: TenantApplicantProfile = {
        ...tenantProfile,
        uid: firebaseUser?.uid ?? tenantProfile.uid,
        savedPropertyIds: nextSavedIds,
        updatedAt: nowIso,
      };

      setSavedItemsById(nextSavedMap);
      setTenantProfile(nextProfile);
      writeLocalJson(TENANT_SAVED_LS_KEY, nextSavedMap);
      writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

      if (firebaseUser?.emailVerified) {
        setTenantSyncing(true);
        try {
          await saveTenantPropertyInFirestore(
            firebaseUser.uid,
            nextProfile,
            updatedItem,
            !existing
          );
        } finally {
          setTenantSyncing(false);
        }
      }
    };

  const saveTenantProfile: NetworkContextValue['saveTenantProfile'] = async (
    updates
  ) => {
    const nowIso = new Date().toISOString();
    const nextProfile: TenantApplicantProfile = {
      ...tenantProfile,
      ...updates,
      uid: firebaseUser?.uid ?? tenantProfile.uid,
      maxBudgetPcm: Math.min(
        MAX_ADVERTISED_RENT_PCM,
        Math.max(300, Math.round(updates.maxBudgetPcm ?? tenantProfile.maxBudgetPcm))
      ),
      savedPropertyIds,
      comparePropertyIds: compareIds,
      updatedAt: nowIso,
    };

    setTenantProfile(nextProfile);
    writeLocalJson(TENANT_PROFILE_LS_KEY, nextProfile);

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        await upsertTenantProfileInFirestore(firebaseUser.uid, nextProfile);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: parseReadableError(err, 'Could not save applicant profile.'),
        };
      } finally {
        setTenantSyncing(false);
      }
    }

    return { ok: true };
  };

  const submitViewingRequests: NetworkContextValue['submitViewingRequests'] =
    async (items) => {
      if (items.length === 0) {
        return { ok: false, count: 0, error: 'Select at least one property.' };
      }

      const payloadItems = items
        .map((item) => {
          const prop = properties.find((p) => p.id === item.propertyId);
          if (!prop) return null;
          return {
            propertyId: prop.id,
            listingAgentId: prop.listingAgentId,
            propertyTitle: prop.title,
            propertyAddress: prop.addressLine,
            propertyArea: prop.area,
            propertyPostcode: prop.postcode,
            rentPcm: prop.rentPcm,
            preferredDate: item.preferredDate,
            timeSlot: item.timeSlot,
            alternativeDate: item.alternativeDate,
            viewingFormat: item.viewingFormat,
            householdSummary: item.householdSummary,
            moveInTarget: item.moveInTarget,
            hasPets: item.hasPets,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      if (payloadItems.length === 0) {
        return { ok: false, count: 0, error: 'Selected homes could not be found.' };
      }

      let createdRequests: TenantViewingRequest[] = [];
      const nowIso = new Date().toISOString();

      if (firebaseUser?.emailVerified) {
        setTenantSyncing(true);
        try {
          createdRequests = await createTenantViewingsInFirestore(
            firebaseUser.uid,
            payloadItems
          );
        } catch (err) {
          setTenantSyncing(false);
          return {
            ok: false,
            count: 0,
            error: parseReadableError(err, 'Could not submit viewing request.'),
          };
        } finally {
          setTenantSyncing(false);
        }
      } else {
        createdRequests = payloadItems.map((item, idx) => ({
          ...item,
          id: `tv-local-${Date.now()}-${idx}`,
          tenantUid: 'guest',
          status: 'Requested',
          createdAt: nowIso,
          updatedAt: nowIso,
        }));
      }

      setTenantViewings((prev) => {
        const next = [...createdRequests, ...prev];
        writeLocalJson(TENANT_VIEWINGS_LS_KEY, next);
        return next;
      });

      // Mirror into Agent Viewing Calendar & update shortlist pipeline
      createdRequests.forEach((req) => {
        createViewing({
          propertyId: req.propertyId,
          visitorType: 'Direct Tenant Enquiry (Demo)',
          visitorRef: `${req.viewingFormat} · ${tenantProfile.householdType} (${req.id.slice(-4).toUpperCase()})`,
          date: req.preferredDate,
          timeSlot: req.timeSlot,
          notes: `${req.householdSummary}${req.hasPets ? ' [Pet request noted]' : ''}`,
        });

        if (savedItemsById[req.propertyId]?.shortlistStatus === 'Shortlisted') {
          void updateSavedItemDetails(req.propertyId, {
            shortlistStatus: 'Viewing Requested',
          });
        }
      });

      return { ok: true, count: createdRequests.length };
    };

  const updateTenantViewing: NetworkContextValue['updateTenantViewing'] = async (
    viewingId,
    patch
  ) => {
    const nowIso = new Date().toISOString();
    const isLocalOnly = viewingId.startsWith('tv-local-');

    if (firebaseUser?.emailVerified && !isLocalOnly) {
      setTenantSyncing(true);
      try {
        await updateTenantViewingInFirestore(viewingId, patch);
      } catch (err) {
        setTenantSyncing(false);
        return {
          ok: false,
          error: parseReadableError(err, 'Could not update viewing request.'),
        };
      } finally {
        setTenantSyncing(false);
      }
    }

    setTenantViewings((prev) => {
      const next = prev.map((v) =>
        v.id === viewingId ? { ...v, ...patch, updatedAt: nowIso } : v
      );
      writeLocalJson(TENANT_VIEWINGS_LS_KEY, next);
      return next;
    });

    setAgencyReceivedViewings((prev) =>
      prev.map((v) =>
        v.id === viewingId ? { ...v, ...patch, updatedAt: nowIso } : v
      )
    );

    return { ok: true };
  };

  const saveSearchAlert: NetworkContextValue['saveSearchAlert'] = async (input) => {
    const nowIso = new Date().toISOString();
    const uid = firebaseUser?.uid ?? 'guest';
    const isNew = !input.id;
    const id = input.id ?? `srch-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
    const existing = savedSearches.find((s) => s.id === id);

    if (isNew && savedSearches.length >= 20) {
      return {
        ok: false,
        error: 'You can keep up to 20 saved search alerts at once.',
      };
    }

    const searchRecord: TenantSavedSearch = {
      id,
      uid,
      label: input.label.trim().slice(0, 80) || 'Saved Search Alert',
      locationQuery: input.locationQuery.trim().slice(0, 80),
      propertyType: input.propertyType,
      minBedrooms: input.minBedrooms,
      maxRentPcm: Math.min(
        MAX_ADVERTISED_RENT_PCM,
        Math.max(300, Math.round(input.maxRentPcm || MAX_ADVERTISED_RENT_PCM))
      ),
      petFriendlyOnly: Boolean(input.petFriendlyOnly),
      alertsEnabled: input.alertsEnabled !== false,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        await saveTenantSavedSearchInFirestore(
          firebaseUser.uid,
          tenantProfile,
          searchRecord,
          isNew || !existing
        );
      } catch (err) {
        setTenantSyncing(false);
        return {
          ok: false,
          error: parseReadableError(err, 'Could not save search alert.'),
        };
      } finally {
        setTenantSyncing(false);
      }
    }

    setSavedSearches((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      const next = [searchRecord, ...filtered].slice(0, 20);
      writeLocalJson(TENANT_SEARCHES_LS_KEY, next);
      return next;
    });

    return { ok: true, search: searchRecord };
  };

  const deleteSearchAlert: NetworkContextValue['deleteSearchAlert'] = async (
    searchId
  ) => {
    setSavedSearches((prev) => {
      const next = prev.filter((s) => s.id !== searchId);
      writeLocalJson(TENANT_SEARCHES_LS_KEY, next);
      return next;
    });

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        await deleteTenantSavedSearchInFirestore(firebaseUser.uid, searchId);
      } finally {
        setTenantSyncing(false);
      }
    }
  };

  const submitTenancyOffer: NetworkContextValue['submitTenancyOffer'] = async (
    input
  ) => {
    const prop = properties.find((p) => p.id === input.propertyId);
    if (!prop) {
      return { ok: false, error: 'Selected property could not be found.' };
    }
    if (input.offerRentPcm > prop.rentPcm || input.offerRentPcm > MAX_ADVERTISED_RENT_PCM) {
      return {
        ok: false,
        error: `Under the Renters’ Rights Act, offers cannot exceed the advertised asking rent (£${prop.rentPcm.toLocaleString('en-GB')} pcm).`,
      };
    }

    const safeOffer = clampAdvertisedRentPcm(
      Math.min(prop.rentPcm, Math.max(300, Math.round(input.offerRentPcm)))
    );
    const holdingDepositAmount = calculateMaxHoldingDeposit(safeOffer);
    const securityDepositAmount = calculateMaxSecurityDeposit(
      safeOffer,
      prop.depositWeeks
    ).maxAmount;
    const nowIso = new Date().toISOString();

    let createdApp: TenantApplicationOffer;

    if (firebaseUser?.emailVerified) {
      setTenantSyncing(true);
      try {
        createdApp = await createTenantApplicationInFirestore(firebaseUser.uid, {
          propertyId: prop.id,
          listingAgentId: prop.listingAgentId,
          propertyTitle: prop.title,
          propertyAddress: prop.addressLine,
          propertyArea: prop.area,
          propertyPostcode: prop.postcode,
          askingRentPcm: prop.rentPcm,
          offerRentPcm: safeOffer,
          proposedMoveInDate: input.proposedMoveInDate,
          occupantsCount: input.occupantsCount,
          householdSummary: input.householdSummary,
          employmentSummary: input.employmentSummary,
          annualHouseholdIncome: input.annualHouseholdIncome,
          hasPets: input.hasPets,
          petDetails: input.petDetails,
          applicantNote: input.applicantNote,
          depositWeeks: prop.depositWeeks,
        });
      } catch (err) {
        setTenantSyncing(false);
        return {
          ok: false,
          error: parseReadableError(err, 'Could not submit tenancy offer.'),
        };
      } finally {
        setTenantSyncing(false);
      }
    } else {
      createdApp = {
        id: `app-local-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
        tenantUid: 'guest',
        propertyId: prop.id,
        listingAgentId: prop.listingAgentId,
        propertyTitle: prop.title,
        propertyAddress: prop.addressLine,
        propertyArea: prop.area,
        propertyPostcode: prop.postcode,
        askingRentPcm: prop.rentPcm,
        offerRentPcm: safeOffer,
        holdingDepositAmount,
        securityDepositAmount,
        proposedMoveInDate: input.proposedMoveInDate,
        occupantsCount: input.occupantsCount,
        householdSummary: input.householdSummary,
        employmentSummary: input.employmentSummary,
        annualHouseholdIncome: input.annualHouseholdIncome,
        hasPets: input.hasPets,
        petDetails: input.petDetails,
        applicantNote: input.applicantNote,
        status: 'Submitted',
        agencyNote: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    }

    setTenantApplications((prev) => {
      const next = [createdApp, ...prev];
      writeLocalJson(TENANT_APPLICATIONS_LS_KEY, next);
      return next;
    });

    await updateSavedItemDetails(prop.id, {
      shortlistStatus: 'Applied',
    });

    return { ok: true, application: createdApp };
  };

  const updateTenantApplication: NetworkContextValue['updateTenantApplication'] =
    async (applicationId, patch) => {
      const nowIso = new Date().toISOString();
      const isLocalOnly = applicationId.startsWith('app-local-');

      if (firebaseUser?.emailVerified && !isLocalOnly) {
        setTenantSyncing(true);
        try {
          await updateTenantApplicationInFirestore(applicationId, patch);
        } catch (err) {
          setTenantSyncing(false);
          return {
            ok: false,
            error: parseReadableError(err, 'Could not update tenancy offer.'),
          };
        } finally {
          setTenantSyncing(false);
        }
      }

      setTenantApplications((prev) => {
        const next = prev.map((a) =>
          a.id === applicationId ? { ...a, ...patch, updatedAt: nowIso } : a
        );
        writeLocalJson(TENANT_APPLICATIONS_LS_KEY, next);
        return next;
      });

      setAgencyReceivedApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, ...patch, updatedAt: nowIso } : a
        )
      );

      return { ok: true };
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
        tenantHubTab,
        setTenantHubTab,
        openTenantHub,
        tenantProfile,
        savedItemsById,
        savedPropertyIds,
        compareIds,
        tenantViewings,
        agencyReceivedViewings,
        tenantSyncing,
        toggleSavedProperty,
        toggleCompareProperty,
        clearCompareProperties,
        updateSavedItemDetails,
        saveTenantProfile,
        submitViewingRequests,
        updateTenantViewing,
        savedSearches,
        saveSearchAlert,
        deleteSearchAlert,
        tenantApplications,
        agencyReceivedApplications,
        submitTenancyOffer,
        updateTenantApplication,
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
