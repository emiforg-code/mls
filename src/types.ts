export type AgentId = string;

export type PropertyType = 'House' | 'Flat' | 'Apartment' | 'Studio' | 'Maisonette';

export type SharingScope = 'Private' | 'Selected Partners' | 'Open Network';

export type AdminAgentStatus = 'Approved' | 'Under Review' | 'Suspended';

export type AdminListingStatus = 'Verified' | 'Pending Review' | 'Flagged';

export type CommissionAgreementStatus = 'Proposed' | 'Agreed' | 'Declined';

export type AgencyJurisdictionType = 'UK' | 'International';

export type AccountRole = 'agent' | 'property_manager' | 'landlord';

export type ProgressionStage =
  | 'Introduction Logged'
  | 'Viewing Completed'
  | 'Offer Submitted'
  | 'Referencing & Right to Rent'
  | 'Tenancy Agreed';

export interface AgentProfile {
  id: AgentId;
  ownerUid?: string;
  isRegisteredAccount?: boolean;
  code: string;
  agentName: string;
  agencyName: string;
  legalEntityName?: string;
  roleTitle: string;
  jurisdictionType?: AgencyJurisdictionType;
  accountRole?: AccountRole;
  countryCode?: string;
  countryName?: string;
  region: string;
  postcodeCoverage: string;
  companyRegNumber?: string;
  membershipNo: string;
  accreditation: string;
  redressScheme?: string;
  redressNumber?: string;
  cmpScheme?: string;
  cmpNumber?: string;
  icoNumber?: string;
  internationalLicenseNo?: string;
  canListUkDirectly?: boolean;
  defaultSplitListing: number;
  defaultSplitIntroducing: number;
  status: AdminAgentStatus;
  bio: string;
  partnerIds: AgentId[];
  landlordCharterAccepted: boolean;
  rentersActAccepted?: boolean;
  gdprAmlAccepted?: boolean;
}

export interface AgentPrivateProfile {
  ownerUid: string;
  contactEmail: string;
  contactPhone: string;
  registeredOfficeAddress: string;
  complianceOfficerName: string;
  amlChecksConfirmed: boolean;
  acceptedTermsVersion: string;
}

export interface AgencyRegistrationInput {
  agencyName: string;
  legalEntityName: string;
  agentName: string;
  roleTitle: string;
  jurisdictionType: AgencyJurisdictionType;
  accountRole: AccountRole;
  countryCode: string;
  countryName: string;
  region: string;
  postcodeCoverage: string;
  companyRegNumber: string;
  redressScheme: string;
  redressNumber: string;
  cmpScheme: string;
  cmpNumber: string;
  icoNumber: string;
  internationalLicenseNo: string;
  hasUkRegulatedBranch: boolean;
  defaultSplitListing: number;
  bio: string;
  contactEmail: string;
  contactPhone: string;
  registeredOfficeAddress: string;
  complianceOfficerName: string;
  landlordCharterAccepted: boolean;
  rentersActAccepted: boolean;
  gdprAmlAccepted: boolean;
  amlChecksConfirmed: boolean;
}

export interface PropertyListing {
  id: string;
  ownerUid?: string;
  isCloudPersisted?: boolean;
  reference: string;
  title: string;
  addressLine: string;
  area: string;
  city: string;
  postcode: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  rentPcm: number;
  depositWeeks: number;
  furnishing: 'Furnished' | 'Unfurnished' | 'Part-Furnished';
  epcRating: 'A' | 'B' | 'C' | 'D';
  councilTaxBand: string;
  availableFrom: string;
  imageUrl: string;
  description: string;
  features: string[];
  listingAgentId: AgentId;
  sharingScope: SharingScope;
  selectedPartnerIds: AgentId[];
  sharingPermissionGranted: boolean;
  proposedSplitListing: number;
  proposedSplitIntroducing: number;
  publicListed: boolean;
  adminStatus: AdminListingStatus;
  landlordProtectedNote: string;
  createdAt: string;
  lat?: number;
  lng?: number;
  sourceUrl?: string;
}

export interface TenantIntroduction {
  id: string;
  propertyId: string;
  listingAgentId: AgentId;
  introducingAgentId: AgentId;
  anonymisedTenantRef: string;
  tenantProfileSummary: string;
  introducedAt: string;
  splitListingPercent: number;
  splitIntroducingPercent: number;
  commissionStatus: CommissionAgreementStatus;
  commissionAgreedAt?: string;
  commissionAgreedBy?: AgentId;
  stage: ProgressionStage;
  offerRentPcm?: number;
  notes: string;
}

