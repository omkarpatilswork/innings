// Joins every dataset into one connected player record.
import { people as curated, type Person, type Role, roleName, countryName, bowlName, slugify } from '../data/people';
import { byId } from '../data/franchises';
import { batting, bowling, type CareerBat, type CareerBowl } from '../data/careers';
import { currentTeamOf, team2026Of, releasedBy, retired, trades2027 } from '../data/squads';
import { season2026Batting, season2026Bowling, season2026TeamLeaders, seasons } from '../data/seasons';
import { allNames, salaryHistory, natFor, currentPay, lastPay, stint, earnings, type SeasonPay } from './salary';
import { marketValue, type MarketValue } from './value';
import auctionList2027 from '../data/gen/auctionList2027.json';
import { linesOf, agg, cricinfoIdOf, finalPotm, type SeasonLine, type Agg } from './stats';

export interface Honour { year: number; label: string; kind: 'title' | 'orange' | 'purple' | 'pot' | 'final'; team?: string }
export interface Contract { amount: number; season: number; type: string; verified: boolean; note?: string }
export interface Player extends Omit<Person, 'role'> {
  role: Role | null; curated: boolean;
  current: string | null; team2026: string | null; status: string; statusKind: 'squad' | 'released' | 'retired' | 'past' | 'unconfirmed';
  careerBat?: CareerBat; careerBowl?: CareerBowl;
  pay: SeasonPay[]; salaryNow: SeasonPay | null; contract?: Contract; valuation: MarketValue | null;
  since: number | null; signedFrom: string | null; resigned: boolean; earnedInr: number; earnedUsd: number;
  season2026?: { runs?: number; sr?: number; avg?: number; hs?: string; mat?: number; wkts?: number; econ?: number; bbi?: string };
  honours: Honour[]; teams: string[]; ipl: SeasonLine[]; iplCareer: Agg | null; cricinfo: number | null; roleLabel: string; countryLabel: string; bowlLabel: string | null; overseas: boolean;
}

