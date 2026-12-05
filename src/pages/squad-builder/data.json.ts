import { sbList } from '../../data/squadBuilder';
// Every auction-list player with his Squad Builder price; fetched once by the builder pages.
export function GET() {
  return new Response(JSON.stringify(sbList), { headers: { 'Content-Type': 'application/json' } });
}
