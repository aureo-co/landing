import { get, list } from '@vercel/blob';
import { json, misconfigured, requireAuth } from '../server/guards.js';
import { P } from '../src/survey/questions.js';

// Admin-only read of the survey responses. GET /api/survey-export gives the counts,
// GET /api/survey-export?format=csv downloads every response. Both need the admin session.
const PREFIX = 'survey/';
// One file per response is read, so the volume is bounded on purpose. Beyond this the request fails
// instead of returning a partial export, and the storage choice should be revisited (see AGENTS.md).
const MAX_RECORDS = 1000;
const CONCURRENCY = 20;

const PROFILES = Object.values(P);
const QUESTION_IDS = PROFILES.flatMap((p) => p.q.map((q) => q.id));
const COLUMNS = ['id', 'receivedAt', 'perfil', 'nombre', 'correo', 'celular', 'autoriza', ...QUESTION_IDS];

class TooMany extends Error {}

async function listPathnames() {
  const names = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of page.blobs) names.push(b.pathname);
    if (names.length > MAX_RECORDS) throw new TooMany();
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return names;
}

async function readAll() {
  const names = await listPathnames();
  const records = [];
  for (let i = 0; i < names.length; i += CONCURRENCY) {
    const batch = await Promise.all(names.slice(i, i + CONCURRENCY).map(async (name) => {
      const res = await get(name, { access: 'private', useCache: false });
      if (!res || !res.stream) return null;
      return JSON.parse(await new Response(res.stream).text());
    }));
    for (const r of batch) if (r && typeof r === 'object') records.push(r);
  }
  return records.sort((a, b) => String(a.receivedAt).localeCompare(String(b.receivedAt)));
}

// Spreadsheet formula injection: a cell that starts with = + - @ (also after spaces, tab or CR)
// is prefixed with an apostrophe so Excel and Sheets read it as text. Note that this also applies
// to phone numbers written as "+57 ...".
const FORMULA = /^[\s]*[=+\-@]|^[\t\r]/;
const cell = (value) => {
  let s = value === undefined || value === null ? '' : String(value);
  if (FORMULA.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
};

const toCsv = (records) => {
  const rows = records.map((r) => COLUMNS.map((c) => (c.match(/^[A-C]\d+$/) ? (r.respuestas || {})[c] : r[c])));
  // BOM so Excel opens the accents as UTF-8; CRLF line endings; every field quoted.
  return '\uFEFF' + [COLUMNS, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
};

const counts = (records) => ({
  total: records.length,
  perfiles: Object.fromEntries(PROFILES.map((p) => [p.k, records.filter((r) => r.perfil === p.k).length]))
});

export async function GET(request) {
  const denied = requireAuth(request);
  if (denied) return denied;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return misconfigured();

  let records;
  try {
    records = await readAll();
  } catch (err) {
    if (err instanceof TooMany) return json({ error: 'too_many_records' }, 422);
    console.error('[survey-export] GET storage error:', err && err.name, err && err.message);
    return json({ error: 'storage_error' }, 502);
  }

  if (new URL(request.url).searchParams.get('format') !== 'csv') return json(counts(records));

  const day = new Date().toISOString().slice(0, 10);
  return new Response(toCsv(records), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="respuestas-encuesta-${day}.csv"`,
      'Cache-Control': 'no-store'
    }
  });
}
