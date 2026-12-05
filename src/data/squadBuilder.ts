// Squad Builder data: each team's position going into the IPL 2027 auction, and every player on the auction list with his price.
import { auctionList, type ListPlayer } from './auctionList';
import { purse2027, retained2027, released2027 } from './squads';
import { active, byTitles } from './franchises';
import { kitOf } from './kits';
import { shirt } from './teamHistory';
import { P } from '../lib/registry';
import { listPrice } from '../lib/listValue';

export const SQUAD = { max: 25, min: 18, maxOverseas: 8 };
export type SBRole = 'BAT' | 'WK' | 'AR' | 'BOWL';

const CC: Record<string, string> = { India: 'IND', Australia: 'AUS', England: 'ENG', 'South Africa': 'SA', 'New Zealand': 'NZ', 'Sri Lanka': 'SL', 'West Indies': 'WI', Afghanistan: 'AFG',
  Zimbabwe: 'ZIM', USA: 'USA', Bangladesh: 'BAN', Ireland: 'IRE', Netherlands: 'NED', Scotland: 'SCO', Nepal: 'NEP', UAE: 'UAE', Namibia: 'NAM', Canada: 'CAN', Oman: 'OMA' };
const ROLE: Record<ListPlayer['role'], SBRole> = { Batter: 'BAT', Wicketkeeper: 'WK', 'All-rounder': 'AR', Bowler: 'BOWL' };
export const initials = (name: string) => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join('');
const releasedBy = new Map(Object.entries(released2027).flatMap(([t, l]) => l.map((n) => [n, t] as [string, string])));

/** One auction-list player, compact for the browser. */
export interface SBPlayer {
  id: number; n: string; s: string | null; r: SBRole; role: string; c: string; o: 0 | 1; st: 'C' | 'U' | 'A';
  b: number; v: number; k: 'innings' | 'list'; t: string | null; kit: [string, string, string, string]; i: string; a: number;
  steps: [string, string, string][];
}
export const sbList: SBPlayer[] = auctionList.map((r) => {
  const name = r.p?.name ?? r.name;
  const t = releasedBy.get(name) ?? null;
  const k = kitOf(t ?? r.p?.team2026 ?? null);
  const pr = listPrice(r);
  return {
    id: r.sr, n: r.name, s: r.p?.slug ?? null, r: ROLE[r.role], role: r.role, c: CC[r.country] ?? r.country.slice(0, 3).toUpperCase(), o: r.country === 'India' ? 0 : 1,
    st: r.status === 'Capped' ? 'C' : r.status === 'Uncapped' ? 'U' : 'A', b: r.base, v: pr.price, k: pr.kind, t, kit: [k.body, k.trim, k.text, k.line], i: initials(r.name), a: r.age,
    steps: pr.steps.map((x) => [x.label, x.detail, x.value]),
  };
});

export interface SBKept { n: string; s: string | null; r: SBRole; o: 0 | 1; no: number | null; i: string }
export interface SBTeam { id: string; slug: string; short: string; name: string; color: string; ink: string; logo: string; purse: number; kept: SBKept[]; os: number; slots: number; osSlots: number; mustBuy: number; kit: [string, string, string, string] }
export const sbTeams: SBTeam[] = byTitles([...active]).map((f) => {
  const kept = retained2027[f.id].map((n) => { const p = P(n); return { n, s: p?.slug ?? null, r: (p?.role ?? 'BAT') as SBRole, o: (p?.overseas ? 1 : 0) as 0 | 1, no: shirt[n] ?? null, i: initials(n) }; });
  const os = kept.filter((k) => k.o).length;
  const k = kitOf(f.id);
  return { id: f.id, slug: f.slug, short: f.short, name: f.name, color: f.color, ink: f.ink, logo: f.logo, purse: purse2027[f.id], kept, os,
    slots: SQUAD.max - kept.length, osSlots: SQUAD.maxOverseas - os, mustBuy: Math.max(0, SQUAD.min - kept.length), kit: [k.body, k.trim, k.text, k.line] };
});
export const sbTeamById = Object.fromEntries(sbTeams.map((t) => [t.id, t])) as Record<string, SBTeam>;
