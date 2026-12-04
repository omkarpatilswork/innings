// Price of every player on the IPL 2027 auction list, used by the Squad Builder.
// A player who has an Innings market value costs that value, never less than his registered base price.
// A player without one (no IPL fee or performance line to value) gets a list value from a published formula:
//   base price × (1 + international record + IPL games) × age curve × overseas factor, rounded, never below base.
import { MODEL } from './value';
import type { ListPlayer } from '../data/auctionList';
import type { Step } from './value';

export interface ListPrice { price: number; kind: 'innings' | 'list'; steps: Step[] }

const cr = (x: number) => (x >= 1 ? `₹${Math.round(x * 100) / 100} Cr` : `₹${Math.round(x * 100)} L`);
const roundMV = (x: number) => (x >= 1 ? Math.round(x * 4) / 4 : Math.round(x * 20) / 20);

export const LIST_MODEL = { t20i: 0.004, odi: 0.002, test: 0.001, intlCap: 0.5, ipl: 0.005, iplCap: 0.3 };

export function listPrice(r: ListPlayer): ListPrice {
  const base = r.base / 100;
  const iv = r.p?.valuation?.value;
  if (iv != null) {
    const price = Math.max(base, iv);
    const steps: Step[] = [{ label: 'Innings market value', detail: 'From his IPL fees and performance', value: cr(iv) }];
    if (price > iv) steps.push({ label: 'Base price floor', detail: `Registered at ${cr(base)}, so he costs at least that`, value: cr(price) });
    return { price, kind: 'innings', steps };
  }
  const steps: Step[] = [{ label: 'Base price', detail: 'What he registered at', value: cr(base) }];
  let v = base;
  const intl = Math.min(LIST_MODEL.intlCap, r.t20i * LIST_MODEL.t20i + r.odi * LIST_MODEL.odi + r.test * LIST_MODEL.test);
  if (intl > 0) { v *= 1 + intl; steps.push({ label: 'International record', detail: `${r.t20i} T20Is, ${r.odi} ODIs, ${r.test} Tests → ×${(1 + intl).toFixed(2)}`, value: cr(v) }); }
  const ipl = Math.min(LIST_MODEL.iplCap, r.ipl * LIST_MODEL.ipl);
  if (ipl > 0) { v *= 1 + ipl; steps.push({ label: 'IPL games', detail: `${r.ipl} matches → ×${(1 + ipl).toFixed(2)}`, value: cr(v) }); }
  const f = MODEL.ageCurve.find(([a, z]) => r.age >= a && r.age <= z)![2];
  if (f !== 1) { v *= f; steps.push({ label: 'Age curve', detail: `Age ${r.age} on auction day → ×${f}`, value: cr(v) }); }
  if (r.country !== 'India') { v *= MODEL.overseas; steps.push({ label: 'Overseas slots', detail: `Max 8 per squad → ×${MODEL.overseas}`, value: cr(v) }); }
  const price = Math.max(base, roundMV(v));
  steps.push({ label: 'Price', detail: price === base && roundMV(v) < base ? 'Never below base price' : 'Rounded', value: cr(price) });
  return { price, kind: 'list', steps };
}
