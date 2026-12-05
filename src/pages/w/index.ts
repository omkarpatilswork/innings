import type { APIRoute } from 'astro';
import { loadSquad, previewPage } from '../../lib/sharePreview';
export const prerender = false;
// A squad on the Wall: /w/?id=<uuid> → preview tags with the poster's name, then on to the post.
export const GET: APIRoute = async ({ request }) => {
  const u = new URL(request.url);
  const id = u.searchParams.get('id') ?? '';
  const target = `/squad-builder/wall/post/?id=${encodeURIComponent(id)}`;
  const URL_ = import.meta.env.PUBLIC_SUPABASE_URL, KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!/^[0-9a-f-]{36}$/.test(id) || !URL_ || !KEY) return Response.redirect(`${u.origin}/squad-builder/wall/`, 302);
  let row: any = null;
  try {
    const r = await fetch(`${URL_}/rest/v1/squads?select=team,name,picks,profiles!squads_user_id_fkey(display_name)&id=eq.${id}&hidden=eq.false`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    row = r.ok ? (await r.json())[0] : null;
  } catch { /* fall through */ }
  if (!row) return Response.redirect(u.origin + target, 302);
  const by = row.profiles?.display_name ?? 'A fan';
  const q = await loadSquad(u.origin, row.team, row.picks.join('.'), row.name, by).catch(() => null);
  const ids = row.picks.join('.');
  return previewPage(u.origin, q, target, `t=${row.team}&p=${ids}&n=${encodeURIComponent(row.name)}&by=${encodeURIComponent(by)}`);
};
