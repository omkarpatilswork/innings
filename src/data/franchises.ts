// Franchise identities. A franchise can carry several names over time (brand history).
// Defunct franchises are kept as separate records — never merged into a later team.

export interface BrandName { name: string; short: string; from: number; to: number | null }
export interface Franchise {
  id: string;            // stable id
  slug: string;
  name: string;          // current / final name
  short: string;
  city: string;
  venue: string;
  firstSeason: number;
  lastSeason: number | null;   // null = active
  seasons: number[];           // seasons actually played
  names: BrandName[];
  titles: number[];
  runnersUp: number[];
  color: string;         // brand accent, used only on the team's own pages
  ink: string;           // text colour on the accent
  logo?: string;         // self-hosted logo in public/logos (monogram only if the file fails to load)
  note?: string;
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LOGO = (code: string) => `/logos/${code.toLowerCase()}.png`;

export const franchises: Franchise[] = [
  { id: 'mi', slug: 'mumbai-indians', name: 'Mumbai Indians', short: 'MI', city: 'Mumbai', venue: 'Wankhede Stadium',
    firstSeason: 2008, lastSeason: null, seasons: range(2008, 2026),
    names: [{ name: 'Mumbai Indians', short: 'MI', from: 2008, to: null }],
    titles: [2013, 2015, 2017, 2019, 2020], runnersUp: [2010],
    color: '#004BA0', ink: '#FFFFFF', logo: LOGO('MI') },
  { id: 'csk', slug: 'chennai-super-kings', name: 'Chennai Super Kings', short: 'CSK', city: 'Chennai', venue: 'M. A. Chidambaram Stadium',
    firstSeason: 2008, lastSeason: null, seasons: [...range(2008, 2015), ...range(2018, 2026)],
    names: [{ name: 'Chennai Super Kings', short: 'CSK', from: 2008, to: null }],
    titles: [2010, 2011, 2018, 2021, 2023], runnersUp: [2008, 2012, 2013, 2015, 2019],
    color: '#F2C200', ink: '#1A1A17', logo: LOGO('CSK'), note: 'Suspended for the 2016 and 2017 seasons.' },
  { id: 'rcb', slug: 'royal-challengers-bengaluru', name: 'Royal Challengers Bengaluru', short: 'RCB', city: 'Bengaluru', venue: 'M. Chinnaswamy Stadium',
    firstSeason: 2008, lastSeason: null, seasons: range(2008, 2026),
    names: [{ name: 'Royal Challengers Bangalore', short: 'RCB', from: 2008, to: 2023 }, { name: 'Royal Challengers Bengaluru', short: 'RCB', from: 2024, to: null }],
    titles: [2025, 2026], runnersUp: [2009, 2011, 2016],
    color: '#C8102E', ink: '#FFFFFF', logo: LOGO('RCB') },
  { id: 'kkr', slug: 'kolkata-knight-riders', name: 'Kolkata Knight Riders', short: 'KKR', city: 'Kolkata', venue: 'Eden Gardens',
    firstSeason: 2008, lastSeason: null, seasons: range(2008, 2026),
    names: [{ name: 'Kolkata Knight Riders', short: 'KKR', from: 2008, to: null }],
    titles: [2012, 2014, 2024], runnersUp: [2021],
    color: '#3A225D', ink: '#FFFFFF', logo: LOGO('KKR') },
  { id: 'rr', slug: 'rajasthan-royals', name: 'Rajasthan Royals', short: 'RR', city: 'Jaipur', venue: 'Sawai Mansingh Stadium',
    firstSeason: 2008, lastSeason: null, seasons: [...range(2008, 2015), ...range(2018, 2026)],
    names: [{ name: 'Rajasthan Royals', short: 'RR', from: 2008, to: null }],
    titles: [2008], runnersUp: [2022],
    color: '#E4007C', ink: '#FFFFFF', logo: LOGO('RR'), note: 'Suspended for the 2016 and 2017 seasons.' },
  { id: 'srh', slug: 'sunrisers-hyderabad', name: 'Sunrisers Hyderabad', short: 'SRH', city: 'Hyderabad', venue: 'Rajiv Gandhi International Stadium',
    firstSeason: 2013, lastSeason: null, seasons: range(2013, 2026),
    names: [{ name: 'Sunrisers Hyderabad', short: 'SRH', from: 2013, to: null }],
    titles: [2016], runnersUp: [2018, 2024],
    color: '#EE7429', ink: '#1A1A17', logo: LOGO('SRH'), note: 'A new franchise from 2013 — not a continuation of Deccan Chargers.' },
  { id: 'dc', slug: 'delhi-capitals', name: 'Delhi Capitals', short: 'DC', city: 'Delhi', venue: 'Arun Jaitley Stadium',
    firstSeason: 2008, lastSeason: null, seasons: range(2008, 2026),
    names: [{ name: 'Delhi Daredevils', short: 'DD', from: 2008, to: 2018 }, { name: 'Delhi Capitals', short: 'DC', from: 2019, to: null }],
    titles: [], runnersUp: [2020],
    color: '#17479E', ink: '#FFFFFF', logo: '/logos/dc.png' },
  { id: 'pbks', slug: 'punjab-kings', name: 'Punjab Kings', short: 'PBKS', city: 'Mullanpur', venue: 'Maharaja Yadavindra Singh International Cricket Stadium',
    firstSeason: 2008, lastSeason: null, seasons: range(2008, 2026),
    names: [{ name: 'Kings XI Punjab', short: 'KXIP', from: 2008, to: 2020 }, { name: 'Punjab Kings', short: 'PBKS', from: 2021, to: null }],
    titles: [], runnersUp: [2014, 2025],
    color: '#D71920', ink: '#FFFFFF', logo: LOGO('PBKS') },
  { id: 'gt', slug: 'gujarat-titans', name: 'Gujarat Titans', short: 'GT', city: 'Ahmedabad', venue: 'Narendra Modi Stadium',
    firstSeason: 2022, lastSeason: null, seasons: range(2022, 2026),
    names: [{ name: 'Gujarat Titans', short: 'GT', from: 2022, to: null }],
    titles: [2022], runnersUp: [2023, 2026],
    color: '#1B2133', ink: '#FFFFFF', logo: LOGO('GT'), note: 'Unrelated to Gujarat Lions (2016–17).' },
  { id: 'lsg', slug: 'lucknow-super-giants', name: 'Lucknow Super Giants', short: 'LSG', city: 'Lucknow', venue: 'Ekana Cricket Stadium',
    firstSeason: 2022, lastSeason: null, seasons: range(2022, 2026),
    names: [{ name: 'Lucknow Super Giants', short: 'LSG', from: 2022, to: null }],
    titles: [], runnersUp: [],
    color: '#0057A8', ink: '#FFFFFF', logo: LOGO('LSG') },
  // ── Defunct ────────────────────────────────────────────────────────────
  { id: 'dch', slug: 'deccan-chargers', name: 'Deccan Chargers', short: 'DCH', city: 'Hyderabad', venue: 'Rajiv Gandhi International Stadium',
    firstSeason: 2008, lastSeason: 2012, seasons: range(2008, 2012),
    names: [{ name: 'Deccan Chargers', short: 'DCH', from: 2008, to: 2012 }],
    titles: [2009], runnersUp: [], color: '#1D3C7A', ink: '#FFFFFF', logo: '/logos/dch.png', note: 'Terminated in 2012. Sunrisers Hyderabad is a separate franchise.' },
  { id: 'ktk', slug: 'kochi-tuskers-kerala', name: 'Kochi Tuskers Kerala', short: 'KTK', city: 'Kochi', venue: 'Jawaharlal Nehru Stadium, Kochi',
    firstSeason: 2011, lastSeason: 2011, seasons: [2011],
    names: [{ name: 'Kochi Tuskers Kerala', short: 'KTK', from: 2011, to: 2011 }],
    titles: [], runnersUp: [], color: '#E3631B', ink: '#FFFFFF', logo: '/logos/ktk.png', note: 'Terminated after one season.' },
  { id: 'pwi', slug: 'pune-warriors-india', name: 'Pune Warriors India', short: 'PWI', city: 'Pune', venue: 'Maharashtra Cricket Association Stadium',
    firstSeason: 2011, lastSeason: 2013, seasons: range(2011, 2013),
    names: [{ name: 'Pune Warriors India', short: 'PWI', from: 2011, to: 2013 }],
    titles: [], runnersUp: [], color: '#2F8FD8', ink: '#FFFFFF', logo: '/logos/pwi.png', note: 'Withdrew after 2013. Unrelated to Rising Pune Supergiant.' },
  { id: 'rps', slug: 'rising-pune-supergiant', name: 'Rising Pune Supergiant', short: 'RPS', city: 'Pune', venue: 'Maharashtra Cricket Association Stadium',
    firstSeason: 2016, lastSeason: 2017, seasons: [2016, 2017],
    names: [{ name: 'Rising Pune Supergiants', short: 'RPS', from: 2016, to: 2016 }, { name: 'Rising Pune Supergiant', short: 'RPS', from: 2017, to: 2017 }],
    titles: [], runnersUp: [2017], color: '#5B2A86', ink: '#FFFFFF', logo: '/logos/rps.png', note: 'Two-season replacement team during the CSK/RR suspension.' },
  { id: 'gl', slug: 'gujarat-lions', name: 'Gujarat Lions', short: 'GL', city: 'Rajkot', venue: 'Saurashtra Cricket Association Stadium',
    firstSeason: 2016, lastSeason: 2017, seasons: [2016, 2017],
    names: [{ name: 'Gujarat Lions', short: 'GL', from: 2016, to: 2017 }],
    titles: [], runnersUp: [], color: '#E04F16', ink: '#FFFFFF', logo: '/logos/gl.png', note: 'Two-season replacement team. Unrelated to Gujarat Titans.' },
];

export const byId = Object.fromEntries(franchises.map((f) => [f.id, f])) as Record<string, Franchise>;
export const active = franchises.filter((f) => f.lastSeason === null);
// Title ranking: most titles first; ties keep list order, so Mumbai Indians lead Chennai Super Kings.
export const byTitles = <T extends { titles: number[] }>(list: T[]) => [...list].sort((x, y) => y.titles.length - x.titles.length);
export const defunct = franchises.filter((f) => f.lastSeason !== null);

// Name a franchise carried in a given season (keeps historical names intact).
export function nameIn(f: Franchise, season: number): BrandName {
  return f.names.find((n) => season >= n.from && (n.to === null || season <= n.to)) ?? f.names[f.names.length - 1];
}

// Aliases used by search and by stat-table team codes from sources.
export const teamCodeAlias: Record<string, string> = {
  CSK: 'csk', MI: 'mi', RCB: 'rcb', KKR: 'kkr', RR: 'rr', SRH: 'srh', DC: 'dc', DD: 'dc', PBKS: 'pbks', KXIP: 'pbks',
  GT: 'gt', LSG: 'lsg', DEC: 'dch', DCH: 'dch', KOCHI: 'ktk', KTK: 'ktk', PWI: 'pwi', RPS: 'rps', GL: 'gl',
};
