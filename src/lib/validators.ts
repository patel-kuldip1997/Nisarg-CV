/**
 * Lightweight shared client-side validators for Admin forms so alerts clearly explain
 * what is missing or invalid before hitting API endpoints.
 */
export function isValidUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed) || trimmed.startsWith("/");
}

export function isValidEmail(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
