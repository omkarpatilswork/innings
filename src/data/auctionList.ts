// IPL 2027 auction list (the final shortlist), published by the IPL on 3 December 2026.
// Source: "TATA IPL 2027 – Auction List – 3.12.26" (PDF, iplt20.com) and the IPL's announcement article.
// Parsed by scripts/parse_auction_list.py from the PDF's table; counts checked against the announcement
// (282 players: 208 Indian, 74 overseas incl. 2 Associate; 76 capped; reserve-price tiers 25/7/2/16/26/6/4/196).
import raw from './gen/auctionList2027.json';
import { playerByName, players, type Player } from '../lib/registry';

export interface ListPlayer {
  sr: number; set: number; setCode: string; name: string; first: string; last: string; country: string; state: string; dob: string;
  role: 'Batter' | 'All-rounder' | 'Bowler' | 'Wicketkeeper'; bat: string; bowl: string;
  test: number; odi: number; t20i: number; ipl: number; team2026: string | null; ipl2026: number | null;
  status: 'Capped' | 'Uncapped' | 'Associate'; base: number; // base (reserve) price in ₹ lakh
  p?: Player; age: number;
}

export const AUCTION_2027 = {
  date: '2026-12-16', start: '2026-12-16T11:00:00+05:30', venue: 'ITC Grand Goa', city: 'Goa',
  registered: 1220, slots: 66, overseasSlots: 25, listDate: '3 December 2026',
  source: 'https://www.iplt20.com/news/article/tata-ipl-2027-player-auction-list-announced',
  pdf: 'https://www.iplt20.com/cms/files/jot2qw8s50z1/1C2rzkzPKzoAooxX6DUxJ2/98f575a1549feb25c4834476e1cfd4cb/TATA_IPL_2027_Auction_List_3rd_December.pdf',
};

const ALIAS: Record<string, string> = { 'Allah Mohammad Ghazanfar': 'Allah Ghazanfar', 'Tejasvi Dahiya': 'T Dahiya', 'M Nidheesh': 'MD Nidheesh' };
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const byNorm = new Map(players.map((p) => [norm(p.name), p]));
function resolve(r: { name: string; first: string; last: string; country: string; ipl: number; team2026: string | null }): Player | undefined {
  const hasIpl = r.ipl > 0 || !!r.team2026;
  const direct = playerByName[ALIAS[r.name] ?? ''] ?? playerByName[r.name] ?? byNorm.get(norm(r.name));
  // A common name with no IPL record on the list must not link to a different man who has played.
  if (direct) return !hasIpl && direct.ipl.length > 0 && !ALIAS[r.name] ? undefined : direct;
  if (!hasIpl) return undefined;
  // Same surname and first initial, only for players with IPL history, and only if exactly one candidate.
  const cands = players.filter((p) => { const w = p.name.split(' '); return norm(w[w.length - 1]) === norm(r.last) && norm(w[0])[0] === norm(r.first)[0]; });
  return cands.length === 1 ? cands[0] : undefined;
}
const ageOn = (dob: string) => { const [d, m, y] = dob.split('/').map(Number); const ref = new Date(Date.UTC(2026, 11, 16)); let a = ref.getUTCFullYear() - y; if (ref.getUTCMonth() + 1 < m || (ref.getUTCMonth() + 1 === m && ref.getUTCDate() < d)) a--; return a; };

export const auctionList: ListPlayer[] = (raw as any[]).map((r) => ({ ...r, p: resolve(r), age: ageOn(r.dob) }));
export const auctionListByName = new Map(auctionList.flatMap((r) => (r.p ? [[r.p.name, r]] : [])) as [string, ListPlayer][]);
export const baseLabel = (lakh: number) => (lakh >= 100 ? `₹${(lakh / 100).toFixed(lakh % 100 ? 2 : 0).replace(/\.?0+$/, '')} Cr` : `₹${lakh} L`);
export const setName = (code: string) => {
  const m = code.match(/^(U?)(BA|AL|WK|FA|SP)(\d+)$/); if (!m) return code;
  const kind = { BA: 'Batters', AL: 'All-rounders', WK: 'Wicketkeepers', FA: 'Fast bowlers', SP: 'Spinners' }[m[2]];
  return `${m[1] ? 'Uncapped ' + kind!.toLowerCase() : 'Capped ' + kind!.toLowerCase()} ${m[3]}`;
};
