// Salary engine: turns raw contract events (auctions, retentions, trades, drafts) into a
// season-by-season IPL salary for every player, following IPL contract rules:
//  • A contract keeps its fee each season until the player is re-auctioned, retained at a new fee, or released.
//  • Mega auctions (2011, 2014, 2018, 2022, 2025) end all contracts except listed retentions.
//  • Complete retention lists for 2024, 2026 and 2027 confirm who stayed; anyone missing was released.
//  • Seasons without a published list are "carried" (the contract rule says the fee is unchanged,
//    but squad membership that year is not independently confirmed).
import { y2008, y2009, y2010, y2011, y2012, y2013 } from '../data/raw/y2008_2013';
import { y2014, y2015, y2016, y2017, y2018, y2019 } from '../data/raw/y2014_2019';
import { y2020, y2021, y2022, y2023, y2024 } from '../data/raw/y2020_2026';
import { y2025, y2026 } from '../data/raw/y2025_2026';
import { r2022, r2023, r2024, r2025 } from '../data/raw/replacements';
import { retained2027, trades2027 } from '../data/squads';

export type Kind = 'A' | 'R' | 'T' | 'D' | 'X';
export interface Ev { season: number; kind: Kind; player: string; team: string; amount: number | null; base: number | null; nat: string | null; currency: 'USD' | 'INR'; usd?: number | null; usdBase?: number | null }
export type SeasonStatus = 'listed' | 'carried' | 'confirmed';
export interface SeasonPay {
  season: number; team: string; amount: number | null; currency: 'USD' | 'INR'; status: SeasonStatus; usd?: number | null; fx?: number;
  how: 'Auction' | 'Retained' | 'Trade' | 'Draft' | 'Icon' | 'Contract' | 'Replacement'; base?: number | null; note?: string;
}

const TEAM: Record<string, string> = {
  CSK: 'csk', MI: 'mi', RCB: 'rcb', KKR: 'kkr', RR: 'rr', SRH: 'srh', DC: 'dc', DD: 'dc', KXIP: 'pbks', PBKS: 'pbks',
  GT: 'gt', LSG: 'lsg', DCH: 'dch', KTK: 'ktk', PWI: 'pwi', RPS: 'rps', GL: 'gl',
};

// Spelling variants found across sources → one canonical name.
const ALIAS: Record<string, string> = {
  'mahendra singh dhoni': 'MS Dhoni', 'francois du plessis': 'Faf du Plessis', 'steve smith': 'Steven Smith',
  'varun chakravarthy': 'Varun Chakaravarthy', 'akshar patel': 'Axar Patel', 'mohammad shami': 'Mohammed Shami',
  'md shami': 'Mohammed Shami', 'rasikh dar': 'Rasikh Salam Dar', 'rasikh salam': 'Rasikh Salam Dar',
  'thissara perera': 'Thisara Perera', 'moisés henriques': 'Moises Henriques', 'iqbal abdullah': 'Iqbal Abdulla',
  'patrick cummins': 'Pat Cummins', 'm siddharth': 'Manimaran Siddharth', 'lungisani ngidi': 'Lungi Ngidi',
  'mujeeb zadran': 'Mujeeb Ur Rahman', 'dan christian': 'Daniel Christian', 'k gowtham': 'Krishnappa Gowtham',
  'r. p. singh': 'RP Singh', 'manoj tiwari': 'Manoj Tiwary', 'siddharth kaul': 'Siddarth Kaul', 'jean-paul duminy': 'JP Duminy',
  'syed khaleel ahmed': 'Khaleel Ahmed', 'srikar bharat': 'KS Bharat', 'r sai kishore': 'Sai Kishore', 'sai sudarshan': 'Sai Sudharsan',
  'mohammad siraj': 'Mohammed Siraj', 'noor ahmed': 'Noor Ahmad', 'digvesh singh': 'Digvesh Rathi', 'harnoor singh': 'Harnoor Singh Pannu',
  'vaibhav suryavanshi': 'Vaibhav Sooryavanshi', 'krains fultera': 'Krains Fuletra', 'sakib hassan': 'Sakib Hussain',
  'darcy short': "D'Arcy Short", 'yudhvir singh charak': 'Yudhvir Singh', 'vijaykumar vyshak': 'Vyshak Vijaykumar', 'mitchell owen': 'Mitch Owen', 'kumar kartikeya singh': 'Kumar Kartikeya', 'raj angad bawa': 'Raj Bawa', 'abhishek porel': 'Abishek Porel',
};
export const canon = (n: string) => ALIAS[n.trim().toLowerCase()] ?? n.trim();

