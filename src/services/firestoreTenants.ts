import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  HouseholdType,
  PropertyType,
  ShortlistPriority,
  ShortlistStatus,
  TenancyOfferStatus,
  TenantApplicantProfile,
  TenantApplicationOffer,
  TenantEmploymentStatus,
  TenantSavedItem,
  TenantSavedSearch,
  TenantViewingFormat,
  TenantViewingRequest,
  TenantViewingStatus,
} from '../types';
import {
  calculateMaxHoldingDeposit,
  calculateMaxSecurityDeposit,
  MAX_ADVERTISED_RENT_PCM,
} from '../utils/tenancyLaws';

function clip(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function createDefaultTenantProfile(
  uid = 'guest',
  displayName = 'Applicant',
  email = ''
): TenantApplicantProfile {
  return {
    uid,
    displayName: clip(displayName || 'Applicant', 100),
    email: clip(email, 160),
    preferredAreas: 'South Kensington, Chelsea, Canary Wharf',
    maxBudgetPcm: 4000,
    minBedrooms: 1,
    desiredMoveIn: 'Flexible (Next 30–60 Days)',
    householdType: 'Couple',
    occupantsCount: 2,
    hasPets: false,
    petDetails: '',
    annualHouseholdIncome: 0,
    employmentStatus: 'Employed Full-Time',
    furnishingPref: 'Any',
    applicantBio:
      'Working household looking for a well-maintained home on an Assured Periodic Tenancy with strong landlord references.',
    savedPropertyIds: [],
    comparePropertyIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeBudget(val: number): number {
  if (!Number.isFinite(val)) return 4000;
  return Math.min(MAX_ADVERTISED_RENT_PCM, Math.max(300, Math.round(val)));
}

function sanitizeTenantProfilePayload(
  uid: string,
  profile: TenantApplicantProfile,
  isCreate: boolean
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    uid,
    displayName: clip(profile.displayName || 'Applicant', 100) || 'Applicant',
    email: clip(profile.email || '', 160),
    preferredAreas: clip(profile.preferredAreas || '', 140),
    maxBudgetPcm: sanitizeBudget(profile.maxBudgetPcm),
    minBedrooms: Math.min(10, Math.max(0, Math.round(profile.minBedrooms || 0))),
    desiredMoveIn: clip(profile.desiredMoveIn || '', 40),
    householdType: profile.householdType,
    occupantsCount: Math.min(12, Math.max(1, Math.round(profile.occupantsCount || 1))),
    hasPets: Boolean(profile.hasPets),
    petDetails: clip(profile.petDetails || '', 120),
    annualHouseholdIncome: Math.min(
      2000000,
      Math.max(0, Math.round(profile.annualHouseholdIncome || 0))
    ),
    employmentStatus: profile.employmentStatus,
    furnishingPref: profile.furnishingPref,
    applicantBio: clip(profile.applicantBio || '', 400),
    savedPropertyIds: Array.from(
      new Set(profile.savedPropertyIds.map((id) => clip(id, 128)).filter((id) => id.length >= 2))
    ).slice(0, 30),
    comparePropertyIds: Array.from(
      new Set(profile.comparePropertyIds.map((id) => clip(id, 128)).filter((id) => id.length >= 2))
    ).slice(0, 4),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }
  return payload;
}

function mapDocToTenantProfile(
  uid: string,
  d: Record<string, unknown>
): TenantApplicantProfile {
  return {
    uid: String(d.uid ?? uid),
    displayName: String(d.displayName ?? 'Applicant'),
    email: String(d.email ?? ''),
    preferredAreas: String(d.preferredAreas ?? ''),
    maxBudgetPcm: sanitizeBudget(Number(d.maxBudgetPcm ?? 4000)),
    minBedrooms: Number(d.minBedrooms ?? 1),
    desiredMoveIn: String(d.desiredMoveIn ?? 'Flexible'),
    householdType: (d.householdType as HouseholdType) ?? 'Couple',
    occupantsCount: Number(d.occupantsCount ?? 2),
    hasPets: Boolean(d.hasPets),
    petDetails: String(d.petDetails ?? ''),
    annualHouseholdIncome: Number(d.annualHouseholdIncome ?? 0),
    employmentStatus:
      (d.employmentStatus as TenantEmploymentStatus) ?? 'Employed Full-Time',
    furnishingPref:
      (d.furnishingPref as TenantApplicantProfile['furnishingPref']) ?? 'Any',
    applicantBio: String(d.applicantBio ?? ''),
    savedPropertyIds: Array.isArray(d.savedPropertyIds)
      ? (d.savedPropertyIds as string[]).slice(0, 30)
      : [],
    comparePropertyIds: Array.isArray(d.comparePropertyIds)
      ? (d.comparePropertyIds as string[]).slice(0, 4)
      : [],
    updatedAt: toIso(d.updatedAt),
  };
}

function mapDocToSavedItem(
  propertyId: string,
  d: Record<string, unknown>
): TenantSavedItem {
  return {
    propertyId: String(d.propertyId ?? propertyId),
    shortlistStatus: (d.shortlistStatus as ShortlistStatus) ?? 'Shortlisted',
    priority: (d.priority as ShortlistPriority) ?? 'Shortlist',
    personalNote: String(d.personalNote ?? ''),
    commuteLabel: String(d.commuteLabel ?? ''),
    savedAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

function mapDocToViewingRequest(
  id: string,
  d: Record<string, unknown>
): TenantViewingRequest {
  return {
    id,
    tenantUid: String(d.tenantUid ?? ''),
    propertyId: String(d.propertyId ?? ''),
    listingAgentId: String(d.listingAgentId ?? ''),
    propertyTitle: String(d.propertyTitle ?? ''),
    propertyAddress: String(d.propertyAddress ?? ''),
    propertyArea: String(d.propertyArea ?? ''),
    propertyPostcode: String(d.propertyPostcode ?? ''),
    rentPcm: sanitizeBudget(Number(d.rentPcm ?? 2000)),
    preferredDate: String(d.preferredDate ?? ''),
    timeSlot: String(d.timeSlot ?? '11:00'),
    alternativeDate: String(d.alternativeDate ?? ''),
    viewingFormat: (d.viewingFormat as TenantViewingFormat) ?? 'In-Person',
    householdSummary: String(d.householdSummary ?? ''),
    moveInTarget: String(d.moveInTarget ?? ''),
    hasPets: Boolean(d.hasPets),
    status: (d.status as TenantViewingStatus) ?? 'Requested',
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

function mapDocToSavedSearch(
  id: string,
  d: Record<string, unknown>
): TenantSavedSearch {
  return {
    id,
    uid: String(d.uid ?? ''),
    label: String(d.label ?? 'Saved Search'),
    locationQuery: String(d.locationQuery ?? ''),
    propertyType: (d.propertyType as 'All' | PropertyType) ?? 'All',
    minBedrooms: Number(d.minBedrooms ?? -1),
    maxRentPcm: sanitizeBudget(Number(d.maxRentPcm ?? MAX_ADVERTISED_RENT_PCM)),
    petFriendlyOnly: Boolean(d.petFriendlyOnly),
    alertsEnabled: d.alertsEnabled !== false,
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

function mapDocToApplicationOffer(
  id: string,
  d: Record<string, unknown>
): TenantApplicationOffer {
  return {
    id,
    tenantUid: String(d.tenantUid ?? ''),
    propertyId: String(d.propertyId ?? ''),
    listingAgentId: String(d.listingAgentId ?? ''),
    propertyTitle: String(d.propertyTitle ?? ''),
    propertyAddress: String(d.propertyAddress ?? ''),
    propertyArea: String(d.propertyArea ?? ''),
    propertyPostcode: String(d.propertyPostcode ?? ''),
    askingRentPcm: sanitizeBudget(Number(d.askingRentPcm ?? 2000)),
    offerRentPcm: sanitizeBudget(Number(d.offerRentPcm ?? 2000)),
    holdingDepositAmount: Number(d.holdingDepositAmount ?? 0),
    securityDepositAmount: Number(d.securityDepositAmount ?? 0),
    proposedMoveInDate: String(d.proposedMoveInDate ?? ''),
    occupantsCount: Number(d.occupantsCount ?? 1),
    householdSummary: String(d.householdSummary ?? ''),
    employmentSummary: String(d.employmentSummary ?? ''),
    annualHouseholdIncome: Number(d.annualHouseholdIncome ?? 0),
    hasPets: Boolean(d.hasPets),
    petDetails: String(d.petDetails ?? ''),
    applicantNote: String(d.applicantNote ?? ''),
    status: (d.status as TenancyOfferStatus) ?? 'Submitted',
    agencyNote: String(d.agencyNote ?? ''),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export async function fetchTenantProfile(
  uid: string
): Promise<TenantApplicantProfile | null> {
  const path = `tenantProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'tenantProfiles', uid));
    if (!snap.exists()) return null;
    return mapDocToTenantProfile(uid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchTenantSavedItems(
  uid: string
): Promise<TenantSavedItem[]> {
  const path = `tenantProfiles/${uid}/saved`;
  try {
    const snap = await getDocs(
      query(collection(db, 'tenantProfiles', uid, 'saved'), limit(30))
    );
    return snap.docs.map((d) =>
      mapDocToSavedItem(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTenantViewingRequests(
  uid: string
): Promise<TenantViewingRequest[]> {
  const path = 'tenantViewings';
  try {
    const snap = await getDocs(
      query(
        collection(db, path),
        where('tenantUid', '==', uid),
        limit(50)
      )
    );
    return snap.docs.map((d) =>
      mapDocToViewingRequest(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAgencyViewingRequests(
  agentUid: string
): Promise<TenantViewingRequest[]> {
  const path = 'tenantViewings';
  try {
    const snap = await getDocs(
      query(
        collection(db, path),
        where('listingAgentId', '==', agentUid),
        limit(50)
      )
    );
    return snap.docs.map((d) =>
      mapDocToViewingRequest(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertTenantProfileInFirestore(
  uid: string,
  profile: TenantApplicantProfile
): Promise<void> {
  const path = `tenantProfiles/${uid}`;
  try {
    const ref = doc(db, 'tenantProfiles', uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const payload = sanitizeTenantProfilePayload(uid, profile, true);
      const batch = writeBatch(db);
      batch.set(ref, payload);
      await batch.commit();
    } else {
      const payload = sanitizeTenantProfilePayload(uid, profile, false);
      delete payload.uid;
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTenantPropertyInFirestore(
  uid: string,
  profile: TenantApplicantProfile,
  item: TenantSavedItem,
  isNewSavedItem: boolean
): Promise<void> {
  const path = `tenantProfiles/${uid}/saved/${item.propertyId}`;
  try {
    const profileRef = doc(db, 'tenantProfiles', uid);
    const savedRef = doc(db, 'tenantProfiles', uid, 'saved', item.propertyId);
    const [profileSnap, savedSnap] = await Promise.all([
      getDoc(profileRef),
      getDoc(savedRef),
    ]);

    const batch = writeBatch(db);
    if (!profileSnap.exists()) {
      batch.set(profileRef, sanitizeTenantProfilePayload(uid, profile, true));
    } else {
      const updatePayload = sanitizeTenantProfilePayload(uid, profile, false);
      delete updatePayload.uid;
      batch.update(profileRef, {
        savedPropertyIds: updatePayload.savedPropertyIds,
        comparePropertyIds: updatePayload.comparePropertyIds,
        updatedAt: serverTimestamp(),
      });
    }

    if (isNewSavedItem || !savedSnap.exists()) {
      batch.set(savedRef, {
        uid,
        propertyId: clip(item.propertyId, 128),
        shortlistStatus: item.shortlistStatus,
        priority: item.priority,
        personalNote: clip(item.personalNote, 400),
        commuteLabel: clip(item.commuteLabel, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(savedRef, {
        shortlistStatus: item.shortlistStatus,
        priority: item.priority,
        personalNote: clip(item.personalNote, 400),
        commuteLabel: clip(item.commuteLabel, 120),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeTenantSavedPropertyInFirestore(
  uid: string,
  propertyId: string,
  nextSavedIds: string[],
  nextCompareIds: string[]
): Promise<void> {
  const path = `tenantProfiles/${uid}/saved/${propertyId}`;
  try {
    const profileRef = doc(db, 'tenantProfiles', uid);
    const savedRef = doc(db, 'tenantProfiles', uid, 'saved', propertyId);
    const [profileSnap, savedSnap] = await Promise.all([
      getDoc(profileRef),
      getDoc(savedRef),
    ]);

    const batch = writeBatch(db);
    if (profileSnap.exists()) {
      batch.update(profileRef, {
        savedPropertyIds: nextSavedIds.slice(0, 30),
        comparePropertyIds: nextCompareIds.slice(0, 4),
        updatedAt: serverTimestamp(),
      });
    }
    if (savedSnap.exists()) {
      batch.delete(savedRef);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createTenantViewingsInFirestore(
  uid: string,
  items: Omit<TenantViewingRequest, 'id' | 'tenantUid' | 'status' | 'createdAt' | 'updatedAt'>[]
): Promise<TenantViewingRequest[]> {
  const path = 'tenantViewings';
  try {
    const batch = writeBatch(db);
    const created: TenantViewingRequest[] = [];
    const nowIso = new Date().toISOString();

    items.forEach((item, index) => {
      const id = `tv-${Date.now()}-${index}-${Math.floor(100 + Math.random() * 899)}`;
      const safeRent = sanitizeBudget(item.rentPcm);
      const record = {
        id,
        tenantUid: uid,
        propertyId: clip(item.propertyId, 128),
        listingAgentId: clip(item.listingAgentId || 'agent-a', 128),
        propertyTitle: clip(item.propertyTitle, 140),
        propertyAddress: clip(item.propertyAddress, 140),
        propertyArea: clip(item.propertyArea, 80),
        propertyPostcode: clip(item.propertyPostcode, 20),
        rentPcm: safeRent,
        preferredDate: clip(item.preferredDate, 20),
        timeSlot: clip(item.timeSlot, 20),
        alternativeDate: clip(item.alternativeDate || '', 20),
        viewingFormat: item.viewingFormat,
        householdSummary: clip(item.householdSummary || 'Applicant household', 400),
        moveInTarget: clip(item.moveInTarget || '', 40),
        hasPets: Boolean(item.hasPets),
        status: 'Requested' as TenantViewingStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(doc(db, 'tenantViewings', id), record);
      created.push({
        id,
        tenantUid: uid,
        propertyId: record.propertyId,
        listingAgentId: record.listingAgentId,
        propertyTitle: record.propertyTitle,
        propertyAddress: record.propertyAddress,
        propertyArea: record.propertyArea,
        propertyPostcode: record.propertyPostcode,
        rentPcm: safeRent,
        preferredDate: record.preferredDate,
        timeSlot: record.timeSlot,
        alternativeDate: record.alternativeDate,
        viewingFormat: record.viewingFormat,
        householdSummary: record.householdSummary,
        moveInTarget: record.moveInTarget,
        hasPets: record.hasPets,
        status: 'Requested',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    });

    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateTenantViewingInFirestore(
  viewingId: string,
  patch: Partial<
    Pick<
      TenantViewingRequest,
      | 'preferredDate'
      | 'timeSlot'
      | 'alternativeDate'
      | 'viewingFormat'
      | 'householdSummary'
      | 'moveInTarget'
      | 'hasPets'
      | 'status'
    >
  >
): Promise<void> {
  const path = `tenantViewings/${viewingId}`;
  try {
    const clean: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof patch.preferredDate === 'string') {
      clean.preferredDate = clip(patch.preferredDate, 20);
    }
    if (typeof patch.timeSlot === 'string') {
      clean.timeSlot = clip(patch.timeSlot, 20);
    }
    if (typeof patch.alternativeDate === 'string') {
      clean.alternativeDate = clip(patch.alternativeDate, 20);
    }
    if (patch.viewingFormat) {
      clean.viewingFormat = patch.viewingFormat;
    }
    if (typeof patch.householdSummary === 'string') {
      clean.householdSummary = clip(patch.householdSummary, 400);
    }
    if (typeof patch.moveInTarget === 'string') {
      clean.moveInTarget = clip(patch.moveInTarget, 40);
    }
    if (typeof patch.hasPets === 'boolean') {
      clean.hasPets = patch.hasPets;
    }
    if (patch.status) {
      clean.status = patch.status;
    }

    await updateDoc(doc(db, 'tenantViewings', viewingId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTenantViewingInFirestore(
  viewingId: string
): Promise<void> {
  const path = `tenantViewings/${viewingId}`;
  try {
    await deleteDoc(doc(db, 'tenantViewings', viewingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchTenantSavedSearches(
  uid: string
): Promise<TenantSavedSearch[]> {
  const path = `tenantProfiles/${uid}/savedSearches`;
  try {
    const snap = await getDocs(
      query(collection(db, 'tenantProfiles', uid, 'savedSearches'), limit(20))
    );
    return snap.docs.map((d) =>
      mapDocToSavedSearch(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTenantSavedSearchInFirestore(
  uid: string,
  profile: TenantApplicantProfile,
  search: TenantSavedSearch,
  isNew: boolean
): Promise<void> {
  const path = `tenantProfiles/${uid}/savedSearches/${search.id}`;
  try {
    const profileRef = doc(db, 'tenantProfiles', uid);
    const searchRef = doc(db, 'tenantProfiles', uid, 'savedSearches', search.id);
    const [profileSnap, searchSnap] = await Promise.all([
      getDoc(profileRef),
      getDoc(searchRef),
    ]);

    const batch = writeBatch(db);
    if (!profileSnap.exists()) {
      batch.set(profileRef, sanitizeTenantProfilePayload(uid, profile, true));
    }

    const safeMaxRent = sanitizeBudget(search.maxRentPcm);
    const safeMinBeds = Math.min(10, Math.max(-1, Math.round(search.minBedrooms)));

    if (isNew || !searchSnap.exists()) {
      batch.set(searchRef, {
        id: clip(search.id, 128),
        uid,
        label: clip(search.label || 'Saved Search Alert', 80),
        locationQuery: clip(search.locationQuery || '', 80),
        propertyType: search.propertyType,
        minBedrooms: safeMinBeds,
        maxRentPcm: safeMaxRent,
        petFriendlyOnly: Boolean(search.petFriendlyOnly),
        alertsEnabled: Boolean(search.alertsEnabled),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(searchRef, {
        label: clip(search.label || 'Saved Search Alert', 80),
        locationQuery: clip(search.locationQuery || '', 80),
        propertyType: search.propertyType,
        minBedrooms: safeMinBeds,
        maxRentPcm: safeMaxRent,
        petFriendlyOnly: Boolean(search.petFriendlyOnly),
        alertsEnabled: Boolean(search.alertsEnabled),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTenantSavedSearchInFirestore(
  uid: string,
  searchId: string
): Promise<void> {
  const path = `tenantProfiles/${uid}/savedSearches/${searchId}`;
  try {
    await deleteDoc(doc(db, 'tenantProfiles', uid, 'savedSearches', searchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchTenantApplications(
  uid: string
): Promise<TenantApplicationOffer[]> {
  const path = 'tenantApplications';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('tenantUid', '==', uid), limit(30))
    );
    return snap.docs.map((d) =>
      mapDocToApplicationOffer(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAgencyApplications(
  agentUid: string
): Promise<TenantApplicationOffer[]> {
  const path = 'tenantApplications';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('listingAgentId', '==', agentUid), limit(40))
    );
    return snap.docs.map((d) =>
      mapDocToApplicationOffer(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTenantApplicationInFirestore(
  uid: string,
  input: Omit<
    TenantApplicationOffer,
    'id' | 'tenantUid' | 'status' | 'agencyNote' | 'holdingDepositAmount' | 'securityDepositAmount' | 'createdAt' | 'updatedAt'
  > & { depositWeeks?: number }
): Promise<TenantApplicationOffer> {
  const path = 'tenantApplications';
  try {
    const id = `app-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
    const safeAsking = sanitizeBudget(input.askingRentPcm);
    const safeOffer = Math.min(safeAsking, sanitizeBudget(input.offerRentPcm));
    const holdingDepositAmount = Math.min(1731, calculateMaxHoldingDeposit(safeOffer));
    const secDep = calculateMaxSecurityDeposit(safeOffer, input.depositWeeks);
    const securityDepositAmount = Math.min(10385, secDep.maxAmount);
    const nowIso = new Date().toISOString();

    const record = {
      id,
      tenantUid: uid,
      propertyId: clip(input.propertyId, 128),
      listingAgentId: clip(input.listingAgentId || 'agent-a', 128),
      propertyTitle: clip(input.propertyTitle, 140),
      propertyAddress: clip(input.propertyAddress, 140),
      propertyArea: clip(input.propertyArea, 80),
      propertyPostcode: clip(input.propertyPostcode, 20),
      askingRentPcm: safeAsking,
      offerRentPcm: safeOffer,
      holdingDepositAmount,
      securityDepositAmount,
      proposedMoveInDate: clip(input.proposedMoveInDate, 20),
      occupantsCount: Math.min(12, Math.max(1, Math.round(input.occupantsCount || 1))),
      householdSummary: clip(input.householdSummary || 'Applicant household', 400),
      employmentSummary: clip(input.employmentSummary || 'Employed', 160),
      annualHouseholdIncome: Math.min(
        2000000,
        Math.max(0, Math.round(input.annualHouseholdIncome || 0))
      ),
      hasPets: Boolean(input.hasPets),
      petDetails: clip(input.petDetails || '', 120),
      applicantNote: clip(input.applicantNote || '', 400),
      status: 'Submitted' as TenancyOfferStatus,
      agencyNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'tenantApplications', id), record);
    await batch.commit();

    return {
      id,
      tenantUid: uid,
      propertyId: record.propertyId,
      listingAgentId: record.listingAgentId,
      propertyTitle: record.propertyTitle,
      propertyAddress: record.propertyAddress,
      propertyArea: record.propertyArea,
      propertyPostcode: record.propertyPostcode,
      askingRentPcm: safeAsking,
      offerRentPcm: safeOffer,
      holdingDepositAmount,
      securityDepositAmount,
      proposedMoveInDate: record.proposedMoveInDate,
      occupantsCount: record.occupantsCount,
      householdSummary: record.householdSummary,
      employmentSummary: record.employmentSummary,
      annualHouseholdIncome: record.annualHouseholdIncome,
      hasPets: record.hasPets,
      petDetails: record.petDetails,
      applicantNote: record.applicantNote,
      status: 'Submitted',
      agencyNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateTenantApplicationInFirestore(
  applicationId: string,
  patch: Partial<
    Pick<
      TenantApplicationOffer,
      'proposedMoveInDate' | 'applicantNote' | 'status' | 'agencyNote'
    >
  >
): Promise<void> {
  const path = `tenantApplications/${applicationId}`;
  try {
    const clean: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof patch.proposedMoveInDate === 'string') {
      clean.proposedMoveInDate = clip(patch.proposedMoveInDate, 20);
    }
    if (typeof patch.applicantNote === 'string') {
      clean.applicantNote = clip(patch.applicantNote, 400);
    }
    if (typeof patch.agencyNote === 'string') {
      clean.agencyNote = clip(patch.agencyNote, 240);
    }
    if (patch.status) {
      clean.status = patch.status;
    }

    await updateDoc(doc(db, 'tenantApplications', applicationId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

