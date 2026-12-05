// Link previews for shared squads: the image (1200 × 630) and the small HTML page that link-preview bots read.
// Runs on demand on Vercel. Data comes from the site's own static JSON, fetched from the same origin.
import { ImageResponse } from '@vercel/og';

type Kit = [string, string, string, string];
export interface Team { id: string; short: string; name: string; logo: string; kit: Kit; purse: number; kept: number; os: number; slots: number; osSlots: number }
export interface LP { id: number; n: string; o: 0 | 1; v: number; i: string }
export interface Squad { team: Team; name: string; buys: LP[]; spent: number; left: number; by?: string }

const cache = new Map<string, Promise<any>>();
const getJson = <T>(origin: string, path: string): Promise<T> => {
  const k = origin + path;
  if (!cache.has(k)) cache.set(k, fetch(k).then((r) => { if (!r.ok) throw new Error(path); return r.json(); }).catch((e) => { cache.delete(k); throw e; }));
  return cache.get(k)!;
};

export const L = (cr: number) => Math.round(cr * 100);
export const fmt = (lakh: number) => (Math.abs(lakh) >= 100 ? `₹${+(lakh / 100).toFixed(2)} Cr` : `₹${lakh} L`);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Read and check a squad from link parameters. Returns null when anything is off. */
export async function loadSquad(origin: string, t: string | null, p: string | null, n: string | null, by?: string | null): Promise<Squad | null> {
  if (!t || !p) return null;
  const [teams, list] = await Promise.all([getJson<Team[]>(origin, '/squad-builder/teams.json'), getJson<LP[]>(origin, '/squad-builder/data.json')]);
  const team = teams.find((x) => x.id === t); if (!team) return null;
  const byId = new Map(list.map((x) => [x.id, x]));
  // Same limits as the builder: keep buys in order while they fit the slots, overseas slots and purse
  const ids: number[] = []; let cost = 0, os = 0;
  for (const x of new Set(p.split(/[.,]/).map(Number))) {
    const r = byId.get(x); if (!r || ids.length >= team.slots) continue;
    if ((r.o && os >= team.osSlots) || cost + L(r.v) > L(team.purse)) continue;
    ids.push(x); cost += L(r.v); if (r.o) os++;
  }
  if (!ids.length) return null;
  const buys = ids.map((x) => byId.get(x)!).sort((a, b) => b.v - a.v);
  const spent = buys.reduce((s, x) => s + L(x.v), 0);
  const name = (n || `My ${team.short} for 2027`).trim().slice(0, 40) || `My ${team.short} for 2027`;
  return { team, name, buys, spent, left: L(team.purse) - spent, by: by?.slice(0, 30) || undefined };
}

// ---- image
type El = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, ...children: any[]): El => ({ type, props: { style, children: children.length === 1 ? children[0] : children } });
const SHIRT = 'M13 3 L8 5 L2 11 L6 17 L9 15 L9 37 L31 37 L31 15 L34 17 L38 11 L32 5 L27 3 C25.5 6 14.5 6 13 3 Z';
const SLEEVE = 'M2 11 L6 17 L9 15 L8.4 13 Z M38 11 L34 17 L31 15 L31.6 13 Z';
const COLLAR = 'M13 3 C14.5 6 25.5 6 27 3 L25 2.6 C23.5 4.6 16.5 4.6 15 2.6 Z';
const shirtUri = (k: Kit) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80"><path d="${SHIRT}" fill="${k[0]}" stroke="${k[3]}" stroke-width="1" stroke-linejoin="round"/><path d="${SLEEVE}" fill="${k[1]}"/><path d="${COLLAR}" fill="${k[1]}"/></svg>`).toString('base64');
const INK = '#141310', PAPER = '#F5F2EA', GOLD = '#E9C46A', MUTE = '#A9A396';