// IPL 2027 auction list (3 Dec 2026), matched by exact name; see src/data/auctionList.ts for the full join.
const LIST_ALIAS: Record<string, string> = { 'Allah Ghazanfar': 'Allah Mohammad Ghazanfar', 'T Dahiya': 'Tejasvi Dahiya', 'MD Nidheesh': 'M Nidheesh' };
const listByName = new Map((auctionList2027 as { name: string; base: number; ipl: number }[]).map((r) => [r.name, r]));
const onList = (n: string) => listByName.get(LIST_ALIAS[n] ?? n);
const baseTxt = (l: number) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} lakh`);
const codeToId = (c: string) => ({ DEC: 'dch', KOCHI: 'ktk', KTK: 'ktk' } as Record<string, string>)[c] ?? c.toLowerCase();
const curatedNames = new Set(curated.map((p) => p.name));
const auto: Person[] = allNames.filter((n) => !curatedNames.has(n)).map((name) => ({
  slug: slugify(name), name, country: natFor(name) ?? '—', role: null as unknown as Role, bat: null, bowl: null, born: null, aliases: [],
}));

function build(p: Person, isCurated: boolean): Player {
  const current = currentTeamOf[p.name] ?? null;
  const team2026 = team2026Of[p.name] ?? null;
  let status = 'Not in a current IPL squad', statusKind: Player['statusKind'] = 'past';
  if (retired.has(p.name)) { status = 'Retired from the IPL'; statusKind = 'retired'; }
  else if (current) { status = `In ${byId[current].short} squad for 2027`; statusKind = 'squad'; }
  else if (releasedBy[p.name]) { const l = onList(p.name); status = `Released by ${byId[releasedBy[p.name]].short} · ${l ? `on the 2027 auction list, base ${baseTxt(l.base)}` : 'not on the 2027 auction list'}`; statusKind = 'released'; }
  else if (onList(p.name)?.ipl) { status = `On the 2027 auction list · base ${baseTxt(onList(p.name)!.base)}`; }

  const pay = salaryHistory(p.name);
  const now = currentPay(p.name);
  const last = lastPay(p.name);
  const c: Contract | undefined = last && last.currency === 'INR' && last.amount != null
    ? { amount: last.amount, season: last.season, type: last.how === 'Contract' ? 'Contract' : last.how, verified: last.status !== 'carried', note: last.note } : undefined;
  const { since, from, resigned } = stint(p.name);
  const earned = earnings(p.name);

  const b = season2026Batting.find((r) => r[0] === p.name);
  const w = season2026Bowling.find((r) => r[0] === p.name);
  let s26: Player['season2026'] = undefined;
  if (b || w) s26 = { ...(b ? { mat: b[2], runs: b[3], hs: b[4], avg: b[5], sr: b[6] } : {}), ...(w ? { mat: w[2], wkts: w[3], bbi: w[4], econ: w[5] } : {}) };
  else {
    const t = team2026 && season2026TeamLeaders[team2026];
    const r = t?.runs.find((x) => x[0] === p.name); const k = t?.wkts.find((x) => x[0] === p.name);
    if (r || k) s26 = { ...(r ? { runs: r[1] } : {}), ...(k ? { wkts: k[1] } : {}) };
  }

  const honours: Honour[] = [];
  const ipl = linesOf(p.name);
  seasons.forEach((s) => {
    const played = ipl.find((l) => l.season === s.year && l.t === s.champion && (l.m ?? 0) > 0);
    if (played) honours.push({ year: s.year, label: 'IPL champion', kind: 'title', team: s.champion });
    if (s.orange.player === p.name) honours.push({ year: s.year, label: `Orange Cap · ${s.orange.value} runs`, kind: 'orange', team: s.orange.team });
    if (s.purple.player === p.name) honours.push({ year: s.year, label: `Purple Cap · ${s.purple.value} wickets`, kind: 'purple', team: s.purple.team });
    if (s.pot === p.name) honours.push({ year: s.year, label: 'Player of the tournament', kind: 'pot', team: s.potTeam });
    if (finalPotm(s.year) === p.name) honours.push({ year: s.year, label: 'Player of the final', kind: 'final', team: ipl.find((l) => l.season === s.year)?.t });
  });

  // Career numbers from Cricsheet ball-by-ball data (every match); the Sportsyaari tables are only a fallback.
  const A = ipl.length ? agg(ipl) : null;
  const teamsBy = [...new Set(ipl.map((l) => l.t))];
  const cb: CareerBat | undefined = A && A.i > 0 ? { m: A.m, inns: A.i, runs: A.r, sr: A.sr ?? 0, avg: A.avg ?? 0, fours: A.x4, sixes: A.x6, teams: teamsBy } : batting[p.name];
  const cw: CareerBowl | undefined = A && A.bb > 0 ? { m: A.m, inns: A.ib, runsConceded: A.rc, wkts: A.w, avg: A.bavg ?? 0, econ: A.econ ?? 0, sr: A.bsr ?? 0, w4: A.w4, w5: A.w5, teams: teamsBy } : bowling[p.name];
  const teams = new Set<string>([...pay.map((x) => x.team), ...(cb?.teams ?? []), ...(cw?.teams ?? [])].map(codeToId));
  [current, team2026, releasedBy[p.name]].forEach((t) => t && teams.add(t));
  const overseas = p.country !== 'IND' && p.country !== '—';
  const age = p.born ? 2026 - p.born : null;

  return {
    ...p, role: (p.role as Role) ?? null, curated: isCurated, current, team2026, status, statusKind, careerBat: cb, careerBowl: cw,
    pay, salaryNow: now, contract: c,
    valuation: marketValue({ name: p.name, age, role: p.role ?? '', bowl: p.bowl, overseas, inSquad: !!current, retired: statusKind === 'retired' || (!current && !releasedBy[p.name] && !(last && last.season >= 2025)) }),
    since, signedFrom: from, resigned, earnedInr: earned.inr, earnedUsd: earned.usd, season2026: s26,
    honours: honours.sort((a, b) => a.year - b.year), teams: [...teams].filter((t) => byId[t]), ipl, iplCareer: ipl.length ? agg(ipl) : null, cricinfo: cricinfoIdOf(p.name),
    roleLabel: p.role ? roleName[p.role] : 'Player', countryLabel: countryName[p.country] ?? (p.country === '—' ? 'Unknown' : p.country),
    bowlLabel: p.bowl ? bowlName[p.bowl] ?? p.bowl : null, overseas,
  };
}

export const players: Player[] = [...curated.map((p) => build(p, true)), ...auto.map((p) => build(p, false))];
export const playerBySlug = Object.fromEntries(players.map((p) => [p.slug, p])) as Record<string, Player>;
export const playerByName = Object.fromEntries(players.map((p) => [p.name, p])) as Record<string, Player>;
export const P = (name: string) => playerByName[name];
export const valued = players.filter((p) => p.valuation).sort((a, b) => b.valuation!.value - a.valuation!.value);

export function related(p: Player, n = 5): Player[] {
  const exp = (x: Player) => (x.careerBat?.m ?? x.careerBowl?.m ?? x.pay.length);
  return players
    .filter((x) => x.slug !== p.slug && x.role === p.role && x.statusKind !== 'retired' && x.curated)
    .map((x) => ({ x, d: Math.abs((x.born ?? 1995) - (p.born ?? 1995)) * 2 + Math.abs(exp(x) - exp(p)) / 10 + Math.abs((x.valuation?.value ?? 0) - (p.valuation?.value ?? 0)) / 2 }))
    .sort((a, b) => a.d - b.d).slice(0, n).map((y) => y.x);
}

// Build-time checks
const dupSlugs = players.map((p) => p.slug).filter((s, i, a) => a.indexOf(s) !== i);
if (dupSlugs.length) console.warn('[registry] duplicate slugs:', dupSlugs);
const noPay = Object.keys(currentTeamOf).filter((n) => !currentPay(n));
if (noPay.length) console.warn('[registry] 2027 squad players without a salary line:', noPay);
void trades2027;