const NAT: Record<string, string> = {
  India: 'IND', Australia: 'AUS', England: 'ENG', 'South Africa': 'SA', 'New Zealand': 'NZ', 'West Indies': 'WI', 'Sri Lanka': 'SL',
  Afghanistan: 'AFG', Bangladesh: 'BAN', Zimbabwe: 'ZIM', Pakistan: 'PAK', Ireland: 'IRE', Namibia: 'NAM', Nepal: 'NEP', Netherlands: 'NED',
  'Trinidad and Tobago': 'WI', Barbados: 'WI', Jamaica: 'WI', Guyana: 'WI',
};

const SRC: Record<number, string> = {
  2027: 'Wisden 2027 retention list; Business Today 2027 trade fees',
  2025: 'IPL 2025 retentions; CricTracker 2025 auction list', 2026: 'InsideSport 2026 retention fees; Wisden 2026 auction list',
};
export const sourceFor = (season: number, how?: string) => {
  if (season === 2026) return how === 'Auction' ? 'Wisden 2026 auction list' : how === 'Replacement' ? 'Reported replacement signing' : 'InsideSport 2026 retention fees';
  if (season === 2025) return how === 'Auction' ? 'CricTracker 2025 auction list' : 'IPL 2025 retention announcement';
  if (season === 2027) return how === 'Trade' ? 'Business Today 2027 trade fees' : 'Wisden 2027 retention list';
  return SRC[season] ?? `Wikipedia — ${season} IPL personnel changes`;
};

// 2008–2013 fees were set in US dollars. They are shown in rupees at the exchange rate used in
// contemporary auction reports for that year (₹ per US$), so every figure on the site is in ₹.
export const FX: Record<number, number> = { 2008: 40, 2009: 48.7, 2010: 46, 2011: 46, 2012: 49, 2013: 53.5 };
const toCr = (usd: number, season: number) => Math.round((usd * FX[season]) / 1e5) / 100;

function parse(season: number, block: string): Ev[] {
  const usd = season <= 2013;
  return block.trim().split('\n').filter(Boolean).map((line) => {
    const [kind, player, team, amount, base, nat] = line.split(';');
    const a = amount ? +amount : null, b = base ? +base : null;
    return { season, kind: kind as Kind, player: canon(player), team: TEAM[team] ?? team.toLowerCase(),
      amount: a != null && usd ? toCr(a, season) : a, base: b != null && usd ? toCr(b, season) : b,
      nat: nat ? NAT[nat] ?? null : null, currency: 'INR' as const, ...(usd ? { usd: a, usdBase: b } : {}) };
  });
}

const blocks: [number, string][] = [[2008, y2008], [2009, y2009], [2010, y2010], [2011, y2011], [2012, y2012], [2013, y2013], [2014, y2014], [2015, y2015], [2016, y2016], [2017, y2017], [2018, y2018], [2019, y2019], [2020, y2020], [2021, y2021], [2022, y2022], [2023, y2023], [2024, y2024], [2025, y2025], [2026, y2026], [2022, r2022], [2023, r2023], [2024, r2024], [2025, r2025]];
export const events: Ev[] = blocks.flatMap(([s, b]) => parse(s, b));

