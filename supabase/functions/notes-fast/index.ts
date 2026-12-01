// LALABELLA NOTES — FAST PATH (Supabase Edge Function)
// Ported from the Notes Apps Script (already reading from Supabase
// tables notes, card_notes) — same action + field names, no data
// migration.
//
// Auth: same session token, checked directly against `users`.

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function sbGet(table: string, query: string) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}?${query}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!res.ok) throw new Error(`db ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
async function sbPost(table: string, rows: unknown[]) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(rows),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`db ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : [];
}
async function sbPatch(table: string, filter: string, fields: Record<string, unknown>) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}?${filter}`, {
    method: 'PATCH',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(fields),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`db ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : [];
}
async function sbDelete(table: string, query: string) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}?${query}`, {
    method: 'DELETE',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, Prefer: 'return=representation' },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`db ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : [];
}

async function sessionUser(token: string) {
  const t = String(token || '').trim();
  if (!t) return null;
  const rows = await sbGet('users', `select=id,username,full_name,role,branch,status,token_created&limit=1&token=eq.${encodeURIComponent(t)}`);
  const u = rows && rows[0];
  if (!u) return null;
  if (String(u.status || 'Active') === 'Inactive') return null;
  const created = u.token_created ? new Date(u.token_created).getTime() : 0;
  return created && Date.now() - created <= SESSION_MAX_AGE_MS ? u : null;
}

// ---- Card print log (Dec 1 2026, Bench: "log ng nagawang card, pwedeng i-reprint at i-edit") ----
// table card_print_log: every Print Card saves the whole card (text, size, font, pictures) so it can be printed again or
// opened for editing. Printing an opened card again updates that same entry (prints + 1) instead of adding a new one.
const MAX_CARD_BYTES = 1_800_000;   // pictures are data URLs: a very big card keeps its text but drops the pictures
function cardRow(r: any, full = false) {
  const o: any = { id: r.id, at: r.created_at, by: r.by_name || '', branch: r.branch || '', preview: r.preview || '', size: r.card_size || '', prints: r.prints || 1, lastPrinted: r.last_printed_at, edited: r.edited_at || null };
  if (full) o.data = r.data;
  return o;
}
async function cardLog(action: string, p: any, u: any) {
  const who = String(u.full_name || u.username || '').slice(0, 60), admin = String(u.role || '').toLowerCase() === 'admin';
  if (action === 'logCardPrint') {
    let data: any; try { data = JSON.parse(p.data || '{}'); } catch { return { success: false, error: 'Bad card data.' }; }
    let dropped = false;
    if (JSON.stringify(data).length > MAX_CARD_BYTES) { data.images = []; dropped = true; }
    const preview = String(p.preview || '').replace(/\s+/g, ' ').trim().slice(0, 200), size = String(p.size || '').slice(0, 40);
    const id = Number(p.id) || 0, now = new Date().toISOString();
    if (id) {
      const old = (await sbGet('card_print_log', `select=id,prints&id=eq.${id}&deleted_at=is.null`))[0];
      if (old) {
        const r = await sbPatch('card_print_log', `id=eq.${id}`, { data, preview, card_size: size, prints: (old.prints || 1) + 1, last_printed_at: now, edited_at: p.edited === '1' ? now : undefined });
        return { success: true, id, prints: r[0] && r[0].prints, dropped };
      }
    }
    const ins = await sbPost('card_print_log', [{ by_name: who, branch: String(p.branch || u.branch || '').slice(0, 40) || null, preview, card_size: size, data }]);
    return { success: true, id: ins[0].id, prints: 1, dropped };
  }
  if (action === 'listCardPrints') {
    const lim = Math.min(300, Math.max(1, Number(p.limit) || 120));
    const rows = await sbGet('card_print_log', `select=id,created_at,by_name,branch,preview,card_size,prints,last_printed_at,edited_at&deleted_at=is.null&order=last_printed_at.desc&limit=${lim}`);
    return { success: true, rows: rows.map((r: any) => cardRow(r)), admin };
  }
  if (action === 'getCardPrint') {
    const r = (await sbGet('card_print_log', `select=*&id=eq.${Number(p.id) || 0}&deleted_at=is.null`))[0];
    return r ? { success: true, row: cardRow(r, true) } : { success: false, error: 'This card is gone. Refresh the log.' };
  }
  if (action === 'deleteCardPrint') {
    const r = (await sbGet('card_print_log', `select=id,by_name,created_at&id=eq.${Number(p.id) || 0}&deleted_at=is.null`))[0];
    if (!r) return { success: false, error: 'Already removed.' };
    if (!admin && !(r.by_name === who && Date.now() - new Date(r.created_at).getTime() < 24 * 3600000)) return { success: false, error: 'Only an Admin can remove it (or the one who printed it, within 24 hours).' };
    await sbPatch('card_print_log', `id=eq.${r.id}`, { deleted_at: new Date().toISOString(), deleted_by: who });   // kept, only hidden
    return { success: true };
  }
  return null;
}

