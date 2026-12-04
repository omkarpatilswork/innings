// Every IPL auction 2008–2026, assembled from the salary events (each 'A' event is one purchase at that season's auction).
import { events, type Ev } from './salary';
import { P } from './registry';
import { byId } from '../data/franchises';
import { auctions as records } from '../data/auctions';

export interface AuctionMeta { season: number; date: string; venue: string; kind: 'Inaugural' | 'Mega' | 'Mini'; usd: boolean }
// Dates and venues of each player auction, keyed by the IPL season it bought for.
export const META: AuctionMeta[] = [
  [2008, '20 Feb 2008', 'Mumbai', 'Inaugural'], [2009, '6 Feb 2009', 'Goa', 'Mini'], [2010, '19 Jan 2010', 'Mumbai', 'Mini'],
  [2011, '8–9 Jan 2011', 'Bengaluru', 'Mega'], [2012, '4 Feb 2012', 'Bengaluru', 'Mini'], [2013, '3 Feb 2013', 'Chennai', 'Mini'],
  [2014, '12–13 Feb 2014', 'Bengaluru', 'Mega'], [2015, '16 Feb 2015', 'Bengaluru', 'Mini'], [2016, '6 Feb 2016', 'Bengaluru', 'Mini'],
  [2017, '20 Feb 2017', 'Bengaluru', 'Mini'], [2018, '27–28 Jan 2018', 'Bengaluru', 'Mega'], [2019, '18 Dec 2018', 'Jaipur', 'Mini'],
  [2020, '19 Dec 2019', 'Kolkata', 'Mini'], [2021, '18 Feb 2021', 'Chennai', 'Mini'], [2022, '12–13 Feb 2022', 'Bengaluru', 'Mega'],
  [2023, '23 Dec 2022', 'Kochi', 'Mini'], [2024, '19 Dec 2023', 'Dubai', 'Mini'], [2025, '24–25 Nov 2024', 'Jeddah', 'Mega'],
  [2026, '16 Dec 2025', 'Abu Dhabi', 'Mini'],
].map(([season, date, venue, kind]) => ({ season: season as number, date: date as string, venue: venue as string, kind: kind as AuctionMeta['kind'], usd: (season as number) <= 2013 }));

export interface Buy { player: string; team: string; price: number; base: number | null; usd: number | null; usdBase: number | null; overseas: boolean | null; role: string | null; mult: number | null }
const overseasOf = (e: Ev) => { const p = P(e.player); if (p) return p.overseas; return e.nat ? e.nat !== 'IND' : null; };
const toBuy = (e: Ev): Buy => ({
  player: e.player, team: e.team, price: e.amount!, base: e.base, usd: e.usd ?? null, usdBase: e.usdBase ?? null,
  overseas: overseasOf(e), role: P(e.player)?.role ?? null, mult: e.base ? e.amount! / e.base : null,
});

export interface Auction extends AuctionMeta {
  buys: Buy[]; spend: number; n: number; overseas: number; top: Buy; avg: number; median: number;
  retained: { player: string; team: string; price: number | null }[]; teams: { team: string; n: number; spend: number; top: Buy | null }[];
  record: boolean; prevRecord: number; notes: string[]; extra?: (typeof records)[number];
}
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

let best = 0;
export const AUCTIONS: Auction[] = META.map((m) => {
  const buys = events.filter((e) => e.kind === 'A' && e.season === m.season && e.amount != null).map(toBuy).sort((a, b) => b.price - a.price);
  const spend = buys.reduce((t, b) => t + b.price, 0);
  const teamIds = [...new Set(buys.map((b) => b.team))];
  const teams = teamIds.map((t) => { const bs = buys.filter((b) => b.team === t); return { team: t, n: bs.length, spend: bs.reduce((x, b) => x + b.price, 0), top: bs[0] ?? null }; }).sort((a, b) => b.spend - a.spend);
  const retained = events.filter((e) => e.kind === 'R' && e.season === m.season).map((e) => ({ player: e.player, team: e.team, price: e.amount })).sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  const top = buys[0];
  const prevRecord = best;
  const record = top.price > best; if (record) best = top.price;
  const extra = records.find((r) => r.season === m.season && r.status === 'completed');
  return { ...m, buys, spend, n: buys.length, overseas: buys.filter((b) => b.overseas).length, top, avg: spend / buys.length, median: median(buys.map((b) => b.price)),
    retained, teams, record, prevRecord, notes: extra?.notes ?? [], extra };
});
export const bySeason = Object.fromEntries(AUCTIONS.map((a) => [a.season, a])) as Record<number, Auction>;
export const allBuys = AUCTIONS.flatMap((a) => a.buys.map((b) => ({ ...b, season: a.season })));
export const teamName = (t: string) => byId[t]?.name ?? t;
export const BUCKETS: [string, number, number][] = [['Up to ₹50 L', 0, 0.5], ['₹50 L–2 Cr', 0.5, 2], ['₹2–5 Cr', 2, 5], ['₹5–10 Cr', 5, 10], ['₹10–15 Cr', 10, 15], ['₹15 Cr+', 15, 1e9]];
export const bucketise = (bs: Buy[]) => BUCKETS.map(([l, lo, hi], i) => ({ l, n: bs.filter((b) => b.price <= hi + 1e-9 && (i === 0 || b.price > lo + 1e-9)).length }));
