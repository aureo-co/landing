import { writeFileSync } from 'node:fs';
import { get } from '@vercel/blob';

const OUT = new URL('../src/content.generated.json', import.meta.url);
const PATHNAME = 'content.json';

for (const f of ['.env.local', '.env']) {
  try { process.loadEnvFile(f); } catch { /* file missing: ignore */ }
}

const save = (data) => writeFileSync(OUT, JSON.stringify(data));

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.log('[content] BLOB_READ_WRITE_TOKEN not set, using defaults from src/data.js');
    return save({});
  }
  const res = await get(PATHNAME, { access: 'private', useCache: false });
  if (!res || !res.stream) {
    console.log('[content] no saved content found, using defaults from src/data.js');
    return save({});
  }
  const data = JSON.parse(await new Response(res.stream).text());
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('content.json is not an object');
  save(data);
  console.log(`[content] loaded ${Object.keys(data).length} saved keys from Blob`);
}

main().catch((e) => {
  console.warn(`[content] could not load saved content (${e.message}), using defaults from src/data.js`);
  save({});
});
