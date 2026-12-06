export const OFFICIAL_APP_URL = 'https://agenda-perp-tua-calend-rio-740908182421.us-west1.run.app/';
export const OFFICIAL_APP_DOMAIN = 'agenda-perp-tua-calend-rio-740908182421.us-west1.run.app';
export const CLOUD_RUN_APP_URL = 'https://agenda-perp-tua-calend-rio-740908182421.us-west1.run.app/';
export const CLOUD_RUN_APP_DOMAIN = 'agenda-perp-tua-calend-rio-740908182421.us-west1.run.app';

/**
 * Returns the official shareable URL of Agenda HP, avoiding ephemeral preview/file:// origins.
 */
export function getOfficialShareUrl(): string {
  if (typeof window !== 'undefined' && window.location) {
    const { protocol, hostname, origin } = window.location;
    if (
      protocol.startsWith('http') &&
      hostname &&
      !hostname.includes('localhost') &&
      !hostname.includes('127.0.0.1') &&
      !hostname.includes('ais-dev-') &&
      !hostname.includes('ais-pre-')
    ) {
      return origin.endsWith('/') ? origin : `${origin}/`;
    }
  }
  return OFFICIAL_APP_URL;
}
