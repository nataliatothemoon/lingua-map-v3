const raw = process.env.NEXT_PUBLIC_BASE_PATH;

/**
 * Mount path of the app. Defaults to "/lingua-map" so the app can be served
 * under the ETERNA domain through a rewrite. Set NEXT_PUBLIC_BASE_PATH=none
 * to serve from the domain root.
 */
export const BASE_PATH = raw === "none" ? "" : (raw ?? "/lingua-map").replace(/\/$/, "");

/** Prefix an absolute path (API route, public asset) with the base path. Next does not do this for fetch(). */
export function apiUrl(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export const ETERNA_URL = process.env.NEXT_PUBLIC_ETERNA_URL ?? "https://eternalabs.tech";
