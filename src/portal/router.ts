import type { PortalRoute } from './types';

export interface ParsedHash {
  route: PortalRoute;
  param?: string;
}

const VALID_ROUTES: PortalRoute[] = [
  'dashboard',
  'learn',
  'practice',
  'troubleshooting',
  'labs',
  'system-design',
  'resume',
  'projects',
  'revision',
  'progress',
  'settings',
];

export function parseHash(hash: string): ParsedHash {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { route: 'dashboard' };
  const [first, ...rest] = cleaned.split('/');
  const route = VALID_ROUTES.includes(first as PortalRoute)
    ? (first as PortalRoute)
    : 'dashboard';
  const param = rest.length > 0 ? decodeURIComponent(rest.join('/')) : undefined;
  return { route, param };
}

export function navigateTo(route: PortalRoute, param?: string): void {
  const target = param ? `#/${route}/${encodeURIComponent(param)}` : `#/${route}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}
