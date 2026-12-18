import {
  collection,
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
  AdminAgentStatus,
  AdminListingStatus,
  AgencyRegistrationInput,
  AgentPrivateProfile,
  AgentProfile,
  PropertyListing,
} from '../types';
import {
  clampAdvertisedRentPcm,
  getStatutoryDepositCapWeeks,
} from '../utils/tenancyLaws';

export const ACCEPTED_TERMS_VERSION = '2026-12-fee50-first-list-v2';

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

export function isAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === 'emiforg@gmail.com');
}

function mapDocToAgency(id: string, data: Record<string, unknown>): AgentProfile {
  return {
    id,
    ownerUid: String(data.ownerUid ?? id),
    isRegisteredAccount: true,
    code: String(data.code ?? 'PARTNER'),
    agentName: String(data.agentName ?? ''),
    agencyName: String(data.agencyName ?? ''),
    legalEntityName: String(data.legalEntityName ?? data.agencyName ?? ''),
    roleTitle: String(data.roleTitle ?? 'Lettings Partner'),
    jurisdictionType:
      data.jurisdictionType === 'International' ? 'International' : 'UK',
    accountRole:
      data.accountRole === 'property_manager' || data.accountRole === 'landlord'
        ? data.accountRole
        : 'agent',
    countryCode: String(data.countryCode ?? 'GB'),
    countryName: String(data.countryName ?? 'United Kingdom'),
    region: String(data.region ?? ''),
    postcodeCoverage: String(data.postcodeCoverage ?? ''),
    companyRegNumber: String(data.companyRegNumber ?? ''),
    membershipNo: String(data.membershipNo ?? ''),
    accreditation: String(data.accreditation ?? ''),
    redressScheme: String(data.redressScheme ?? ''),
    redressNumber: String(data.redressNumber ?? ''),
    cmpScheme: String(data.cmpScheme ?? ''),
    cmpNumber: String(data.cmpNumber ?? ''),
    icoNumber: String(data.icoNumber ?? ''),
    internationalLicenseNo: String(data.internationalLicenseNo ?? ''),
    canListUkDirectly: Boolean(data.canListUkDirectly),
    defaultSplitListing: Number(data.defaultSplitListing ?? 50),
    defaultSplitIntroducing: Number(data.defaultSplitIntroducing ?? 50),
    status: (data.status as AdminAgentStatus) ?? 'Under Review',
    bio: String(data.bio ?? ''),
    partnerIds: Array.isArray(data.partnerIds)
      ? (data.partnerIds as string[]).slice(0, 25)
      : [],
    landlordCharterAccepted: Boolean(data.landlordCharterAccepted),
    rentersActAccepted: Boolean(data.rentersActAccepted),
    gdprAmlAccepted: Boolean(data.gdprAmlAccepted),
  };
}

function mapDocToListing(id: string, data: Record<string, unknown>): PropertyListing {
  return {
    id,
    ownerUid: String(data.ownerUid ?? data.listingAgentId ?? ''),
    isCloudPersisted: true,
    reference: String(data.reference ?? id),
    title: String(data.title ?? ''),
    addressLine: String(data.addressLine ?? ''),
    area: String(data.area ?? ''),
    city: String(data.city ?? ''),
    postcode: String(data.postcode ?? ''),
    propertyType: (data.propertyType as PropertyListing['propertyType']) ?? 'Apartment',
    bedrooms: Number(data.bedrooms ?? 1),
    bathrooms: Number(data.bathrooms ?? 1),
    rentPcm: clampAdvertisedRentPcm(Number(data.rentPcm ?? 2000)),
    depositWeeks: Number(data.depositWeeks ?? 5),
    furnishing: (data.furnishing as PropertyListing['furnishing']) ?? 'Furnished',
    epcRating: (data.epcRating as PropertyListing['epcRating']) ?? 'B',
    councilTaxBand: String(data.councilTaxBand ?? 'Band D'),
    availableFrom: String(data.availableFrom ?? 'Available Now'),
    imageUrl: String(data.imageUrl ?? ''),
    description: String(data.description ?? ''),
    features: Array.isArray(data.features)
      ? (data.features as string[]).slice(0, 20)
      : [],
    listingAgentId: String(data.listingAgentId ?? data.ownerUid ?? ''),
    sharingScope: (data.sharingScope as PropertyListing['sharingScope']) ?? 'Open Network',
    selectedPartnerIds: Array.isArray(data.selectedPartnerIds)
      ? (data.selectedPartnerIds as string[]).slice(0, 25)
      : [],
    sharingPermissionGranted: Boolean(data.sharingPermissionGranted),
    proposedSplitListing: Number(data.proposedSplitListing ?? 50),
    proposedSplitIntroducing: Number(data.proposedSplitIntroducing ?? 50),
    publicListed: Boolean(data.publicListed),
    adminStatus: (data.adminStatus as AdminListingStatus) ?? 'Pending Review',
    landlordProtectedNote: String(
      data.landlordProtectedNote ??
        'Protected — held solely by lead listing agency.'
    ),
    createdAt: toIso(data.createdAt),
    lat: typeof data.lat === 'number' ? data.lat : undefined,
    lng: typeof data.lng === 'number' ? data.lng : undefined,
    sourceUrl: typeof data.sourceUrl === 'string' && data.sourceUrl ? data.sourceUrl : undefined,
  };
}

