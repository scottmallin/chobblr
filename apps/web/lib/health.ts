export const services = [
  { key: 'database', name: 'Messages and accounts' },
  { key: 'queue', name: 'Background work' },
  { key: 'live_updates', name: 'Live updates' },
  { key: 'calls', name: 'Calls and sharing' },
] as const;

export type ServiceKey = (typeof services)[number]['key'];
export type Health = Record<ServiceKey, boolean>;

/** Returns null when the backend cannot be reached or gives an answer we do not understand. */
export async function fetchHealth(apiUrl: string, fetcher: typeof fetch = fetch): Promise<Health | null> {
  try {
    const response = await fetcher(`${apiUrl}/api/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const { services: reported } = await response.json();
    if (!services.every(({ key }) => typeof reported?.[key] === 'boolean')) return null;
    return reported;
  } catch {
    return null;
  }
}

export function summarise(health: Health | null | undefined): string {
  if (health === undefined) return 'Checking…';
  if (health === null) return "Can't reach Chobblr";
  const down = services.filter(({ key }) => !health[key]).length;
  if (down === 0) return 'Everything is running';
  return down === 1 ? '1 service is down' : `${down} services are down`;
}
