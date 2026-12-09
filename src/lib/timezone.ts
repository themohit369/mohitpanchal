// Shared timezone / location helpers. Used by the live clock, the footer and
// portrait time displays, the Resume page, and the Vault location card.
// No dependencies, no network calls — pure Intl formatting.

export const TIMEZONE_PRESETS = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
] as const;

/** "UTC+5:30" / "UTC-5" style label derived from an IANA timezone. Falls back
 *  to `fallback` when the timezone is invalid or Intl cannot resolve it. */
export function formatUtcLabel(timezone: string, fallback: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
      hour: '2-digit',
    }).formatToParts(new Date());
    const name = parts.find((p) => p.type === 'timeZoneName')?.value;
    if (!name) return fallback;
    return name.replace(/^GMT/, 'UTC');
  } catch {
    return fallback;
  }
}

export function isValidTimezone(timezone: string): boolean {
  if (!timezone.trim()) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/** Country part of a "City, Country" string ("Udaipur, India" -> "India"). */
export function countryFromCity(city: string): string {
  const parts = city
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  return parts[parts.length - 1];
}

/** Decimal degrees -> the site's "24.5854° N" / "73.7125° E" display format. */
export function formatLat(lat: number): string {
  return `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
}

export function formatLon(lon: number): string {
  return `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;
}
