// Branded short links: v64otd.com/s/code, /x/code, /fb/code, /bsky/code, /th/code.
// The code comes from each article's "Short Link Code" field in Keystatic.
// Looked up when someone clicks, so there is no limit on how many links exist.
import { getCollection } from 'astro:content';

// Content folder -> address on the site
const CHANNELS: Record<string, string> = {
  dispatch: 'dispatch',
  gear: 'gear',
  table: 'table',
  chow: 'chow',
  transit: 'transit',
  coord: 'coord',
  lifestyle: 'ledger',
};

// Short-link prefix -> utm_source (null = no tracking tags; Google Analytics uses the referrer)
const SOURCES: Record<string, string | null> = {
  s: null,
  x: 'x',
  fb: 'facebook',
  bsky: 'bluesky',
  th: 'threads',
};

let cache: Map<string, string> | null = null;

async function codeMap(): Promise<Map<string, string>> {
  if (cache) return cache;
  const map = new Map<string, string>();
  for (const [folder, channel] of Object.entries(CHANNELS)) {
    let entries: any[] = [];
    try {
      entries = await getCollection(folder as any, ({ data }: any) => !data.draft);
    } catch {
      continue; // empty collection
    }
    // Oldest first, so a reused code keeps pointing at the article that had it first
    entries.sort((a, b) => String(a.data.date).localeCompare(String(b.data.date)));
    for (const entry of entries) {
      const code = String(entry.data.shortCode || '').trim().toLowerCase();
      if (!code || map.has(code)) continue;
      map.set(code, `${channel}/${entry.id.replace(/\.mdoc$/, '')}`);
    }
  }
  cache = map;
  return map;
}

export async function shortLink(prefix: string, rawCode: string | undefined): Promise<Response> {
  const code = String(rawCode || '').replace(/\/+$/, '').toLowerCase();
  const target = (await codeMap()).get(code);
  if (!target) {
    return new Response(null, { status: 302, headers: { Location: '/404' } });
  }
  const slug = target.split('/')[1];
  const source = SOURCES[prefix];
  const location = source
    ? `/${target}/?utm_source=${source}&utm_medium=social&utm_campaign=${slug}`
    : `/${target}/`;
  return new Response(null, {
    status: 302,
    headers: { Location: location, 'Cache-Control': 'public, max-age=300' },
  });
}
