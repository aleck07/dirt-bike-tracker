export const TIME_ZONE_COOKIE = 'tz';

// The date as YYYY-MM-DD in the rider's time zone, or the server's if the zone is missing or unknown
export function localDate(date: Date, timeZone?: string) {
  try {
    return date.toLocaleDateString('en-CA', { timeZone });
  } catch {
    return date.toLocaleDateString('en-CA');
  }
}

// The cookie comes from the browser itself. Vercel's IP-based guess covers the first visit.
export async function requestTimeZone() {
  const { cookies, headers } = await import('next/headers');
  const saved = (await cookies()).get(TIME_ZONE_COOKIE)?.value;
  return saved ?? (await headers()).get('x-vercel-ip-timezone') ?? undefined;
}
