// Builds the branded short links (v64otd.com/s/code, /x/code, /fb/code ...) from the
// "Short Link Code" field in Keystatic, and writes them into dist/_redirects after
// `astro build`. Nothing to edit by hand when you publish.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST_REDIRECTS = join(ROOT, 'dist', '_redirects');
const MARKER = '# @short-links (generated at build time from the Short Link Code field)';

// Content folder -> address on the site
const CHANNELS = {
  dispatch: 'dispatch',
  gear: 'gear',
  table: 'table',
  chow: 'chow',
  transit: 'transit',
  coord: 'coord',
  lifestyle: 'ledger',
};

// Short-link prefix -> utm_source (null = no tracking tags, Google Analytics uses the referrer)
const PLATFORMS = {
  s: null,
  x: 'x',
  fb: 'facebook',
  bsky: 'bluesky',
  th: 'threads',
};

const CODE_OK = /^[a-z0-9][a-z0-9-]{0,39}$/;

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : '';
}

function field(fm, name) {
  const m = fm.match(new RegExp(`^${name}:\\s*(.*)$`, 'm'));
  if (!m) return '';
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}

const seen = new Map();
const lines = [];
const warnings = [];

for (const [folder, channel] of Object.entries(CHANNELS)) {
  const dir = join(ROOT, 'src', 'content', folder);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdoc')).sort()) {
    const fm = frontmatter(readFileSync(join(dir, file), 'utf8'));
    const code = field(fm, 'shortCode');
    if (!code) continue;
    if (field(fm, 'draft') === 'true') continue;
    const slug = file.replace(/\.mdoc$/, '');
    if (!CODE_OK.test(code)) {
      warnings.push(`Skipped "${code}" on ${folder}/${slug}: use lowercase letters, numbers and dashes only.`);
      continue;
    }
    if (seen.has(code)) {
      warnings.push(`Skipped "${code}" on ${folder}/${slug}: already used by ${seen.get(code)}.`);
      continue;
    }
    seen.set(code, `${folder}/${slug}`);
    const target = `/${channel}/${slug}/`;
    for (const [prefix, source] of Object.entries(PLATFORMS)) {
      const dest = source
        ? `${target}?utm_source=${source}&utm_medium=social&utm_campaign=${slug}`
        : target;
      lines.push(`/${prefix}/${code}  ${dest}  302`);
      lines.push(`/${prefix}/${code}/  ${dest}  302`); // same link with a trailing slash
    }
  }
}

if (!existsSync(DIST_REDIRECTS)) {
  console.error('short-links: dist/_redirects not found. Did astro build run?');
  process.exit(1);
}

const block = [MARKER, ...lines].join('\n');
const current = readFileSync(DIST_REDIRECTS, 'utf8');
const updated = current.includes(MARKER)
  ? current.replace(MARKER, block)
  : `${block}\n\n${current}`;
writeFileSync(DIST_REDIRECTS, updated);

for (const w of warnings) console.warn(`short-links: ${w}`);
console.log(`short-links: ${seen.size} short code(s), ${lines.length} redirect(s) written.`);
