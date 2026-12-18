export const MAX_ADVERTISED_RENT_PCM = 7500;

export function clampAdvertisedRentPcm(rentPcm: number): number {
  if (!Number.isFinite(rentPcm)) return 0;
  return Math.min(Math.max(0, Math.round(rentPcm)), MAX_ADVERTISED_RENT_PCM);
}

export function getStatutoryDepositCapWeeks(rentPcm: number): 5 | 6 {
  return rentPcm * 12 >= 50000 ? 6 : 5;
}

export function calculateMaxSecurityDeposit(
  rentPcm: number,
  requestedWeeks?: number
): {
  weeks: number;
  maxAmount: number;
  annualRent: number;
} {
  const annualRent = Math.max(0, rentPcm) * 12;
  const statutoryWeeks = getStatutoryDepositCapWeeks(rentPcm);
  const effectiveWeeks =
    typeof requestedWeeks === 'number'
      ? Math.min(Math.max(0, requestedWeeks), statutoryWeeks)
      : statutoryWeeks;

  // Always floor rather than round up so the displayed figure never exceeds
  // the statutory 5-week or 6-week cap under the Tenant Fees Act 2019.
  const maxAmount = Math.floor((annualRent / 52) * effectiveWeeks);

  return {
    weeks: effectiveWeeks,
    maxAmount,
    annualRent,
  };
}

export function calculateMaxHoldingDeposit(rentPcm: number): number {
  const annualRent = Math.max(0, rentPcm) * 12;
  return Math.floor(annualRent / 52);
}

export const AGENT_ANNUAL_FEE_EX_VAT_GBP = 50;
export const AGENT_ANNUAL_FEE_INC_VAT_GBP = 60;
export const AGENT_FREE_TRIAL_DAYS = 30;

export function normalizeUnitKey(addressLine: string, postcode: string): string {
  const normPostcode = postcode.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normAddress = addressLine
    .toLowerCase()
    .replace(/\b(apartment|apt|flat|unit)\b/g, 'unit')
    .replace(/\broad\b/g, 'rd')
    .replace(/\bstreet\b/g, 'st')
    .replace(/\bavenue\b/g, 'ave')
    .replace(/\bsquare\b/g, 'sq')
    .replace(/\bgardens\b/g, 'gdns')
    .replace(/\bplace\b/g, 'pl')
    .replace(/\bterrace\b/g, 'ter')
    .replace(/\bcourt\b/g, 'ct')
    .replace(/\bdrive\b/g, 'dr')
    .replace(/\blane\b/g, 'ln')
    .replace(/[^a-z0-9]/g, '');
  return `${normPostcode}::${normAddress}`;
}

export function findDuplicateUnitListing<
  T extends { id: string; addressLine: string; postcode: string; reference: string; listingAgentId: string }
>(
  listings: T[],
  addressLine: string,
  postcode: string,
  excludeListingId?: string
): T | undefined {
  const cleanAddr = addressLine.trim();
  const cleanPc = postcode.trim();
  if (!cleanAddr || !cleanPc) return undefined;
  const targetKey = normalizeUnitKey(cleanAddr, cleanPc);
  return listings.find(
    (item) =>
      item.id !== excludeListingId &&
      normalizeUnitKey(item.addressLine, item.postcode) === targetKey
  );
}

