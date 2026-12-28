const FALLBACK_PATH = '/';

export function getSafeCallbackUrl(callbackUrl?: string | null, fallback = FALLBACK_PATH): string {
  if (!callbackUrl) return fallback;

  const value = callbackUrl.trim();
  if (!value) return fallback;

  // Allow relative in-app paths only. Reject protocol-relative and backslash tricks.
  if (value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')) {
    return value;
  }

  try {
    const url = new URL(value);
    const allowedOrigins = [process.env.NEXT_PUBLIC_SERVER_URL, process.env.NEXTAUTH_URL]
      .filter(Boolean)
      .map((origin) => new URL(origin as string).origin);

    if (allowedOrigins.includes(url.origin)) {
      return `${url.pathname}${url.search}${url.hash}` || fallback;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
