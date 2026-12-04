// IPL match statistics per player and season, from Cricsheet ball-by-ball data (ODbL, https://cricsheet.org).
// Cricsheet uses short names ("V Kohli"); they are matched to Innings names by full name where known,
// otherwise by surname + first initial + overlap with the player's team-season contract history.
import raw from '../data/gen/cricsheet.json';
import { allNames, salaryHistory, canon } from './salary';
import { people } from '../data/people';

export interface Line {
  t: string; m?: number; i?: number; no?: number; r?: number; b?: number; hs?: number; hsno?: number; f?: number; h?: number; d0?: number;
  x4?: number; x6?: number; bb?: number; rc?: number; w?: number; ib?: number; bw?: number; br?: number; w3?: number; w4?: number; w5?: number;
  ct?: number; st?: number; potm?: number;
}
interface CsPlayer { n: string; ci: number | null; full?: string; s: Record<string, Line[]> }
const data = raw as unknown as { source: string; seasons: number[]; finalPotm: Record<string, string>; players: Record<string, CsPlayer> };
export const SOURCE = data.source;
export const SEASONS = data.seasons;

const ours = new Set<string>([...allNames, ...people.map((p) => p.name)]);
const tok = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').trim().split(/\s+/);
const bySurname = new Map<string, string[]>();
for (const n of ours) { const t = tok(n); const s = t[t.length - 1]; (bySurname.get(s) ?? bySurname.set(s, []).get(s)!).push(n); }
const aliasOf: Record<string, string> = Object.fromEntries(people.flatMap((p) => (p.aliases ?? []).map((a) => [a.toLowerCase(), p.name])));

const overlap = (name: string, cs: CsPlayer) => {
  const h = salaryHistory(name);
  return Object.entries(cs.s).reduce((n, [y, lines]) => n + (lines.some((l) => h.some((x) => x.season === +y && x.team === l.t)) ? 1 : 0), 0);
};

// id -> our name
const csToOurs = new Map<string, string>();
const oursToCs = new Map<string, string>();
const claims: { id: string; name: string; score: number }[] = [];
for (const [id, cs] of Object.entries(data.players)) {
  const direct = [cs.full, cs.n].filter(Boolean).map((x) => canon(x!)).find((x) => ours.has(x)) ?? (cs.full && aliasOf[cs.full.toLowerCase()]) ?? aliasOf[cs.n.toLowerCase()];
  if (direct) { claims.push({ id, name: direct, score: 100 + overlap(direct, cs) }); continue; }
  const raw = cs.full ?? cs.n;
  const t = tok(raw); const sur = t[t.length - 1];
  // "KD Karthik", "DPMD Jayawardene": any letter of an all-caps initials block may be the known first name
  const first = raw.split(' ')[0];
  const isInit = /^[A-Z]{1,5}$/.test(first);
  const inits = isInit ? first.toLowerCase().split('') : [t[0][0]];
  const words = (isInit ? t.slice(1) : t); // "R Vinay Kumar" -> vinay kumar
  const cands = (bySurname.get(sur) ?? []).filter((cand) => {
    const ct = tok(cand);
    return inits.includes(ct[0][0]) || (words.length > 1 && words.every((w) => ct.includes(w)));
  });
  for (const cand of cands) {
    const sc = overlap(cand, cs);
    if (sc > 0) claims.push({ id, name: cand, score: sc });
    else if (cands.length === 1) claims.push({ id, name: cand, score: 0.5 });
  }
}
claims.sort((a, b) => b.score - a.score).forEach((c) => {
  if (csToOurs.has(c.id) || oursToCs.has(c.name)) return;
  csToOurs.set(c.id, c.name); oursToCs.set(c.name, c.id);
});

export const csIdOf = (name: string) => oursToCs.get(name) ?? null;
export const cricinfoIdOf = (name: string) => { const id = oursToCs.get(name); return id ? data.players[id].ci : null; };
/** Display name for a Cricsheet id: our name if matched, else the full or short name. */
export const nameOfCs = (id: string) => csToOurs.get(id) ?? data.players[id]?.full ?? data.players[id]?.n ?? id;

export interface SeasonLine extends Line { season: number }
/** Season lines for a player (one per team per season). */
export function linesOf(name: string): SeasonLine[] {
  const id = oursToCs.get(name);
  if (!id) return [];
  return Object.entries(data.players[id].s).flatMap(([y, ls]) => ls.map((l) => ({ ...l, season: +y }))).sort((a, b) => a.season - b.season);
}

export interface Agg {
  m: number; i: number; no: number; r: number; b: number; hs: number; hsno: boolean; f: number; h: number; d0: number; x4: number; x6: number;
  bb: number; rc: number; w: number; ib: number; best: [number, number] | null; w3: number; w4: number; w5: number; ct: number; st: number; potm: number;
  avg: number | null; sr: number | null; econ: number | null; bavg: number | null; bsr: number | null; teams: string[];
}
export function agg(lines: Line[]): Agg {
  const s = (k: keyof Line) => lines.reduce((a, l) => a + ((l[k] as number) ?? 0), 0);
  let hs = 0, hsno = false, best: [number, number] | null = null;
  for (const l of lines) {
    if ((l.hs ?? 0) > hs || ((l.hs ?? 0) === hs && l.hsno)) { hs = l.hs ?? 0; hsno = !!l.hsno; }
    if (l.bw != null && (!best || l.bw > best[0] || (l.bw === best[0] && (l.br ?? 999) < best[1]))) best = [l.bw, l.br ?? 0];
  }
  const r = s('r'), b = s('b'), i = s('i'), no = s('no'), bb = s('bb'), rc = s('rc'), w = s('w');
  return {
    m: s('m'), i, no, r, b, hs, hsno, f: s('f'), h: s('h'), d0: s('d0'), x4: s('x4'), x6: s('x6'), bb, rc, w, ib: s('ib'), best,
    w3: s('w3'), w4: s('w4'), w5: s('w5'), ct: s('ct'), st: s('st'), potm: s('potm'),
    avg: i - no > 0 ? r / (i - no) : null, sr: b ? (r / b) * 100 : null, econ: bb ? (rc / bb) * 6 : null, bavg: w ? rc / w : null, bsr: w ? bb / w : null,
    teams: [...new Set(lines.map((l) => l.t))],
  };
}

