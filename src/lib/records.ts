// Innings-level IPL records from Cricsheet ball-by-ball data (built by scripts/build_records.py).
import raw from '../data/gen/records.json';
import { nameOfCs } from './stats';
type R = Record<string, any>;
const d = raw as unknown as Record<string, any>;
const named = (rows: R[], ...keys: string[]) => rows.map((r) => ({ ...r, ...Object.fromEntries(keys.map((k) => [k + 'n', nameOfCs(r[k])])) }));
export const REC = {
  matches: d.matches as number,
  topScores: named(d.topScores, 'p'), fast50: named(d.fast50, 'p'), fast100: named(d.fast100, 'p'), sixesInns: named(d.sixesInns, 'p'),
  bestFigures: named(d.bestFigures, 'p'), expensive: named(d.expensive, 'p'), economical: named(d.economical, 'p'), hatTricks: named(d.hatTricks, 'p'),
  highTotals: d.highTotals as R[], lowTotals: d.lowTotals as R[], chases: d.chases as R[], bigWinsRuns: d.bigWinsRuns as R[],
  partnerships: named(d.partnerships, 'a', 'b'),
};
export const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export interface SeasonSum {
  table: { t: string; rank: number | null; pos: number | null; pts: number; nrr: number; w: number; l: number; nr: number; p: number; form: string }[];
  playoffs: { stage: string; o: number; d: string; v: string; a: { t: string; r: number; w: number; ov: string } | null; b: { t: string; r: number; w: number; ov: string } | null; win: string | null; margin: string; dl: boolean; potm: string | null; potmn?: string }[];
  stats: { m: number; runs: number; x6: number; x4: number; h: number; f: number; w: number; hs: any; bb: any; ht: any; f50: any };
}
export const SEASON_SUM: Record<number, SeasonSum> = Object.fromEntries(Object.entries(d.seasons as Record<string, SeasonSum>).map(([y, v]) => [+y, {
  ...v, playoffs: v.playoffs.map((p) => ({ ...p, potmn: p.potm ? nameOfCs(p.potm) : undefined })),
  stats: { ...v.stats, hs: { ...v.stats.hs, pn: nameOfCs(v.stats.hs.p) }, bb: { ...v.stats.bb, pn: nameOfCs(v.stats.bb.p) }, f50: v.stats.f50 ? { ...v.stats.f50, pn: nameOfCs(v.stats.f50.p) } : null },
}]));
