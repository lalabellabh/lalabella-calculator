// LALABELLA — PHOTO EXPORT (Supabase Edge Function, verify_jwt OFF). Dec 8 2026.
// Read-only helper for reports (e.g. the Odoo product pack with pictures): returns small JPEG thumbnails, as base64,
// of pictures that are already PUBLIC in our photo buckets. Admin login only. Nothing is written anywhere.
// POST { token, paths: ["flower-photos/Rose-123.jpeg", "chocolate-photos/19.jpg", ...], width?: 260 }  (max 40 paths)
// -> { success, photos: { "<path>": "<base64>" | null } }
// Dec 29 2026: also driveIds: ["1AbC…"] (Item Inventory pictures kept on Google Drive) -> the small public Drive thumbnail.

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const BUCKETS = ['flower-photos', 'chocolate-photos', 'item-photos'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...CORS, 'Content-Type': 'application/json' } });
const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` };

async function isAdmin(token: string) {
  const t = String(token || '').trim(); if (!t) return false;
  const r = await fetch(`${SB_URL}/rest/v1/users?select=role,status&limit=1&token=eq.${encodeURIComponent(t)}`, { headers: H });
  const u = (await r.json())[0];
  return !!u && String(u.status || 'Active') !== 'Inactive' && String(u.role || '').toLowerCase() === 'admin';
}
function b64(buf: ArrayBuffer) {
  const a = new Uint8Array(buf); let s = '';
  for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000));
  return btoa(s);
}
async function one(path: string, width: number) {
  const p = String(path || '').replace(/^\/+/, '');
  if (!BUCKETS.includes(p.split('/')[0]) || p.includes('..')) return null;
  const enc = p.split('/').map(encodeURIComponent).join('/');
  // small thumbnail first (image transform); the original picture if the transform is not available
  for (const u of [`${SB_URL}/storage/v1/render/image/public/${enc}?width=${width}&quality=70&resize=contain`, `${SB_URL}/storage/v1/object/public/${enc}`]) {
    try { const r = await fetch(u); if (r.ok) { const buf = await r.arrayBuffer(); if (buf.byteLength) return b64(buf); } } catch { /* next */ }
  }
  return null;
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const p = await req.json();
    if (!(await isAdmin(p.token))) return json({ success: false, error: 'Admin login needed.' });
    const paths: string[] = (Array.isArray(p.paths) ? p.paths : []).slice(0, 40);
    const drive: string[] = (Array.isArray(p.driveIds) ? p.driveIds : []).filter((x: unknown) => /^[A-Za-z0-9_-]{10,}$/.test(String(x))).slice(0, 40);
    const w = Math.max(80, Math.min(600, Number(p.width) || 260));
    const out: Record<string, string | null> = {};
    await Promise.all(paths.map(async (x) => { out[x] = await one(x, w); }));
    await Promise.all(drive.map(async (id) => {
      try { const r = await fetch(`https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`, { redirect: 'follow' });
        const ct = r.headers.get('content-type') || ''; out['drive:' + id] = r.ok && ct.startsWith('image/') ? b64(await r.arrayBuffer()) : null; } catch { out['drive:' + id] = null; }
    }));
    return json({ success: true, photos: out });
  } catch (e) {
    return json({ success: false, error: 'Server error: ' + String((e as Error).message || e).slice(0, 200) });
  }
});
