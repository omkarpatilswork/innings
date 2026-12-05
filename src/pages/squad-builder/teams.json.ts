import { sbTeams } from '../../data/squadBuilder';
// Each team's Squad Builder starting point, for the link-preview functions.
export function GET() {
  const t = sbTeams.map((x) => ({ id: x.id, short: x.short, name: x.name, logo: x.logo, kit: x.kit, purse: x.purse, kept: x.kept.length, os: x.os, slots: x.slots, osSlots: x.osSlots }));
  return new Response(JSON.stringify(t), { headers: { 'Content-Type': 'application/json' } });
}