function mapNoteRow(row: any) {
  return { ID: String(row.id), Title: row.title || '', Message: row.message || '', Created: row.created_at, Edited: row.edited_at || '' };
}

async function readParams(req: Request): Promise<Record<string, any>> {
  if (req.method === 'GET') { const u = new URL(req.url); return Object.fromEntries(u.searchParams.entries()); }
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('application/json')) return await req.json();
  const t = await req.text();
  return Object.fromEntries(new URLSearchParams(t));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const p = await readParams(req);
    const action = p.action || '';
    const user = await sessionUser(p.token);
    if (!user) return json({ success: false, error: 'Unauthorized. Please log in again.' });
    if (/^(logCardPrint|listCardPrints|getCardPrint|deleteCardPrint)$/.test(action)) return json(await cardLog(action, p, user));

    if (action === 'getNotes') {
      const rows = await sbGet('notes', 'select=id,title,message,created_at,edited_at&order=id.asc');
      return json(rows.map(mapNoteRow));
    }
    if (action === 'addNote') {
      const inserted = await sbPost('notes', [{ title: p.title || '', message: p.message || '' }]);
      return json({ success: true, id: String(inserted[0].id) });
    }
    if (action === 'updateNote') {
      const result = await sbPatch('notes', `id=eq.${encodeURIComponent(p.id)}`, { title: p.title || '', message: p.message || '', edited_at: new Date().toISOString() });
      if (!result.length) return json({ success: false, error: 'Note not found' });
      return json({ success: true });
    }
    if (action === 'deleteNote') {
      const result = await sbDelete('notes', `id=eq.${encodeURIComponent(p.id)}`);
      if (!result.length) return json({ success: false, error: 'Note not found' });
      return json({ success: true });
    }
    if (action === 'getCardNotes') {
      const rows = await sbGet('card_notes', 'select=id,title,message&order=id.asc');
      return json(rows.map((r: any) => ({ row: r.id, title: r.title || '', message: r.message || '' })));
    }
    if (action === 'addCardNote') {
      const inserted = await sbPost('card_notes', [{ title: p.title || '', message: p.message || '' }]);
      return json({ success: true, row: inserted[0].id });
    }
    if (action === 'updateCardNote') {
      const rowNum = Number(p.row);
      await sbPatch('card_notes', `id=eq.${rowNum}`, { title: p.title || '', message: p.message || '' });
      return json({ success: true });
    }
    if (action === 'deleteCardNote') {
      const rowNum = Number(p.row);
      await sbDelete('card_notes', `id=eq.${rowNum}`);
      return json({ success: true });
    }

    return json({ error: 'Unknown action' });
  } catch (err) {
    console.error(err);
    return json({ error: 'Server error. Please try again.' }, 500);
  }
});
