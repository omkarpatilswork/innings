import type { APIRoute } from 'astro';
import { loadSquad, previewPage } from '../../lib/sharePreview';
export const prerender = false;
// A shared squad from the builder: /s/?t=mi&p=25.26.23&n=Name → preview tags, then on to the builder with that squad.
export const GET: APIRoute = async ({ request }) => {
  const u = new URL(request.url);
  const t = u.searchParams.get('t') ?? '', p = u.searchParams.get('p') ?? '', n = u.searchParams.get('n') ?? '';
  const q = await loadSquad(u.origin, t, p, n).catch(() => null);
  if (!q) return Response.redirect(`${u.origin}/squad-builder/`, 302);
  const ids = q.buys.map((x) => x.id).join('.');
  const target = `/squad-builder/${q.team.id}/?s=${ids}&n=${encodeURIComponent(q.name)}`;
  return previewPage(u.origin, q, target, `t=${q.team.id}&p=${ids}&n=${encodeURIComponent(q.name)}`);
};
