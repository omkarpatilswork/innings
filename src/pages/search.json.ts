import { players } from '../lib/registry';
import { franchises } from '../data/franchises';
import { seasons } from '../data/seasons';
import { byId } from '../data/franchises';

export function GET() {
  const items = [
    ...franchises.map((f) => ({
      k: 'Team', n: f.name, u: `/teams/${f.slug}/`, c: f.color,
      m: f.lastSeason ? `Defunct · ${f.firstSeason}–${f.lastSeason}` : `${f.city} · ${f.titles.length} title${f.titles.length === 1 ? '' : 's'}`,
      a: [f.short, ...f.names.flatMap((n) => [n.name, n.short]), f.city], w: f.lastSeason ? 2 : 10,
    })),
    ...players.map((p) => {
      const t = p.current ?? p.team2026;
      const runs = p.careerBat?.runs, wk = p.careerBowl?.wkts;
      return {
        k: 'Player', n: p.name, u: `/players/${p.slug}/`, c: t ? byId[t].color : undefined, a: [...p.aliases, p.name.split(' ').slice(-1)[0]],
        m: [p.countryLabel, p.roleLabel, t ? byId[t].short : p.statusKind === 'retired' ? 'Retired' : null, runs ? `${runs.toLocaleString('en-IN')} IPL runs` : wk ? `${wk} IPL wkts` : null].filter(Boolean).join(' · '),
        w: (runs ?? 0) > 4000 || (wk ?? 0) > 150 ? 9 : p.valuation ? 8 : p.current ? 3 : 1,
      };
    }),
    ...seasons.map((s) => ({ k: 'Season', n: `IPL ${s.year}`, u: `/seasons/${s.year}/`, m: `Champions: ${byId[s.champion].name}`, a: [String(s.year)], w: s.year === 2026 ? 9 : 0 })),
    { k: 'Page', n: 'IPL 2027 auction', u: '/auctions/2027/', m: 'Goa · 16 Dec 2026 · purses and released players', a: ['auction', 'mini auction', '2027'], w: 9 },
    { k: 'Page', n: 'IPL 2026 auction', u: '/auctions/2026/', m: 'Abu Dhabi · sold players and prices', a: ['auction 2026'], w: 0 },
    ...[2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025].map((y) => ({ k: 'Page', n: `IPL ${y} auction`, u: `/auctions/${y}/`, m: 'Every buy with base price and winning bid', a: [`auction ${y}`], w: 0 })),
    { k: 'Page', n: 'Market values', u: '/players/market-values/', m: 'Estimated IPL market value ranking', a: ['value', 'valuation', 'most valuable'], w: 8 },
    { k: 'Page', n: 'Records', u: '/records/', m: 'All-time runs, wickets, caps and auction records', a: ['most runs', 'most wickets', 'orange cap', 'purple cap'], w: 0 },
    { k: 'Page', n: 'Compare players', u: '/compare/', m: 'Side by side, up to four', a: ['compare', 'vs'], w: 0 },
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
