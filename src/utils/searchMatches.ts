import { PropertyListing, TenantSavedSearch } from '../types';
import { MAX_ADVERTISED_RENT_PCM } from './tenancyLaws';

function extractOutwardToken(input: string): string {
  const ukOutwardMatch = input
    .toUpperCase()
    .match(/\b([A-Z]{1,2}\d[A-Z\d]?)\b/);
  if (ukOutwardMatch) return ukOutwardMatch[1];
  return input.trim();
}

export function propertyMatchesSavedSearch(
  prop: PropertyListing,
  search: Pick<
    TenantSavedSearch,
    | 'locationQuery'
    | 'propertyType'
    | 'minBedrooms'
    | 'maxRentPcm'
    | 'petFriendlyOnly'
  >
): boolean {
  if (!prop.publicListed || prop.adminStatus !== 'Verified') return false;
  if (prop.rentPcm > MAX_ADVERTISED_RENT_PCM) return false;

  const q = search.locationQuery.trim().toLowerCase();
  if (q) {
    const haystack =
      `${prop.area} ${prop.city} ${prop.postcode} ${prop.addressLine} ${prop.title}`.toLowerCase();
    const extracted = extractOutwardToken(q).toLowerCase();
    const firstSeg = q.split(',')[0]?.trim() || q;
    if (
      !haystack.includes(q) &&
      !haystack.includes(extracted) &&
      !haystack.includes(firstSeg)
    ) {
      return false;
    }
  }

  if (search.propertyType !== 'All' && prop.propertyType !== search.propertyType) {
    return false;
  }

  if (search.minBedrooms === 0) {
    if (prop.bedrooms !== 0) return false;
  } else if (search.minBedrooms > 0) {
    if (prop.bedrooms < search.minBedrooms) return false;
  }

  if (search.maxRentPcm > 0 && prop.rentPcm > search.maxRentPcm) {
    return false;
  }

  if (search.petFriendlyOnly) {
    const text = `${prop.description} ${prop.features.join(' ')}`.toLowerCase();
    if (!text.includes('pet')) {
      return false;
    }
  }

  return true;
}

export function findMatchesForSavedSearches(
  properties: PropertyListing[],
  searches: TenantSavedSearch[]
): Array<{ property: PropertyListing; matchedSearchLabels: string[] }> {
  const activeSearches = searches.filter((s) => s.alertsEnabled);
  if (activeSearches.length === 0) return [];

  const matches: Array<{ property: PropertyListing; matchedSearchLabels: string[] }> = [];
  for (const prop of properties) {
    const matchedLabels = activeSearches
      .filter((s) => propertyMatchesSavedSearch(prop, s))
      .map((s) => s.label);
    if (matchedLabels.length > 0) {
      matches.push({ property: prop, matchedSearchLabels: matchedLabels });
    }
  }
  return matches;
}
