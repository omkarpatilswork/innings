// Estimated IPL Market Value — model v1.0
// Inspired by Transfermarkt's idea of market value (what a club would pay for a player today,
// shaped by age, performance, potential and demand), but computed with a published formula so
// every number can be traced. Output in ₹ crore.
import { season2026Batting, season2026Bowling, season2026TeamLeaders } from '../data/seasons';
import { batting, bowling } from '../data/careers';
import { lastPay, lastAuction, salaryHistory, currentPay } from './salary';
import { linesOf, agg } from './stats';

export const MODEL = {
  version: 'v1.2',
  asOf: '22 Nov 2026',
  perfWeight: 0.55,     // share of performance in the blend (rest = market anchor)
  pointsPerCrore: 40,   // performance points that equal ₹1 Cr
  ageCurve: [[0, 19, 1.3], [20, 22, 1.2], [23, 25, 1.1], [26, 30, 1.0], [31, 33, 0.9], [34, 35, 0.78], [36, 99, 0.62]] as [number, number, number][],
  overseas: 0.92,
  released: 0.9,
  role: { WK: 1.05, PACE: 1.05, WRIST: 1.04 },
  floor: 0.3,
};

export interface Step { label: string; detail: string; value: string }
export interface MarketValue { value: number; low: number; high: number; confidence: 'High' | 'Medium' | 'Low'; steps: Step[]; perf: number | null; anchor: number | null }

const r2 = (x: number) => Math.round(x * 100) / 100;
const roundMV = (x: number) => (x >= 1 ? Math.round(x * 4) / 4 : Math.max(MODEL.floor, Math.round(x * 20) / 20));
const cr = (x: number) => (x >= 1 ? `₹${r2(x)} Cr` : `₹${Math.round(x * 100)} L`);

// 2026 performance lines available to the model
const bat26 = new Map(season2026Batting.map((r) => [r[0], { runs: r[3], sr: r[6] as number }]));
const bowl26 = new Map(season2026Bowling.map((r) => [r[0], { wkts: r[3], econ: r[5] as number }]));
const leaderRuns = new Map<string, number>(); const leaderWk = new Map<string, number>();
Object.values(season2026TeamLeaders).forEach((t) => { t.runs.forEach(([n, v]) => leaderRuns.set(n, v)); t.wkts.forEach(([n, v]) => leaderWk.set(n, v)); });

export interface Inputs { name: string; age: number | null; role: string; bowl: string | null; overseas: boolean; inSquad: boolean; retired: boolean }

