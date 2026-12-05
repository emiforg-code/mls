export function formatCurrencyPcm(amount: number): string {
  return `£${amount.toLocaleString('en-GB')} pcm`;
}

export function formatCurrency(amount: number): string {
  return `£${amount.toLocaleString('en-GB')}`;
}

export function formatBedrooms(bedrooms: number): string {
  if (bedrooms === 0) return 'Studio';
  return `${bedrooms} Bed`;
}

export function formatTimestampUK(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateShortUK(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function calculateAnnualisedCommissionEstimate(
  rentPcm: number,
  splitPercent: number
): number {
  // Standard illustrative UK lettings management/introduction fee benchmark: 10% of annual rent
  const annualRent = rentPcm * 12;
  const totalIllustrativeFee = Math.round(annualRent * 0.1);
  return Math.round((totalIllustrativeFee * splitPercent) / 100);
}
