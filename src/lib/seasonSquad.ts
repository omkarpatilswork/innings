// Squads, arrivals and departures for any season, derived from the salary timelines.
// A player belongs to a team's season squad when his fee timeline places him there (listed, carried
// or confirmed). Mid-season replacements are included only where our sources list them (2026).
import { allNames, salaryHistory, type SeasonPay } from './salary';
import { retired } from '../data/squads';
import { appearances } from './stats';
// Retirements announced between seasons (Wikipedia personnel-change lists).
const RETIRED_BEFORE: Record<number, string[]> = { 2023: ['Kieron Pollard', 'Dwayne Bravo', 'Robin Uthappa'], 2024: ['Ambati Rayudu'] };

const idx = new Map<string, Map<string, SeasonPay>>(); // `${season}|${team}` → player → pay
const teamAt = new Map<string, Map<number, string>>(); // player → season → team
for (const n of allNames) {
  const m = new Map<number, string>();
  for (const p of salaryHistory(n)) {
    const k = `${p.season}|${p.team}`;
    (idx.get(k) ?? idx.set(k, new Map()).get(k)!).set(n, p);
    m.set(p.season, p.team);
  }
  teamAt.set(n, m);
}
// Players who appeared for a team in a season but have no fee in our sources (common before 2012):
// add them from the Cricsheet match data, fee not disclosed.
export const addedFromMatches: { name: string; season: number; team: string }[] = [];
for (const a of appearances()) {
  if (/^[0-9a-f]{8}$/.test(a.name)) continue; // unnamed register ids
  const m = teamAt.get(a.name) ?? teamAt.set(a.name, new Map()).get(a.name)!;
  if (m.has(a.season)) continue;
  const k = `${a.season}|${a.team}`;
  (idx.get(k) ?? idx.set(k, new Map()).get(k)!).set(a.name, { season: a.season, team: a.team, amount: null, currency: 'INR', status: 'confirmed', how: 'Contract', note: 'Played this season; fee not in our sources' });
  m.set(a.season, a.team);
  addedFromMatches.push(a);
}
export const teamOf = (name: string, season: number) => teamAt.get(name)?.get(season) ?? null;

export interface Member { player: string; pay: SeasonPay; since: number; from: string | null; resigned: boolean; debut: boolean }
const SUSP: Record<string, number[]> = { csk: [2016, 2017], rr: [2016, 2017] };

export function members(team: string, season: number): Member[] {
  const m = idx.get(`${season}|${team}`);
  if (!m) return [];
  return [...m.entries()].map(([player, pay]) => {
    const seasons = teamAt.get(player)!;
    let since = season;
    for (let y = season - 1; y >= 2008; y--) {
      if (SUSP[team]?.includes(y)) continue;
      if (seasons.get(y) === team) since = y; else break;
    }
    // where he was before this stint
    let from: string | null = null; let resigned = false;
    for (let y = since - 1; y >= 2008; y--) { const t = seasons.get(y); if (t) { from = t; resigned = t === team; break; } }
    const debut = ![...seasons.keys()].some((y) => y < since);
    return { player, pay, since, from, resigned, debut };
  });
}

export interface Move { player: string; club: string | null; fee: number | null; how: string; note?: string }
// Arrivals and departures for `season`, relative to the season before.
export function moves(team: string, season: number) {
  const now = new Map(members(team, season).map((m) => [m.player, m]));
  const prevSeason = [season - 1, season - 2, season - 3].find((y) => idx.has(`${y}|${team}`)) ?? null;
  const before = prevSeason ? new Map(members(team, prevSeason).map((m) => [m.player, m])) : new Map<string, Member>();
  const arrivals: Move[] = [...now.values()].filter((m) => !before.has(m.player)).map((m) => {
    const prior = prevSeason ? teamOf(m.player, prevSeason) : null;
    const lastTeam = m.debut ? null : m.from;
    return { player: m.player, club: prior ?? (lastTeam !== team ? lastTeam : null), fee: m.pay.amount, how: m.pay.how === 'Contract' ? 'Contract' : m.pay.how,
      note: m.debut ? 'IPL debut' : prior ? undefined : 'Returned' };
  }).sort((a, b) => (b.fee ?? 0) - (a.fee ?? 0));
  const departures: Move[] = [...before.values()].filter((m) => !now.has(m.player)).map((m) => {
    const next = teamOf(m.player, season);
    return { player: m.player, club: next, fee: next ? (idx.get(`${season}|${next}`)?.get(m.player)?.amount ?? null) : m.pay.amount,
      how: next ? (idx.get(`${season}|${next}`)?.get(m.player)?.how ?? 'Moved') : (retired.has(m.player) && !salaryHistory(m.player).some((x) => x.season >= season)) || RETIRED_BEFORE[season]?.includes(m.player) ? 'Retired' : 'Released', note: next ? undefined : 'Not in an IPL squad' };
  }).sort((a, b) => (b.fee ?? 0) - (a.fee ?? 0));
  return { arrivals, departures, prevSeason };
}
