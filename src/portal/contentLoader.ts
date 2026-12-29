import type { ContentManifest, SearchEntry } from './types';

const BASE = import.meta.env.BASE_URL || '/';

function withBase(relativePath: string): string {
  const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanRel}`;
}

let cachedManifest: ContentManifest | null = null;
let cachedSearchIndex: SearchEntry[] | null = null;
const cachedDocs = new Map<string, string>();

export async function loadManifest(): Promise<ContentManifest> {
  if (cachedManifest) return cachedManifest;
  const res = await fetch(withBase('content/manifest.json'));
  if (!res.ok) {
    throw new Error(`Failed to load content manifest (${res.status})`);
  }
  cachedManifest = (await res.json()) as ContentManifest;
  return cachedManifest;
}

export async function loadSearchIndex(): Promise<SearchEntry[]> {
  if (cachedSearchIndex) return cachedSearchIndex;
  const res = await fetch(withBase('content/search-index.json'));
  if (!res.ok) {
    throw new Error(`Failed to load search index (${res.status})`);
  }
  cachedSearchIndex = (await res.json()) as SearchEntry[];
  return cachedSearchIndex;
}

export async function loadMarkdownDoc(fileRelativePath: string): Promise<string> {
  const cached = cachedDocs.get(fileRelativePath);
  if (cached) return cached;
  const res = await fetch(withBase(fileRelativePath));
  if (!res.ok) {
    throw new Error(`Failed to load study note (${res.status})`);
  }
  const text = await res.text();
  cachedDocs.set(fileRelativePath, text);
  return text;
}

export function getAssetUrl(relativePath: string): string {
  return withBase(relativePath);
}
