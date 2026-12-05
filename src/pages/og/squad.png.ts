import type { APIRoute } from 'astro';
import { loadSquad, squadImage } from '../../lib/sharePreview';
export const prerender = false;
// The 1200 × 630 preview image for a shared squad: /og/squad.png?t=mi&p=25.26.23&n=Name&by=Fan
export const GET: APIRoute = async ({ request }) => {
  const u = new URL(request.url);
  const q = await loadSquad(u.origin, u.searchParams.get('t'), u.searchParams.get('p'), u.searchParams.get('n'), u.searchParams.get('by')).catch(() => null);
  if (!q) return Response.redirect(`${u.origin}/og/squad-builder.png`, 302);
  return squadImage(u.origin, q);
};