export function marketValue(i: Inputs): MarketValue | null {
  if (i.retired) return null;
  const steps: Step[] = [];
  // 1 · Market anchor: latest fee, or the latest auction bid if higher (bids show demand even when salary is capped)
  const pay = lastPay(i.name);
  const auc = lastAuction(i.name);
  let anchor: number | null = null;
  if (pay && pay.currency === 'INR' && pay.amount != null) {
    anchor = pay.amount;
    let src = `latest fee ${cr(pay.amount)} (${pay.season})`;
    if (auc && auc.amount! > anchor && auc.season >= 2025) { anchor = auc.amount!; src = `${auc.season} auction bid ${cr(auc.amount!)} (above salary)`; }
    const yrs = 2027 - pay.season;
    const decay = yrs <= 1 ? 1 : yrs === 2 ? 0.85 : yrs === 3 ? 0.7 : 0.5;
    if (decay < 1) src += `, ×${decay} for ${yrs} seasons since`;
    anchor *= decay;
    steps.push({ label: 'Market anchor', detail: src, value: cr(anchor) });
  }

  // 2 · Performance: 2026 season from ball-by-ball data, or IPL career rate if he did not play in 2026
  let pts = 0, perfNote: string[] = [], perfKind: 'full' | 'partial' | 'career' | null = null;
  const lines = linesOf(i.name);
  const s26 = agg(lines.filter((l) => l.season === 2026));
  if (s26.m > 0 && (s26.r > 0 || s26.w > 0)) {
    if (s26.r) { pts += s26.r * ((s26.sr ?? 100) / 150); perfNote.push(`${s26.r} runs × SR ${(s26.sr ?? 0).toFixed(1)}/150`); }
    if (s26.w) { pts += s26.w * 25 * (9 / Math.max(5, s26.econ ?? 9)); perfNote.push(`${s26.w} wkts × 25 × 9/${(s26.econ ?? 9).toFixed(2)} econ`); }
    perfKind = 'full';
  } else {
    const c = agg(lines);
    if (c.m >= 5 && (c.r || c.w)) {
      const perM = (c.r / c.m) * ((c.sr ?? 100) / 150) + (c.w / c.m) * 25 * (9 / Math.max(5, c.econ ?? 9));
      pts = perM * 14 * 0.6; perfKind = 'career';
      perfNote.push(`IPL career rate (${c.m} matches) × 14 × 0.6 (no 2026 line)`);
    } else if (s26.m > 0) { perfKind = 'partial'; perfNote.push(`${s26.m} matches in 2026 with no runs or wickets of note`); }
  }
  const perf = perfKind ? pts / MODEL.pointsPerCrore : null;
  if (perf != null) steps.push({ label: 'Performance', detail: `${perfNote.join(' + ')} = ${Math.round(pts)} pts ÷ ${MODEL.pointsPerCrore}`, value: cr(perf) });

  if (anchor == null && perf == null) return null;

  // 3 · Blend
  let v: number;
  if (anchor != null && perf != null) { v = MODEL.perfWeight * perf + (1 - MODEL.perfWeight) * anchor; steps.push({ label: 'Blend', detail: `${Math.round(MODEL.perfWeight * 100)}% performance + ${Math.round((1 - MODEL.perfWeight) * 100)}% anchor`, value: cr(v) }); }
  else if (perf != null) { v = perf; steps.push({ label: 'Blend', detail: 'No recent fee; performance only', value: cr(v) }); }
  else {
    v = anchor!;
    // In a 2026 squad but did not play → no form signal
    const in26 = salaryHistory(i.name).some((x) => x.season === 2026);
    if (in26 && anchor! >= 2) { v *= 0.85; steps.push({ label: 'Blend', detail: 'In the 2026 squad but no match output → anchor × 0.85', value: cr(v) }); }
    else steps.push({ label: 'Blend', detail: 'No performance line in dataset; anchor only', value: cr(v) });
  }

  // 4 · Age & potential
  if (i.age != null) {
    const f = MODEL.ageCurve.find(([a, z]) => i.age! >= a && i.age! <= z)![2];
    v *= f; steps.push({ label: 'Age curve', detail: `Age ${i.age} → ×${f}`, value: cr(v) });
    if (i.age <= 23 && perf != null && perf >= 8) { v *= 1.1; steps.push({ label: 'Potential', detail: 'Age ≤ 23 with top-tier output → ×1.1', value: cr(v) }); }
  }
  // 5 · Role scarcity
  let rf = 1, rl = '';
  if (i.role === 'WK') { rf = MODEL.role.WK; rl = 'Wicketkeeper'; }
  else if (i.bowl === 'RF' || i.bowl === 'LF') { rf = MODEL.role.PACE; rl = 'Express pace'; }
  else if (i.bowl === 'LB' || i.bowl === 'LWS' || i.bowl === 'MYS') { rf = MODEL.role.WRIST; rl = 'Wrist / mystery spin'; }
  if (rf !== 1) { v *= rf; steps.push({ label: 'Role scarcity', detail: `${rl} → ×${rf}`, value: cr(v) }); }
  // 6 · Overseas slots
  if (i.overseas) { v *= MODEL.overseas; steps.push({ label: 'Overseas slots', detail: `Max 8 per squad → ×${MODEL.overseas}`, value: cr(v) }); }
  // 7 · Auction demand premium
  if (auc && auc.base && auc.amount && auc.season >= 2024) {
    const ratio = auc.amount / auc.base;
    if (ratio >= 2) { const f = 1 + Math.min(0.15, 0.04 * Math.log2(ratio)); v *= f; steps.push({ label: 'Bidding demand', detail: `Sold at ${ratio.toFixed(1)}× base in ${auc.season} → ×${f.toFixed(2)}`, value: cr(v) }); }
  }
  // 8 · Availability
  if (!i.inSquad) { v *= MODEL.released; steps.push({ label: 'Not in a 2027 squad', detail: `Released → ×${MODEL.released}`, value: cr(v) }); }

  // Salary floor: a player is never valued below what his club is paying him this season.
  const now = i.inSquad ? currentPay(i.name) : null;
  let floored = false;
  if (now?.amount != null && v < now.amount) { v = now.amount; floored = true; steps.push({ label: 'Salary floor', detail: `Below the 2027 salary → raised to ${cr(now.amount)}`, value: cr(v) }); }
  const value = floored ? now!.amount! : roundMV(v);
  const confidence: MarketValue['confidence'] = perfKind === 'full' && anchor != null ? 'High' : perfKind && anchor != null ? 'Medium' : 'Low';
  const spread = confidence === 'High' ? 0.2 : confidence === 'Medium' ? 0.3 : 0.4;
  steps.push({ label: 'Market value', detail: 'Rounded', value: cr(value) });
  return { value, low: roundMV(v * (1 - spread)), high: roundMV(v * (1 + spread)), confidence, steps, perf, anchor };
}

// Has the player any IPL contract in the dataset?
export const hasContracts = (name: string) => salaryHistory(name).length > 0;

/** End-of-season market value for a past season (same rules, using that season's output, fee and age). */
export function valueAt(name: string, season: number, o: { born: number | null; overseas: boolean; role: string; bowl: string | null }): number | null {
  const pay = salaryHistory(name).find((x) => x.season === season);
  const a = agg(linesOf(name).filter((l) => l.season === season));
  const anchor = pay?.amount ?? null;
  const pts = a.m ? (a.r ? a.r * ((a.sr ?? 100) / 150) : 0) + (a.w ? a.w * 25 * (9 / Math.max(5, a.econ ?? 9)) : 0) : null;
  const perf = pts != null && pts > 0 ? pts / MODEL.pointsPerCrore : a.m ? 0.2 : null;
  if (anchor == null && perf == null) return null;
  let v = anchor != null && perf != null ? MODEL.perfWeight * perf + (1 - MODEL.perfWeight) * anchor : (anchor ?? perf)!;
  if (o.born) { const age = season - o.born; v *= MODEL.ageCurve.find(([lo, hi]) => age >= lo && age <= hi)![2]; }
  if (o.role === 'WK') v *= MODEL.role.WK; else if (o.bowl === 'RF' || o.bowl === 'LF') v *= MODEL.role.PACE; else if (o.bowl === 'LB' || o.bowl === 'LWS' || o.bowl === 'MYS') v *= MODEL.role.WRIST;
  if (o.overseas) v *= MODEL.overseas;
  if (anchor != null && v < anchor) return anchor;
  return roundMV(v);
}
