import { players } from '../lib/registry';
import { franchises, active } from '../data/franchises';
import { seasons } from '../data/seasons';

export function GET({ site }: { site: URL }) {
  const paths = ['/', '/players/', '/players/market-values/', '/teams/', '/seasons/', '/auctions/', '/auctions/2027/', ...Array.from({ length: 19 }, (_, i) => `/auctions/${2008 + i}/`), '/records/', '/compare/', '/about/', '/guide/', '/squad-builder/', '/squad-builder/wall/',
    ...players.map((p) => `/players/${p.slug}/`), ...franchises.map((f) => `/teams/${f.slug}/`), ...active.map((f) => `/teams/${f.slug}/2026/`), ...seasons.map((s) => `/seasons/${s.year}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join('')}</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