const MEGA = new Set([2011, 2014, 2018, 2022, 2025]);
// Released ahead of the 2023 mini-auction (Wikipedia, List of 2023 IPL personnel changes). 2023 has no
// complete squad list in our sources, so these releases end the 2022 contracts explicitly.
const RELEASED_2023 = new Set(`Dwayne Bravo,Chris Jordan,Robin Uthappa,Adam Milne,Bhagath Varma,Chezhian Harinishanth,KM Asif,Narayan Jagadeesan,KS Bharat,Mandeep Singh,Tim Seifert,Ashwin Hebbar,Jason Roy,Dominic Drakes,Gurkeerat Singh,Varun Aaron,Pat Cummins,Shivam Mavi,Sam Billings,Aaron Finch,Alex Hales,Ajinkya Rahane,Mohammad Nabi,Sheldon Jackson,Ashok Sharma,Chamika Karunaratne,Abhijeet Tomar,Baba Indrajith,Pratham Singh,Ramesh Kumar,Rasikh Salam Dar,Jason Holder,Manish Pandey,Dushmantha Chameera,Evin Lewis,Andrew Tye,Ankit Rajpoot,Shahbaz Nadeem,Kieron Pollard,Daniel Sams,Murugan Ashwin,Tymal Mills,Jaydev Unadkat,Riley Meredith,Fabian Allen,Mayank Markande,Sanjay Yadav,Basil Thampi,Anmolpreet Singh,Aryan Juyal,Rahul Buddhi,Mayank Agarwal,Odean Smith,Vaibhav Arora,Sandeep Sharma,Benny Howell,Ishan Porel,Ansh Patel,Prerak Mankad,Writtick Chatterjee,Nathan Coulter-Nile,James Neesham,Rassie van der Dussen,Daryl Mitchell,Karun Nair,Anunay Singh,Corbin Bosch,Shubham Garhwal,Tejas Baroka,Aneeshwar Gautam,Sherfane Rutherford,Chama Milind,Luvnith Sisodia,Kane Williamson,Nicholas Pooran,Romario Shepherd,Sean Abbott,Shreyas Gopal,Vishnu Vinod,Jagadeesha Suchith,Priyam Garg,Ravikumar Samarth,Saurabh Dubey,Shashank Singh,Sushant Mishra`.split(',').map(canon));
const COMPLETE = new Set([2024, 2026]); // seasons with a complete listed squad (retained + auction + trades)
const DEFUNCT_AFTER: Record<string, number> = { ktk: 2011, dch: 2012, pwi: 2013, rps: 2017, gl: 2017 };
const SUSPENDED: Record<string, number[]> = { csk: [2016, 2017], rr: [2016, 2017] };
const rank: Record<Kind, number> = { D: 1, X: 1.5, A: 2, T: 3, R: 4 };
const howOf = (k: Kind, s: number): SeasonPay['how'] => (k === 'A' ? 'Auction' : k === 'T' ? 'Trade' : k === 'D' ? 'Draft' : k === 'X' ? 'Replacement' : s === 2008 ? 'Icon' : 'Retained');

const byPlayer = new Map<string, Ev[]>();
for (const e of events) (byPlayer.get(e.player) ?? byPlayer.set(e.player, []).get(e.player)!).push(e);

const in2027 = new Map<string, string>();
Object.entries(retained2027).forEach(([t, list]) => list.forEach((p) => in2027.set(p, t)));

function timeline(name: string): SeasonPay[] {
  const evs = byPlayer.get(name) ?? [];
  const out: SeasonPay[] = [];
  let cur: SeasonPay | null = null;
  for (let s = 2008; s <= 2026; s++) {
    const here = evs.filter((e) => e.season === s).sort((a, b) => rank[a.kind] - rank[b.kind]);
    // contract expiry rules
    if (cur && (MEGA.has(s) || (DEFUNCT_AFTER[cur.team] && s > DEFUNCT_AFTER[cur.team]) || SUSPENDED[cur.team]?.includes(s) || COMPLETE.has(s))) cur = null;
    if (cur && s === 2014 && cur.usd != null) cur = null;
    if (cur && s === 2023 && RELEASED_2023.has(name)) cur = null;
    if (here.length) {
      const last = here[here.length - 1];
      const prevAmt = cur?.amount ?? out[out.length - 1]?.amount ?? null;
      const amount = last.amount ?? (last.kind === 'T' ? prevAmt : null);
      // 2026 mini-auction rule: an overseas buy's salary is capped at ₹18 Cr even when the bid is higher
      const capped = s === 2026 && last.kind === 'A' && amount != null && amount > 18;
      cur = { season: s, team: last.team, amount: capped ? 18 : amount, currency: last.currency, usd: last.usd ?? null, fx: last.usd != null ? FX[s] : undefined, status: 'listed', how: howOf(last.kind, s), base: last.base,
        note: capped ? `Winning bid ₹${amount} Cr; salary capped at ₹18 Cr (overseas mini-auction rule)` : last.kind === 'T' && last.amount == null ? 'Traded; fee assumed unchanged' : last.kind === 'X' ? (amount == null ? 'Replacement signing; fee not published' : 'Replacement signing') : undefined };
      out.push(cur);
    } else if (cur) {
      out.push({ ...cur, season: s, status: 'carried', how: 'Contract', base: undefined, note: undefined });
    }
  }
  // 2027: confirmed squads (retained / traded) keep their 2026 fee
  const t27 = in2027.get(name);
  const last = out[out.length - 1];
  if (t27 && last && last.season === 2026) {
    const traded = trades2027.find((t) => t.player === name);
    const fee = traded?.fee;
    out.push({ ...last, season: 2027, team: t27, amount: fee ?? last.amount, status: fee != null ? 'listed' : 'confirmed', how: traded ? 'Trade' : 'Retained', base: undefined,
      note: traded ? (fee != null ? `2027 trade fee (was ${fmtPay(last)})` : 'Traded for 2027; fee as at 2026 (revision not published)') : 'Retained for 2027 at 2026 fee' });
  }
  return out;
}

