/**
 * Builds the final redirect destination URL, enforcing http:/https: protocol
 * safety, preserving existing and incoming query parameters, and appending
 * the ephemeral `?__pl=<session_id>` tracking marker.
 */
export function buildRedirectUrl(
  destinationUrl: string,
  incomingSearchParams: URLSearchParams,
  sessionId: string
): string | null {
  let target: URL;
  try {
    target = new URL(destinationUrl);
  } catch {
    return null;
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return null;
  }

  incomingSearchParams.forEach((value, key) => {
    if (key !== "__pl" && !target.searchParams.has(key)) {
      target.searchParams.set(key, value);
    }
  });

  target.searchParams.set("__pl", sessionId);
  return target.toString();
}

/**
 * Safely decodes URL-encoded edge geo headers (e.g. x-vercel-ip-city).
 */
export function decodeEdgeHeader(value: string | null): string | null {
  if (!value) {
    return null;
  }
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
