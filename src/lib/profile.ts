// Derived views for the player profile page: season stats payload, market value series, transfer history.
import type { Player } from './registry';
import { agg, type Agg, type SeasonLine } from './stats';
import { valueAt } from './value';
import { fmtPay, type SeasonPay } from './salary';

const f2 = (x: number | null) => (x == null ? '–' : x.toFixed(2));
const overs = (bb: number) => `${Math.floor(bb / 6)}${bb % 6 ? '.' + (bb % 6) : ''}`;

/** Display strings for one stats view (overall or one season). */
export function view(a: Agg, team?: string) {
  return {
    t: team ?? null, m: a.m, potm: a.potm,
    i: a.i, no: a.no, r: a.r, b: a.b, hs: a.i ? `${a.hs}${a.hsno ? '*' : ''}` : '–', avg: f2(a.avg), sr: f2(a.sr), h: a.h, f: a.f, x4: a.x4, x6: a.x6, d0: a.d0,
    ov: a.bb ? overs(a.bb) : '–', w: a.w, best: a.best ? `${a.best[0]}/${a.best[1]}` : '–', bavg: f2(a.bavg), econ: f2(a.econ), bsr: a.bsr == null ? '–' : a.bsr.toFixed(1),
    w3: a.w3, w4: a.w4, w5: a.w5, ct: a.ct, st: a.st, rc: a.rc, bb: a.bb,
  };
}
export type View = ReturnType<typeof view>;

export function statsPayload(p: Player) {
  const by = new Map<number, SeasonLine[]>();
  p.ipl.forEach((l) => (by.get(l.season) ?? by.set(l.season, []).get(l.season)!).push(l));
  const seasons = [...by.keys()].sort((a, b) => b - a);
  const out: Record<string, View> = { all: view(agg(p.ipl)) };
  seasons.forEach((s) => { const L = by.get(s)!; out[s] = view(agg(L), L.sort((a, b) => (b.m ?? 0) - (a.m ?? 0))[0].t); });
  return { seasons, views: out };
}

export interface MVPoint { season: number; mv: number | null; pay: number | null; team: string; how: SeasonPay['how']; stats: string }
export function mvSeries(p: Player): MVPoint[] {
  const o = { born: p.born, overseas: p.overseas, role: p.role ?? '', bowl: p.bowl };
  return p.pay.map((x) => {
    const a = agg(p.ipl.filter((l) => l.season === x.season));
    const bits = [a.m ? `${a.m} m` : null, a.r ? `${a.r} runs` : null, a.w ? `${a.w} wkts` : null].filter(Boolean).join(' · ');
    const mv = x.season >= 2027 ? p.valuation?.value ?? null : x.season <= 2026 ? valueAt(p.name, x.season, o) : null;
    return { season: x.season, mv, pay: x.amount, team: x.team, how: x.how, stats: bits || (x.season <= 2026 ? 'Did not play' : 'Season to come') };
  });
}

// Auction month for each season (the auction that set that season's fees)
const AUCTION: Record<number, string> = {
  2008: 'Feb 2008', 2009: 'Feb 2009', 2010: 'Jan 2010', 2011: 'Jan 2011', 2012: 'Feb 2012', 2013: 'Feb 2013', 2014: 'Feb 2014', 2015: 'Feb 2015',
  2016: 'Feb 2016', 2017: 'Feb 2017', 2018: 'Jan 2018', 2019: 'Dec 2018', 2020: 'Dec 2019', 2021: 'Feb 2021', 2022: 'Feb 2022', 2023: 'Dec 2022',
  2024: 'Dec 2023', 2025: 'Nov 2024', 2026: 'Dec 2025', 2027: 'Dec 2026',
};
export interface Move { season: number; when: string; from: string | null; to: string | null; mv: number | null; fee: string; kind: string; note?: string }
export function transfers(p: Player, series: MVPoint[]): Move[] {
  const mvAt = (s: number) => series.find((x) => x.season === s)?.mv ?? null;
  const rows: Move[] = [];
  let prev: SeasonPay | null = null;
  for (const x of p.pay) {
    const gap = prev && x.season - prev.season > 1;
    if (prev && gap && x.how === 'Contract') { /* unusual; treat as continuation */ }
    const moved = !prev || prev.team !== x.team || gap || (x.how !== 'Contract' && x.how !== 'Retained');
    if (moved && x.how !== 'Retained') {
      const kind = x.how === 'Auction' ? (prev?.team === x.team ? 'Bought back' : 'Auction') : x.how === 'Contract' ? 'Move' : x.how;
      const fee = x.amount == null ? 'Fee not published' : x.how === 'Trade' ? `Trade · ${fmtPay(x)}` : x.how === 'Draft' ? `Draft · ${fmtPay(x)}` : x.how === 'Replacement' ? `Replacement · ${fmtPay(x)}` : fmtPay(x);
      const from = !prev ? null : prev.team;
      rows.push({ season: x.season, when: x.how === 'Trade' ? `Before ${x.season}` : x.how === 'Replacement' ? `During ${x.season}` : AUCTION[x.season] ?? String(x.season), from: gap && prev ? prev.team : from, to: x.team, mv: mvAt(prev?.season ?? x.season), fee, kind, note: gap ? `Out of the IPL ${prev!.season + 1}${x.season - prev!.season > 2 ? `–${x.season - 1}` : ''}` : undefined });
    }
    prev = x;
  }
  if (p.statusKind === 'released' && prev) rows.push({ season: prev.season + 1, when: 'Nov 2026', from: prev.team, to: null, mv: p.valuation?.value ?? null, fee: 'Released', kind: 'Released' });
  if (p.statusKind === 'retired' && prev) rows.push({ season: prev.season + 1, when: '—', from: prev.team, to: null, mv: null, fee: 'Retired', kind: 'Retired' });
  return rows.reverse();
}