/** All lines for a team in a season (every player who appeared), with display names. */
export function teamSeason(team: string, season: number) {
  const out: (Line & { id: string; name: string })[] = [];
  for (const [id, cs] of Object.entries(data.players)) for (const l of cs.s[String(season)] ?? []) if (l.t === team) out.push({ ...l, id, name: nameOfCs(id) });
  return out;
}
export const finalPotm = (season: number) => { const id = data.finalPotm[String(season)]; return id ? nameOfCs(id) : null; };
/** Leaders for a team season: runs, wickets (economy tiebreak), catches, Player of the Match awards (ties kept). */
export function teamLeaders(team: string, season: number) {
  const L = teamSeason(team, season);
  if (!L.length) return null;
  const top = (k: keyof Line) => { const mx = Math.max(0, ...L.map((l) => (l[k] as number) ?? 0)); return mx ? L.filter((l) => l[k] === mx).map((l) => ({ n: l.name, v: mx })) : []; };
  const econ = (l: Line) => (l.bb ? (l.rc ?? 0) / l.bb : 99);
  const wk = top('w').sort((a, b) => econ(L.find((l) => l.name === a.n)!) - econ(L.find((l) => l.name === b.n)!));
  return { runs: top('r'), wkts: wk, catches: top('ct'), potm: top('potm') };
}

/** Career aggregates for every IPL player (Cricsheet ids), with teams ordered by matches played. */
export interface Career { id: string; name: string; a: Agg; teams: string[]; first: number; last: number }
let _careers: Career[] | null = null;
export function careers(): Career[] {
  if (_careers) return _careers;
  _careers = Object.entries(data.players).map(([id, cs]) => {
    const lines = Object.values(cs.s).flat();
    // teams ordered most recent first (last season with each club), ties by matches
    const tm = new Map<string, { m: number; last: number }>();
    Object.entries(cs.s).forEach(([y, ls]) => ls.forEach((l) => { const r = tm.get(l.t) ?? { m: 0, last: 0 }; r.m += l.m ?? 0; r.last = Math.max(r.last, +y); tm.set(l.t, r); }));
    const ys = Object.keys(cs.s).map(Number);
    return { id, name: nameOfCs(id), a: agg(lines), teams: [...tm.entries()].sort((a, b) => b[1].last - a[1].last || b[1].m - a[1].m).map((x) => x[0]), first: Math.min(...ys), last: Math.max(...ys) };
  });
  return _careers;
}
/** One row per player-season (teams merged), for season records. */
export interface SeasonRow { id: string; name: string; season: number; team: string; a: Agg }
export function playerSeasons(): SeasonRow[] {
  return Object.entries(data.players).flatMap(([id, cs]) => Object.entries(cs.s).map(([y, ls]) => ({
    id, name: nameOfCs(id), season: +y, team: [...ls].sort((a, b) => (b.m ?? 0) - (a.m ?? 0))[0].t, a: agg(ls),
  })));
}

/** All-time leaders for one franchise across every season (runs, wickets, catches). */
export function teamAllTime(team: string) {
  const rows = Object.entries(data.players).map(([id, cs]) => ({ id, a: agg(Object.values(cs.s).flat().filter((l) => l.t === team)) })).filter((r) => r.a.m > 0);
  const best = (k: 'r' | 'w' | 'ct') => { const r = [...rows].sort((x, y) => y.a[k] - x.a[k])[0]; return r && r.a[k] ? ([nameOfCs(r.id), r.a[k]] as [string, number]) : undefined; };
  return { runs: best('r'), wkts: best('w'), catches: best('ct') };
}

/** Every player who appeared for a franchise, with franchise-only aggregates and span. */
export function teamPlayers(team: string) {
  return Object.entries(data.players).flatMap(([id, cs]) => {
    const ls = Object.entries(cs.s).flatMap(([y, l]) => l.filter((x) => x.t === team).map((x) => ({ ...x, season: +y })));
    if (!ls.length) return [];
    const ys = ls.map((l) => l.season);
    return [{ id, name: nameOfCs(id), a: agg(ls), first: Math.min(...ys), last: Math.max(...ys), seasons: [...new Set(ys)].sort() }];
  });
}

/** Every (player, season, team) appearance in Cricsheet, with Innings names. */
export function appearances(): { name: string; season: number; team: string }[] {
  return Object.entries(data.players).flatMap(([id, cs]) => Object.entries(cs.s).flatMap(([y, ls]) => [...new Set(ls.map((l) => l.t))].map((t) => ({ name: nameOfCs(id), season: +y, team: t }))));
}