export async function fetchDirectoryAgencies(
  isAdmin: boolean
): Promise<AgentProfile[]> {
  const path = 'agencies';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(
          collection(db, path),
          where('status', 'in', ['Approved', 'Under Review']),
          limit(100)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) =>
      mapDocToAgency(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOwnAgencyProfile(
  uid: string
): Promise<AgentProfile | null> {
  const path = `agencies/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'agencies', uid));
    if (!snap.exists()) return null;
    return mapDocToAgency(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchOwnAgencyPrivateProfile(
  uid: string
): Promise<AgentPrivateProfile | null> {
  const path = `agencyPrivate/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'agencyPrivate', uid));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      ownerUid: String(d.ownerUid ?? uid),
      contactEmail: String(d.contactEmail ?? ''),
      contactPhone: String(d.contactPhone ?? ''),
      registeredOfficeAddress: String(d.registeredOfficeAddress ?? ''),
      complianceOfficerName: String(d.complianceOfficerName ?? ''),
      amlChecksConfirmed: Boolean(d.amlChecksConfirmed),
      acceptedTermsVersion: String(
        d.acceptedTermsVersion ?? ACCEPTED_TERMS_VERSION
      ),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicVerifiedListings(): Promise<PropertyListing[]> {
  const path = 'listings';
  try {
    const q = query(
      collection(db, path),
      where('publicListed', '==', true),
      where('adminStatus', '==', 'Verified'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) =>
      mapDocToListing(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAgentAccessibleListings(
  uid: string,
  isAdmin: boolean
): Promise<PropertyListing[]> {
  const path = 'listings';
  try {
    if (isAdmin) {
      const snap = await getDocs(query(collection(db, path), limit(100)));
      return snap.docs.map((d) =>
        mapDocToListing(d.id, d.data() as Record<string, unknown>)
      );
    }

    const [ownSnap, sharedSnap] = await Promise.all([
      getDocs(query(collection(db, path), where('ownerUid', '==', uid), limit(100))),
      getDocs(
        query(
          collection(db, path),
          where('sharingPermissionGranted', '==', true),
          where('sharingScope', '==', 'Open Network'),
          limit(100)
        )
      ),
    ]);

    const byId = new Map<string, PropertyListing>();
    for (const d of [...ownSnap.docs, ...sharedSnap.docs]) {
      byId.set(d.id, mapDocToListing(d.id, d.data() as Record<string, unknown>));
    }
    return Array.from(byId.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function registerAgencyInFirestore(
  uid: string,
  input: AgencyRegistrationInput,
  userIsAdmin: boolean
): Promise<{ agency: AgentProfile; privateInfo: AgentPrivateProfile }> {
  const path = `agencies/${uid}`;
  const isUkOrHasUkBranch =
    input.jurisdictionType === 'UK' || input.hasUkRegulatedBranch;
  const codeSuffix = uid.slice(0, 4).toUpperCase();
  const rolePrefix =
    input.accountRole === 'property_manager'
      ? 'PM'
      : input.accountRole === 'landlord'
      ? 'LND'
      : input.jurisdictionType === 'UK'
      ? 'UK'
      : 'INTL';
  const code = `${rolePrefix}-${codeSuffix}`;
  const membershipNo = `MOLS-${input.countryCode.toUpperCase()}-${codeSuffix}`;

  const splitListing = Math.min(70, Math.max(30, Math.round(input.defaultSplitListing)));
  const splitIntro = 100 - splitListing;
  const countryCode = input.countryCode.trim().toUpperCase().slice(0, 3) || 'GB';

  const accreditation =
    input.accountRole === 'landlord'
      ? `Verified Residential Landlord (${clip(input.countryName, 40)})`
      : isUkOrHasUkBranch
      ? `${clip(input.redressScheme, 45)} · ${clip(input.cmpScheme || 'CMP Verified', 45)}`
      : `International Introducing Partner (${clip(input.countryName, 40)})`;

  const agencyPayload = {
    id: uid,
    ownerUid: uid,
    code: clip(code, 20),
    agentName: clip(input.agentName, 100),
    agencyName: clip(input.agencyName, 120),
    legalEntityName: clip(input.legalEntityName, 140),
    roleTitle: clip(input.roleTitle || 'Principal Letting Agent', 80),
    jurisdictionType: input.jurisdictionType,
    accountRole: input.accountRole,
    countryCode,
    countryName: clip(input.countryName, 60),
    region: clip(input.region, 80),
    postcodeCoverage: clip(input.postcodeCoverage || 'International Relocations', 100),
    companyRegNumber: clip(input.companyRegNumber, 60),
    membershipNo: clip(membershipNo, 60),
    accreditation: clip(accreditation, 120),
    redressScheme: clip(
      input.accountRole === 'landlord'
        ? 'Private Residential Landlord (Statutory Direct)'
        : isUkOrHasUkBranch
        ? input.redressScheme
        : 'International Partner (Introducing Only)',
      100
    ),
    redressNumber: clip(input.redressNumber || '', 60),
    cmpScheme: clip(input.cmpScheme || '', 80),
    cmpNumber: clip(input.cmpNumber || '', 60),
    icoNumber: clip(input.icoNumber || '', 60),
    internationalLicenseNo: clip(input.internationalLicenseNo || '', 80),
    canListUkDirectly:
      input.accountRole === 'landlord' ? false : isUkOrHasUkBranch,
    defaultSplitListing: splitListing,
    defaultSplitIntroducing: splitIntro,
    status: (userIsAdmin ? 'Approved' : 'Under Review') as AdminAgentStatus,
    bio: clip(input.bio || '', 800),
    partnerIds: ['agent-a', 'agent-b', 'agent-c', 'agent-q'],
    landlordCharterAccepted: true,
    rentersActAccepted: true,
    gdprAmlAccepted: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const privatePayload = {
    ownerUid: uid,
    contactEmail: clip(input.contactEmail, 160),
    contactPhone: clip(input.contactPhone, 40),
    registeredOfficeAddress: clip(input.registeredOfficeAddress, 240),
    complianceOfficerName: clip(input.complianceOfficerName, 100),
    amlChecksConfirmed: true,
    acceptedTermsVersion: ACCEPTED_TERMS_VERSION,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'agencies', uid), agencyPayload);
    batch.set(doc(db, 'agencyPrivate', uid), privatePayload);
    await batch.commit();

    return {
      agency: mapDocToAgency(uid, agencyPayload as unknown as Record<string, unknown>),
      privateInfo: {
        ownerUid: uid,
        contactEmail: privatePayload.contactEmail,
        contactPhone: privatePayload.contactPhone,
        registeredOfficeAddress: privatePayload.registeredOfficeAddress,
        complianceOfficerName: privatePayload.complianceOfficerName,
        amlChecksConfirmed: true,
        acceptedTermsVersion: ACCEPTED_TERMS_VERSION,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateAgencyProfileInFirestore(
  uid: string,
  updates: Partial<AgentProfile>,
  privateUpdates?: Partial<AgentPrivateProfile>
): Promise<void> {
  const path = `agencies/${uid}`;
  try {
    const splitListing =
      typeof updates.defaultSplitListing === 'number'
        ? Math.min(70, Math.max(30, Math.round(updates.defaultSplitListing)))
        : undefined;

    const cleanUpdates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.agentName === 'string') {
      cleanUpdates.agentName = clip(updates.agentName, 100);
    }
    if (typeof updates.agencyName === 'string') {
      cleanUpdates.agencyName = clip(updates.agencyName, 120);
    }
    if (typeof updates.legalEntityName === 'string') {
      cleanUpdates.legalEntityName = clip(updates.legalEntityName, 140);
    }
    if (typeof updates.roleTitle === 'string') {
      cleanUpdates.roleTitle = clip(updates.roleTitle, 80);
    }
    if (updates.accountRole) {
      cleanUpdates.accountRole = updates.accountRole;
    }
    if (typeof updates.region === 'string') {
      cleanUpdates.region = clip(updates.region, 80);
    }
    if (typeof updates.postcodeCoverage === 'string') {
      cleanUpdates.postcodeCoverage = clip(updates.postcodeCoverage, 100);
    }
    if (typeof updates.companyRegNumber === 'string') {
      cleanUpdates.companyRegNumber = clip(updates.companyRegNumber, 60);
    }
    if (typeof updates.accreditation === 'string') {
      cleanUpdates.accreditation = clip(updates.accreditation, 120);
    }
    if (typeof updates.redressScheme === 'string') {
      cleanUpdates.redressScheme = clip(updates.redressScheme, 100);
    }
    if (typeof updates.redressNumber === 'string') {
      cleanUpdates.redressNumber = clip(updates.redressNumber, 60);
    }
    if (typeof updates.cmpScheme === 'string') {
      cleanUpdates.cmpScheme = clip(updates.cmpScheme, 80);
    }
    if (typeof updates.cmpNumber === 'string') {
      cleanUpdates.cmpNumber = clip(updates.cmpNumber, 60);
    }
    if (typeof updates.icoNumber === 'string') {
      cleanUpdates.icoNumber = clip(updates.icoNumber, 60);
    }
    if (typeof updates.internationalLicenseNo === 'string') {
      cleanUpdates.internationalLicenseNo = clip(updates.internationalLicenseNo, 80);
    }
    if (typeof splitListing === 'number') {
      cleanUpdates.defaultSplitListing = splitListing;
      cleanUpdates.defaultSplitIntroducing = 100 - splitListing;
    }
    if (typeof updates.bio === 'string') {
      cleanUpdates.bio = clip(updates.bio, 800);
    }
    if (Array.isArray(updates.partnerIds)) {
      cleanUpdates.partnerIds = updates.partnerIds.slice(0, 25);
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'agencies', uid), cleanUpdates);

    if (privateUpdates) {
      const cleanPriv: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (typeof privateUpdates.contactEmail === 'string') {
        cleanPriv.contactEmail = clip(privateUpdates.contactEmail, 160);
      }
      if (typeof privateUpdates.contactPhone === 'string') {
        cleanPriv.contactPhone = clip(privateUpdates.contactPhone, 40);
      }
      if (typeof privateUpdates.registeredOfficeAddress === 'string') {
        cleanPriv.registeredOfficeAddress = clip(
          privateUpdates.registeredOfficeAddress,
          240
        );
      }
      if (typeof privateUpdates.complianceOfficerName === 'string') {
        cleanPriv.complianceOfficerName = clip(
          privateUpdates.complianceOfficerName,
          100
        );
      }
      batch.update(doc(db, 'agencyPrivate', uid), cleanPriv);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateAgencyStatusInFirestore(
  agencyId: string,
  status: AdminAgentStatus
): Promise<void> {
  const path = `agencies/${agencyId}`;
  try {
    await updateDoc(doc(db, 'agencies', agencyId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createListingInFirestore(
  uid: string,
  userIsAdmin: boolean,
  input: Omit<PropertyListing, 'id' | 'reference' | 'createdAt' | 'adminStatus'>
): Promise<PropertyListing> {
  const listingId = `prop-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
  const path = `listings/${listingId}`;
  const cleanPostcode = input.postcode.split(' ')[0]?.toUpperCase() || 'UK';
  const refNum = Math.floor(100 + Math.random() * 899);
  const reference = `MOLS-${cleanPostcode}-${refNum}`;
  const safeRent = Math.max(300, clampAdvertisedRentPcm(input.rentPcm));
  const safeDepositWeeks = Math.min(
    input.depositWeeks,
    getStatutoryDepositCapWeeks(safeRent)
  );
  const splitListing = Math.min(70, Math.max(30, Math.round(input.proposedSplitListing)));
  const splitIntroducing = 100 - splitListing;
  const adminStatus: AdminListingStatus = userIsAdmin
    ? 'Verified'
    : 'Pending Review';

  const sanitizedFeatures = input.features
    .map((f) => clip(f, 120))
    .filter(Boolean)
    .slice(0, 20);

  const payload: Record<string, unknown> = {
    id: listingId,
    ownerUid: uid,
    reference: clip(reference, 40),
    title: clip(input.title, 140),
    addressLine: clip(input.addressLine, 140),
    area: clip(input.area, 80),
    city: clip(input.city, 80),
    postcode: clip(input.postcode, 20),
    propertyType: input.propertyType,
    bedrooms: Math.max(0, Math.min(20, Math.round(input.bedrooms))),
    bathrooms: Math.max(1, Math.min(15, Math.round(input.bathrooms))),
    rentPcm: safeRent,
    depositWeeks: safeDepositWeeks,
    furnishing: input.furnishing,
    epcRating: input.epcRating,
    councilTaxBand: clip(input.councilTaxBand || 'Band D', 40),
    availableFrom: clip(input.availableFrom || 'Available Now', 50),
    imageUrl: clip(input.imageUrl, 500),
    description: clip(input.description, 2000),
    features: sanitizedFeatures,
    listingAgentId: uid,
    sharingScope: input.sharingScope,
    selectedPartnerIds: input.selectedPartnerIds.slice(0, 25),
    sharingPermissionGranted:
      input.sharingScope === 'Private' ? false : Boolean(input.sharingPermissionGranted),
    proposedSplitListing: splitListing,
    proposedSplitIntroducing: splitIntroducing,
    publicListed: Boolean(input.publicListed),
    adminStatus,
    landlordProtectedNote:
      'Confidential landlord mandate held exclusively by the lead listing agency.',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.lat === 'number' && input.lat >= 49 && input.lat <= 61) {
    payload.lat = input.lat;
  }
  if (typeof input.lng === 'number' && input.lng >= -9 && input.lng <= 3) {
    payload.lng = input.lng;
  }
  if (typeof input.sourceUrl === 'string' && input.sourceUrl.trim()) {
    payload.sourceUrl = clip(input.sourceUrl, 300);
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'listings', listingId), payload);
    batch.set(doc(db, 'listings', listingId, 'private', 'landlord'), {
      ownerUid: uid,
      landlordProtectedNote: clip(
        input.landlordProtectedNote ||
          'Private landlord instruction recorded by lead listing agent.',
        500
      ),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return mapDocToListing(listingId, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateListingInFirestore(
  listingId: string,
  updates: Partial<PropertyListing>
): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    const clean: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.title === 'string') clean.title = clip(updates.title, 140);
    if (typeof updates.addressLine === 'string') {
      clean.addressLine = clip(updates.addressLine, 140);
    }
    if (typeof updates.area === 'string') clean.area = clip(updates.area, 80);
    if (typeof updates.city === 'string') clean.city = clip(updates.city, 80);
    if (typeof updates.postcode === 'string') clean.postcode = clip(updates.postcode, 20);
    if (updates.propertyType) clean.propertyType = updates.propertyType;
    if (typeof updates.bedrooms === 'number') {
      clean.bedrooms = Math.max(0, Math.min(20, Math.round(updates.bedrooms)));
    }
    if (typeof updates.bathrooms === 'number') {
      clean.bathrooms = Math.max(1, Math.min(15, Math.round(updates.bathrooms)));
    }
    if (typeof updates.rentPcm === 'number') {
      const safeRent = Math.max(300, clampAdvertisedRentPcm(updates.rentPcm));
      clean.rentPcm = safeRent;
      clean.depositWeeks = getStatutoryDepositCapWeeks(safeRent);
    }
    if (updates.furnishing) clean.furnishing = updates.furnishing;
    if (updates.epcRating) clean.epcRating = updates.epcRating;
    if (typeof updates.councilTaxBand === 'string') {
      clean.councilTaxBand = clip(updates.councilTaxBand, 40);
    }
    if (typeof updates.availableFrom === 'string') {
      clean.availableFrom = clip(updates.availableFrom, 50);
    }
    if (typeof updates.imageUrl === 'string') {
      clean.imageUrl = clip(updates.imageUrl, 500);
    }
    if (typeof updates.description === 'string') {
      clean.description = clip(updates.description, 2000);
    }
    if (Array.isArray(updates.features)) {
      clean.features = updates.features
        .map((f) => clip(f, 120))
        .filter(Boolean)
        .slice(0, 20);
    }
    if (updates.sharingScope) {
      clean.sharingScope = updates.sharingScope;
      clean.sharingPermissionGranted =
        updates.sharingScope === 'Private'
          ? false
          : Boolean(updates.sharingPermissionGranted);
    } else if (typeof updates.sharingPermissionGranted === 'boolean') {
      clean.sharingPermissionGranted = updates.sharingPermissionGranted;
    }
    if (Array.isArray(updates.selectedPartnerIds)) {
      clean.selectedPartnerIds = updates.selectedPartnerIds.slice(0, 25);
    }
    if (typeof updates.proposedSplitListing === 'number') {
      const s = Math.min(70, Math.max(30, Math.round(updates.proposedSplitListing)));
      clean.proposedSplitListing = s;
      clean.proposedSplitIntroducing = 100 - s;
    }
    if (typeof updates.publicListed === 'boolean') {
      clean.publicListed = updates.publicListed;
    }

    await updateDoc(doc(db, 'listings', listingId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateListingStatusInFirestore(
  listingId: string,
  adminStatus: AdminListingStatus
): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await updateDoc(doc(db, 'listings', listingId), {
      adminStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
