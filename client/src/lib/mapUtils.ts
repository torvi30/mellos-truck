/**
 * Utility functions for Google Maps URLs, embeds, and location sharing.
 */

/**
 * Extracts clean URL if the input is an iframe tag (e.g. <iframe src="https://..."></iframe>).
 */
export function cleanLocationInput(raw: string): string {
  const trimmed = (raw || '').trim();
  const iframeMatch = trimmed.match(/src=["']([^"']+)["']/i);
  if (iframeMatch) {
    return iframeMatch[1];
  }
  return trimmed;
}

/**
 * Computes an iframe-friendly embed URL from any location input:
 * - Direct iframe embed URLs (output=embed or /maps/embed)
 * - URLs with coordinates (@lat,lng or q=lat,lng)
 * - URLs with place names (/place/Name/)
 * - Fallback query using company address, municipality, department
 */
export function getMapEmbedUrl(
  locationUrl?: string,
  addressText?: string,
  companyName?: string,
  municipality?: string,
  department?: string
): string | null {
  const raw = cleanLocationInput(locationUrl || '');

  // 1. If it's already an embed URL
  if (raw.includes('/maps/embed') || raw.includes('output=embed')) {
    return raw;
  }

  // 2. If it contains coordinates @lat,lng or q=lat,lng or ll=lat,lng
  const coordsMatch =
    raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
    raw.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||
    raw.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordsMatch) {
    const [, lat, lng] = coordsMatch;
    return `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  }

  // 3. If it contains place name in path like /place/Bar+Central/
  const placeMatch = raw.match(/\/place\/([^/@?]+)/);
  if (placeMatch) {
    const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    const q = [placeName, municipality, department, 'Colombia'].filter(Boolean).join(', ');
    return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  }

  // 4. Fallback from company name, address text, municipality, department
  const queryParts = [companyName, addressText, municipality, department, 'Colombia'].filter(Boolean);
  if (queryParts.length > 1) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(queryParts.join(', '))}&output=embed`;
  }

  return null;
}
