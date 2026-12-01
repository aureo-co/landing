import { get, put } from '@vercel/blob';
import { checkJsonType, checkOrigin, json, readJson, requireAuth } from '../server/guards.js';
import { MAX_BYTES, validateContent } from '../server/validate.js';

const PATHNAME = 'content.json';

export async function GET(request) {
  const denied = requireAuth(request);
  if (denied) return denied;
  try {
    const res = await get(PATHNAME, { access: 'private', useCache: false });
    if (!res || !res.stream) return json({ content: null });
    const content = JSON.parse(await new Response(res.stream).text());
    return json({ content });
  } catch (err) {
    console.error('[content] GET storage error:', err && err.name, err && err.message);
    return json({ error: 'storage_error' }, 502);
  }
}

export async function PUT(request) {
  const bad = checkOrigin(request) || checkJsonType(request);
  if (bad) return bad;
  const denied = requireAuth(request);
  if (denied) return denied;

  const { body, res } = await readJson(request, MAX_BYTES);
  if (res) return res;
  const fields = validateContent(body);
  if (fields.length) return json({ error: 'validation_failed', fields }, 400);

  try {
    await put(PATHNAME, JSON.stringify(body), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json'
    });
  } catch (err) {
    console.error('[content] PUT storage error:', err && err.name, err && err.message);
    return json({ error: 'storage_error' }, 502);
  }

  // The save stands even if the rebuild cannot be triggered.
  const hook = process.env.DEPLOY_HOOK_URL;
  if (!hook) {
    return json({ ok: true, published: false, warning: 'DEPLOY_HOOK_URL is not set: content saved but no rebuild was triggered.' });
  }
  try {
    const r = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('hook status');
    return json({ ok: true, published: true });
  } catch {
    return json({ ok: true, published: false, warning: 'Content saved, but the deploy hook call failed: no rebuild was triggered.' });
  }
}
