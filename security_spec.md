# Security Specification & Payload-First Threat Model (`mols.network`)

## 1. Data Invariants
1. **Identity & Email Verification**: Every mutation requires `request.auth != null` and `request.auth.token.email_verified == true`. `ownerUid` on `/agencies/{agencyId}`, `/agencyPrivate/{agencyId}`, and `/listings/{listingId}` must match `request.auth.uid` on create and remain immutable on update.
2. **Admin Escalation Prevention**: Self-registered agencies must be created with `status == 'Under Review'` (only `isAdmin()` can set `Approved` or `Suspended`). Only `isAdmin()` can change `adminStatus` on `/listings/{listingId}` or write to `/admins/{adminUid}`.
3. **PII Isolation (Split Collection)**: `/agencies/{agencyId}` stores business directory fields only (no email, phone, or residential/office street PII). Personal/compliance contact info lives strictly in `/agencyPrivate/{agencyId}` (`ownerUid == request.auth.uid || isAdmin()`). Confidential landlord instruction notes live in `/listings/{listingId}/private/{docId}` under a `get()` Master Gate to `/listings/{listingId}`.
4. **UK Statutory Caps Enforced at Database Layer**:
   - `rentPcm` on `/listings/{listingId}` is strictly bounded to `300 <= rentPcm <= 7500` (£7,500 pcm / £90,000 per year cap).
   - `depositWeeks` is capped at `<= 5` when `rentPcm * 12 < 50000`, and `<= 6` when `rentPcm * 12 >= 50000`.
   - `proposedSplitListing + proposedSplitIntroducing == 100` with both between `30` and `70`.
   - International agencies without UK Redress/CMP (`canListUkDirectly == false`) cannot publish direct UK listings (`adminStatus` / client & rule guard checks `get(/databases/$(database)/documents/agencies/$(request.auth.uid)).data.canListUkDirectly == true`).
5. **Temporal Integrity & Bounded Arrays**: `createdAt == request.time` on create and immutable thereafter; `updatedAt == request.time` on create and update. `partnerIds`, `features`, and `selectedPartnerIds` are bounded (`<= 25`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unverified Email Create**: Creating `/agencies/{uid}` with `email_verified: false`.
2. **Self-Approval Escalation**: Creating `/agencies/{uid}` with `status: 'Approved'` as a non-admin.
3. **Cross-Owner Spoof**: Creating `/agencies/{otherUid}` or setting `ownerUid: 'other-uid'`.
4. **Shadow Ghost Field**: Creating `/agencies/{uid}` with an unexpected key `isVerified: true`.
5. **Over-Cap Rent Injection**: Creating `/listings/{id}` with `rentPcm: 9500` (> £7,500 pcm legal ceiling).
6. **Illegal Deposit Weeks**: Creating `/listings/{id}` with `rentPcm: 2500` (< £50k/yr) and `depositWeeks: 6` (exceeds Tenant Fees Act 2019 5-week cap).
7. **Non-UK Unregulated Direct Listing**: Agency with `canListUkDirectly: false` attempting to create `/listings/{id}` directly.
8. **Suspended Agency Listing**: Agency with `status: 'Suspended'` attempting to create `/listings/{id}`.
9. **Client Timestamp Forgery**: Creating/updating a document with a backdated `createdAt` or `updatedAt != request.time`.
10. **PII Blanket Read**: Another signed-in agent trying to `get` or `list` `/agencyPrivate/{otherUid}` or `/listings/{id}/private/info`.
11. **Immutable Owner Tampering**: Updating `/listings/{id}` to overwrite `ownerUid`, `listingAgentId`, or `adminStatus` as non-admin.
12. **ID Poisoning**: Creating `/listings/{id}` with a 200-character or invalid-character ID (`../admin`).
13. **Cross-Tenant Profile Read/List**: Signed-in User B attempting to `get` or `list` `/tenantProfiles/{uidA}` or `/tenantProfiles/{uidA}/saved/{propId}`.
14. **Unbounded Saved/Compare Array Injection**: Updating `/tenantProfiles/{uid}` with `savedPropertyIds` > 30 items or `comparePropertyIds` > 4 items.
15. **Viewing Request Hijack / Terminal Mutation**: Tenant updating `status` directly to `'Confirmed'` or `'Completed'`, mutating a `'Cancelled'` viewing, or reading another tenant's `/tenantViewings/{id}`.
16. **Rental Bidding Above Asking Rent**: Submitting `/tenantApplications/{id}` with `offerRentPcm > askingRentPcm` or `offerRentPcm > 7500` (prohibited by England Renters' Rights Act).
17. **Self-Approving Tenancy Offer**: Applicant creating `/tenantApplications/{id}` with `status: 'Accepted for Referencing'` or mutating `agencyNote`.
18. **Cross-Tenant Saved Search Read**: Signed-in User B reading or creating `/tenantProfiles/{uidA}/savedSearches/{searchId}` without parent Master Gate ownership.