export async function squadImage(origin: string, q: Squad) {
  const [nr, nrx, sg5, sg7, sg8, sgx] = await Promise.all(['newsreader-latin-400-normal.woff', 'newsreader-latin-ext-400-normal.woff', 'schibsted-grotesk-latin-500-normal.woff',
    'schibsted-grotesk-latin-700-normal.woff', 'schibsted-grotesk-latin-800-normal.woff', 'schibsted-grotesk-latin-ext-700-normal.woff'].map((f) => fetch(`${origin}/og-fonts/${f}`).then((r) => r.arrayBuffer())));
  const t = q.team, shirt = shirtUri(t.kit);
  const shown = q.buys.slice(0, 10);
  const js = 76;
  const tile = (p: LP) => h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 112 },
    h('div', { display: 'flex', position: 'relative', width: js, height: js },
      { type: 'img', props: { src: shirt, width: js, height: js, style: { position: 'absolute', left: 0, top: 0 } } },
      h('div', { display: 'flex', position: 'absolute', left: 0, top: 30, width: js, justifyContent: 'center', fontFamily: 'SG, SGX', fontWeight: 800, fontSize: 19, color: t.kit[2] }, p.i)),
    h('div', { display: 'flex', fontFamily: 'SG, SGX', fontWeight: 500, fontSize: 15, color: '#E8E2D4', marginTop: 4 }, p.n.split(' ').slice(-1)[0].slice(0, 13)),
    h('div', { display: 'flex', fontFamily: 'NR, NRX', fontSize: 22, color: GOLD, marginTop: 2 }, fmt(L(p.v))));
  const stat = (k: string, v: string, c = PAPER) => h('div', { display: 'flex', flexDirection: 'column', marginRight: 40 },
    h('div', { display: 'flex', fontFamily: 'SG, SGX', fontWeight: 700, fontSize: 14, letterSpacing: 3, color: MUTE }, k),
    h('div', { display: 'flex', fontFamily: 'NR, NRX', fontSize: 38, color: c, marginTop: 4 }, v));
  const size = q.name.length > 26 ? 50 : q.name.length > 16 ? 60 : 72;
  const root = h('div', { display: 'flex', width: 1200, height: 630, backgroundColor: INK, backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(168,38,28,0.55), rgba(168,38,28,0) 55%)', color: PAPER, padding: '48px 56px', fontFamily: 'SG, SGX' },
    h('div', { display: 'flex', flexDirection: 'column', width: 520, height: '100%' },
      h('div', { display: 'flex', alignItems: 'center' }, h('div', { display: 'flex', fontFamily: 'NR, NRX', fontSize: 38 }, 'Innings'), h('div', { display: 'flex', width: 9, height: 9, borderRadius: 9, backgroundColor: GOLD, marginLeft: 6, marginTop: 10 }, '')),
      h('div', { display: 'flex', fontWeight: 700, fontSize: 17, letterSpacing: 3, color: GOLD, marginTop: 34 }, `MY ${t.name.toUpperCase()}`),
      h('div', { display: 'flex', fontWeight: 700, fontSize: 17, letterSpacing: 3, color: MUTE, marginTop: 6 }, q.by ? `IPL 2027 · BY ${q.by.toUpperCase()}` : 'IPL 2027 AUCTION'),
      h('div', { display: 'flex', fontFamily: 'NR, NRX', fontSize: size, lineHeight: 1.02, letterSpacing: -1.5, marginTop: 18 }, q.name),
      h('div', { display: 'flex', marginTop: 'auto' }, stat('SPENT', fmt(q.spent)), stat('LEFT', fmt(q.left), GOLD), stat('BUYS', String(q.buys.length))),
      h('div', { display: 'flex', fontFamily: 'NR, NRX', fontSize: 24, marginTop: 26 }, 'Build yours at ', h('span', { color: GOLD }, 'innings.site'))),
    h('div', { display: 'flex', flexDirection: 'column', flex: 1, alignItems: 'flex-end' },
      h('div', { display: 'flex', width: 92, height: 92, borderRadius: 22, backgroundColor: PAPER, alignItems: 'center', justifyContent: 'center' },
        { type: 'img', props: { src: `${origin}${t.logo}`, width: 72, height: 72, style: { objectFit: 'contain' } } }),
      h('div', { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', width: 580, marginTop: 30, rowGap: 14 }, ...shown.map(tile)),
      q.buys.length > shown.length ? h('div', { display: 'flex', fontSize: 16, color: MUTE, marginTop: 8 }, `+ ${q.buys.length - shown.length} more`) : h('div', { display: 'flex' }, '')));
  return new ImageResponse(root as any, {
    width: 1200, height: 630,
    fonts: [{ name: 'NR', data: nr, weight: 400, style: 'normal' }, { name: 'NRX', data: nrx, weight: 400, style: 'normal' },
      { name: 'SG', data: sg5, weight: 500, style: 'normal' }, { name: 'SG', data: sg7, weight: 700, style: 'normal' }, { name: 'SG', data: sg8, weight: 800, style: 'normal' }, { name: 'SGX', data: sgx, weight: 700, style: 'normal' }],
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
  });
}

// ---- the page bots read; people are sent straight on to the squad
export function previewPage(origin: string, q: Squad | null, target: string, imageQuery: string) {
  const title = q ? `${q.name} · ${q.team.short} for IPL 2027 · Innings` : 'Squad Builder · Innings';
  const desc = q
    ? `${q.by ? `${q.by}'s` : 'My'} ${q.team.short} for IPL 2027: ${q.buys.slice(0, 3).map((x) => x.n.split(' ').slice(-1)[0]).join(', ')}${q.buys.length > 3 ? ` and ${q.buys.length - 3} more` : ''} for ${fmt(q.spent)}. Build yours on Innings.`
    : 'Build your team\'s IPL 2027 squad with its real purse on the real auction list.';
  const img = q ? `${origin}/og/squad.png?${imageQuery}` : `${origin}/og/squad.png`;
  const url = origin + target;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Innings"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(target)}"><meta name="robots" content="noindex">
</head><body><p><a href="${esc(target)}">Open the squad on Innings</a></p><script>location.replace(${JSON.stringify(target)})</script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=86400' } });
}