export const allNames = [...new Set([...byPlayer.keys(), ...in2027.keys()])];
const cache = new Map<string, SeasonPay[]>();
export const salaryHistory = (name: string) => cache.get(name) ?? (cache.set(name, timeline(name)), cache.get(name)!);
export const eventsFor = (name: string) => byPlayer.get(name) ?? [];
export const natFor = (name: string) => eventsFor(name).map((e) => e.nat).filter(Boolean).pop() ?? null;

export function currentPay(name: string): SeasonPay | null {
  const h = salaryHistory(name);
  return h.find((x) => x.season === 2027) ?? null;
}
export function lastPay(name: string): SeasonPay | null {
  const h = salaryHistory(name);
  return h[h.length - 1] ?? null;
}
// Latest auction sale (demand signal): price, base and year.
export function lastAuction(name: string) {
  return eventsFor(name).filter((e) => e.kind === 'A' && e.amount != null && e.currency === 'INR').pop() ?? null;
}
// Current stint at the 2027 team: first season of the run, and where he came from.
// Short gaps (≤ 2 seasons) with the same team are treated as continuous unless a complete
// squad list (2024, 2026) shows him absent — that means he was released and re-signed.
export function stint(name: string): { since: number | null; from: string | null; resigned: boolean } {
  const h = salaryHistory(name);
  const t = in2027.get(name);
  if (!t || !h.length) return { since: null, from: null, resigned: false };
  let i = h.length - 1;
  while (i > 0 && h[i - 1].team === t) {
    const gap = h[i].season - h[i - 1].season;
    const skipped = Array.from({ length: gap - 1 }, (_, k) => h[i - 1].season + k + 1);
    if (gap > 3 || skipped.some((y) => COMPLETE.has(y))) break;
    i--;
  }
  const prev = h[i - 1];
  return { since: h[i].season, from: prev?.team ?? null, resigned: !!prev && prev.team === t };
}
// Total IPL earnings in ₹ crore (INR seasons only) and USD (2008–13), counting listed + carried seasons.
export function earnings(name: string) {
  const h = salaryHistory(name);
  return {
    inr: h.filter((x) => x.currency === 'INR' && x.amount != null).reduce((a, b) => a + (b.amount ?? 0), 0),
    usd: h.filter((x) => x.currency === 'USD' && x.amount != null).reduce((a, b) => a + (b.amount ?? 0), 0),
  };
}

export const fmtPay = (p: { amount: number | null; currency: 'USD' | 'INR' }) =>
  p.amount == null ? 'Not disclosed' : p.currency === 'USD'
    ? (p.amount >= 1e6 ? `$${(p.amount / 1e6).toFixed(p.amount % 1e5 ? 2 : 1).replace(/\.0+$/, '')}M` : `$${Math.round(p.amount / 1000)}K`)
    : p.amount >= 1 ? `₹${p.amount.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr` : `₹${Math.round(p.amount * 100)} L`;
