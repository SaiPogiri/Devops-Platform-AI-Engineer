import type { PortalRoute } from './types';

export interface ParsedHash {
  route: PortalRoute;
  param?: string;
}

const VALID_ROUTES: PortalRoute[] = [
  'home',
  'start',
  'roadmap',
  'courses',
  'technologies',
  'labs',
  'projects',
  'interview',
  'system-design',
  'troubleshooting',
  'policy',
  'scenarios',
  'resources',
  'progress',
  'settings',
  'resume',
  'dashboard',
  'learn',
  'practice',
  'revision',
];

const ROUTE_ALIAS: Partial<Record<PortalRoute, PortalRoute>> = {
  dashboard: 'home',
  learn: 'courses',
  practice: 'interview',
  revision: 'progress',
};

export function parseHash(hash: string): ParsedHash {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { route: 'home' };
  const [first, ...rest] = cleaned.split('/');
  const rawRoute = VALID_ROUTES.includes(first as PortalRoute)
    ? (first as PortalRoute)
    : 'home';
  const route = ROUTE_ALIAS[rawRoute] ?? rawRoute;
  const param = rest.length > 0 ? decodeURIComponent(rest.join('/')) : undefined;
  return { route, param };
}

export function navigateTo(route: PortalRoute, param?: string): void {
  const normalized = ROUTE_ALIAS[route] ?? route;
  const target = param ? `#/${normalized}/${encodeURIComponent(param)}` : `#/${normalized}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}
