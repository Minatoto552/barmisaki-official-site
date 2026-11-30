// Builds the public data file (app/generated/site-data.json) from the admin console's Firebase data.
// Run before a build whenever casts or news change in the admin console:  node scripts/sync-site-data.mjs
//
// The public site no longer reads Firebase in the browser. Only what this script writes is published, so
// members who have left are removed here, before anything reaches the site. The admin data itself is not changed.
import { mkdir, writeFile, readFile } from 'node:fs/promises';

// The local CMS is authoritative once it has been initialized. Do not restore
// removed members or old profile links by re-importing the legacy Firebase data.
let localContent;
try { localContent = JSON.parse(await readFile(new URL('../../barmisaki-admin-independent/data/content.json', import.meta.url), 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
if (localContent) {
  const { writeOfficial } = await import('../../barmisaki-admin-independent/scripts/cms-server.mjs');
  await writeOfficial(localContent);
  console.log(`Local admin: ${localContent.members.length} members, ${localContent.news.filter(item => item.published).length} published notices.`);
  process.exit(0);
}

const database = 'https://barmisaki-admin-50ff9-default-rtdb.firebaseio.com/admin/content';

// Members who have left: never published (profiles, photos, SNS links, mentions in news).
// Matched by admin id, by name in any spelling, and by X handle.
const departed = {
  ids: ['965d69cf-41c7-4f8a-971c-e18a6a85c459', '4047536b-938b-4174-a672-f105f345daec'],
  names: ['kurage', 'ニーナ', 'nina', 'daphne', 'ダフネ'],
  handles: ['ninaniumu', '_saint_daphne'],
};

// Keep these members' X links unpublished when refreshing the public data.
const unpublishedXIds = new Set(['6bdd81dd-15e1-4a26-a5c5-cc930dca1774']); // akiyuki0721

const fold = (value) => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s・_\-.]/g, '');
const handleOf = (url) => (String(url ?? '').match(/x\.com\/([A-Za-z0-9_]+)/i)?.[1] ?? '').toLowerCase();
const isDeparted = (item) => departed.ids.includes(item.id)
  || departed.names.some((name) => fold(item.name).includes(fold(name)))
  || departed.handles.includes(handleOf(item.xUrl));

function records(raw) {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.entries(raw).map(([id, value]) => (value && typeof value === 'object' ? { id, ...value } : null)) : [];
  return list.filter((item) => item && typeof item === 'object');
}
const text = (value) => (typeof value === 'string' ? value.trim() : '');

async function read(name) {
  const response = await fetch(`${database}/${name}.json`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.json();
}

const [rawCasts, rawNews] = await Promise.all([read('casts'), read('news')]);

const casts = records(rawCasts).flatMap((item) => {
  const name = text(item.name);
  if (!text(item.id) || !name || isDeparted({ ...item, name })) return [];
  // Generation comes from the admin "category" as written there (1期生 / ２期生 / 3期生); nothing is guessed.
  const generation = text(item.category).normalize('NFKC');
  return [{
    id: text(item.id),
    name,
    generation: /^\d期生$/.test(generation) ? generation : '',
    role: text(item.role) === 'STAFF' ? 'STAFF' : 'CAST',
    xUrl: unpublishedXIds.has(text(item.id)) ? '' : text(item.xUrl),
    favorite: text(item.favorite),
    message: text(item.message),
  }];
});

// News: published items only, as text. Lines that are only an X handle are kept just for current members.
const currentHandles = new Set(casts.map((cast) => handleOf(cast.xUrl)).filter(Boolean));
const news = records(rawNews).flatMap((item) => {
  if (item.published !== true && item.published !== 1) return [];
  const title = text(item.title);
  if (!title) return [];
  const content = text(item.content).split('\n').filter((line) => {
    const handle = line.match(/^\s*@\s*([A-Za-z0-9_]+)\s*$/)?.[1];
    if (!handle) return !departed.names.some((name) => fold(line).includes(fold(name)));
    return currentHandles.has(handle.toLowerCase());
  }).join('\n').replace(/\n{3,}/g, '\n\n');
  return [{ id: text(item.id), title, date: text(item.date), content }];
}).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

const out = { syncedAt: new Date().toISOString(), casts, news };
const json = JSON.stringify(out, null, 2);
const leaked = [...departed.ids, ...departed.handles, 'kurage', 'ニーナ', 'daphne', 'ダフネ'].filter((word) => json.toLowerCase().includes(word.toLowerCase()));
if (leaked.length) throw new Error(`departed member data left in output: ${leaked.join(', ')}`);

await mkdir(new URL('../app/generated/', import.meta.url), { recursive: true });
await writeFile(new URL('../app/generated/site-data.json', import.meta.url), json + '\n');
console.log(`casts: ${casts.length}, news: ${news.length}`);
