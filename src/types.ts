export type AgentId = 'agent-a' | 'agent-b' | 'agent-c';

export type PropertyType = 'House' | 'Flat' | 'Apartment' | 'Studio' | 'Maisonette';

export type SharingScope = 'Private' | 'Selected Partners' | 'Open Network';

export type AdminAgentStatus = 'Approved' | 'Under Review' | 'Suspended';

export type AdminListingStatus = 'Verified' | 'Pending Review' | 'Flagged';

export type CommissionAgreementStatus = 'Proposed' | 'Agreed' | 'Declined';

export type ProgressionStage =
  | 'Introduction Logged'
  | 'Viewing Completed'
  | 'Offer Submitted'
  | 'Referencing & Right to Rent'
  | 'Tenancy Agreed';

export interface AgentProfile {
  id: AgentId;
  code: string;
  agentName: string;
  agencyName: string;
  roleTitle: string;
  region: string;
  postcodeCoverage: string;
  membershipNo: string;
  accreditation: string;
  defaultSplitListing: number;
  defaultSplitIntroducing: number;
  status: AdminAgentStatus;
  bio: string;
  partnerIds: AgentId[];
  landlordCharterAccepted: boolean;
}

export interface PropertyListing {
  id: string;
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
  minTermMonths: number;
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

export type AppArea = 'public' | 'agent' | 'admin' | 'rules';

export type AgentSection =
  | 'dashboard'
  | 'my-listings'
  | 'network-search'
  | 'introductions'
  | 'viewings'
  | 'progression'
  | 'activity'
  | 'profile';