export interface ViewingAppointment {
  id: string;
  propertyId: string;
  introductionId?: string;
  listingAgentId: AgentId;
  introducingAgentId?: AgentId;
  visitorType: 'Direct Tenant Enquiry (Demo)' | 'Partner Agent Introduction';
  visitorRef: string;
  date: string;
  timeSlot: string;
  status: 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actorId: AgentId | 'admin' | 'public';
  propertyId?: string;
  category: 'Listing' | 'Sharing' | 'Commission' | 'Introduction' | 'Viewing' | 'Progression' | 'Admin';
  summary: string;
  detail: string;
}

export type AppArea =
  | 'public'
  | 'tenant'
  | 'guides'
  | 'landlords'
  | 'agent'
  | 'admin'
  | 'rules'
  | 'regulations';

export type AgentSection =
  | 'dashboard'
  | 'my-listings'
  | 'network-search'
  | 'introductions'
  | 'viewings'
  | 'progression'
  | 'activity'
  | 'profile';

export type ShortlistStatus =
  | 'Shortlisted'
  | 'Viewing Requested'
  | 'Applied'
  | 'Ruled Out';

export type ShortlistPriority = 'Top Pick' | 'Shortlist' | 'Backup';

export type HouseholdType =
  | 'Solo Professional'
  | 'Couple'
  | 'Sharers'
  | 'Family'
  | 'Student / Guarantor';

export type TenantEmploymentStatus =
  | 'Employed Full-Time'
  | 'Self-Employed'
  | 'Relocating'
  | 'Student'
  | 'Other';

export type TenantViewingFormat = 'In-Person' | 'Live Video';

export type TenantViewingStatus =
  | 'Requested'
  | 'Confirmed'
  | 'Rescheduled'
  | 'Cancelled'
  | 'Completed';

export interface TenantSavedItem {
  propertyId: string;
  shortlistStatus: ShortlistStatus;
  priority: ShortlistPriority;
  personalNote: string;
  commuteLabel: string;
  savedAt: string;
  updatedAt: string;
}

export interface TenantApplicantProfile {
  uid: string;
  displayName: string;
  email: string;
  preferredAreas: string;
  maxBudgetPcm: number;
  minBedrooms: number;
  desiredMoveIn: string;
  householdType: HouseholdType;
  occupantsCount: number;
  hasPets: boolean;
  petDetails: string;
  annualHouseholdIncome: number;
  employmentStatus: TenantEmploymentStatus;
  furnishingPref: 'Any' | 'Furnished' | 'Unfurnished' | 'Part-Furnished';
  applicantBio: string;
  savedPropertyIds: string[];
  comparePropertyIds: string[];
  updatedAt: string;
}

export interface TenantViewingRequest {
  id: string;
  tenantUid: string;
  propertyId: string;
  listingAgentId: AgentId;
  propertyTitle: string;
  propertyAddress: string;
  propertyArea: string;
  propertyPostcode: string;
  rentPcm: number;
  preferredDate: string;
  timeSlot: string;
  alternativeDate: string;
  viewingFormat: TenantViewingFormat;
  householdSummary: string;
  moveInTarget: string;
  hasPets: boolean;
  status: TenantViewingStatus;
  createdAt: string;
  updatedAt: string;
}

export type TenantHubTab = 'saved' | 'alerts' | 'compare' | 'viewings' | 'passport';

export interface TenantSavedSearch {
  id: string;
  uid: string;
  label: string;
  locationQuery: string;
  propertyType: 'All' | PropertyType;
  minBedrooms: number; // -1 for Any, 0 for Studio, 1..4 for 1+..4+
  maxRentPcm: number;
  petFriendlyOnly: boolean;
  alertsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TenancyOfferStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Accepted for Referencing'
  | 'Declined'
  | 'Withdrawn';

export interface TenantApplicationOffer {
  id: string;
  tenantUid: string;
  propertyId: string;
  listingAgentId: AgentId;
  propertyTitle: string;
  propertyAddress: string;
  propertyArea: string;
  propertyPostcode: string;
  askingRentPcm: number;
  offerRentPcm: number;
  holdingDepositAmount: number;
  securityDepositAmount: number;
  proposedMoveInDate: string;
  occupantsCount: number;
  householdSummary: string;
  employmentSummary: string;
  annualHouseholdIncome: number;
  hasPets: boolean;
  petDetails: string;
  applicantNote: string;
  status: TenancyOfferStatus;
  agencyNote: string;
  createdAt: string;
  updatedAt: string;
}

export type NetworkLeadShareChoice =
  | 'Yes, I would share'
  | 'Tell me more'
  | 'Not this year';

export type NetworkLeadStatus = 'New' | 'Contacted' | 'Invited' | 'Archived';

export interface NetworkLead {
  id: string;
  fullName: string;
  agencyName: string;
  email: string;
  website: string;
  shareChoice: NetworkLeadShareChoice;
  message: string;
  source: 'christmas-popup';
  status: NetworkLeadStatus;
  createdAt: string;
  updatedAt: string;
}
