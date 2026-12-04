// Batting, bowling and fielding coaches by season, 2008–2027. Head coaches come from teamHistory (seasons) and staff2027.
// Each line: role|name|from-to. A name is filled only for seasons a source names it, or where the same person is
// named in the seasons either side (continuous tenure). Seasons with no source are left blank on the site.
// Sources (all-team staff lists): Holdingwilley (2015), Sportskeeda/SoapCentral (2016, 2017 team pages), Sportskeeda (2019),
// The Cricket Lounge (2020), SportsGanga (2021), Wisden (2022, 2024), CricTracker (2023), OneIndia + Sportskeeda (2025),
// Lokmat Times + InsideSport (2026), Business Standard / Deccan Chronicle / CricTracker (2027 appointments),
// Wikipedia team-season pages and ESPNcricinfo appointment reports for 2012–2014 and 2018.
// 2008–2011: ESPNcricinfo (KKR 2008 staff), Sportskeeda (Delhi 2008, Deccan 2009 staff), Wisden (RCB 2011).
export type Role = 'bat' | 'bowl' | 'field';
const RAW: Record<string, string> = {
  csk: `bowl|Andy Bichel|2013-2015
field|Steve Rixon|2013-2015
bat|Michael Hussey|2018-2026
bowl|Lakshmipathy Balaji|2018-2022
bowl|Dwayne Bravo|2023-2024
bowl|Eric Simons (consultant)|2025-2025
bowl|Eric Simons, Sridharan Sriram|2026-2026
bowl|Mohit Sharma|2027-2027
field|Rajiv Kumar|2018-2026`,
  mi: `bat|Robin Singh|2012-2022
bat|Kieron Pollard|2023-2026
bat|Robin Uthappa|2027-2027
bowl|Shane Bond|2015-2023
bowl|Lasith Malinga|2024-2024
bowl|Lasith Malinga, Paras Mhambrey|2025-2026
bowl|Mitchell McClenaghan|2027-2027
field|Jonty Rhodes|2012-2017
field|James Pamment|2018-2025
field|Carl Hopkinson|2026-2026
field|T Dilip|2027-2027`,
  rcb: `bowl|Venkatesh Prasad|2011-2011
bat|Trent Woodhill|2015-2016
bat|Sridharan Sriram|2020-2024
bat|Dinesh Karthik|2025-2026
bowl|Allan Donald|2015-2016
bowl|Ashish Nehra|2018-2019
bowl|Adam Griffith|2020-2024
bowl|Omkar Salvi|2025-2026
field|Malolan Rangarajan|2021-2026`,
  kkr: `bowl|Andy Bichel|2008-2008
bat|WV Raman|2015-2015
bat|Abhishek Nayar|2021-2021
bowl|Wasim Akram|2012-2012
bowl|Wasim Akram|2014-2016
bowl|Lakshmipathy Balaji|2017-2017
bowl|Heath Streak|2019-2019
bowl|Kyle Mills, Carl Crowe|2020-2021
bowl|Bharat Arun|2022-2025
bowl|Tim Southee|2026-2026
field|Trevor Penney|2013-2013
field|James Foster|2020-2022
field|Ryan ten Doeschate|2023-2024
field|Dishant Yagnik|2026-2026`,
  rr: `bat|Amol Muzumdar|2019-2022
bat|Vikram Rathour|2026-2026
bowl|Steffan Jones, Sairaj Bahutule|2019-2019
bowl|Rob Cassell, Sairaj Bahutule|2020-2021
bowl|Lasith Malinga, Steffan Jones, Sairaj Bahutule|2022-2022
bowl|Lasith Malinga|2023-2023
bowl|Shane Bond|2024-2026
field|Dishant Yagnik|2019-2025`,
  srh: `bowl|Waqar Younis|2014-2015
bowl|Muttiah Muralitharan|2016-2021
bowl|Muttiah Muralitharan, Dale Steyn|2022-2024
bowl|Muttiah Muralitharan, James Franklin|2025-2025
bowl|Muttiah Muralitharan, Varun Aaron|2026-2026
bat|Brian Lara|2022-2022
bat|Hemang Badani|2024-2025
bat|Hariesh Jaikumar|2026-2026
field|Biju George|2020-2021
field|Hemang Badani|2022-2023
field|Ryan Cook|2024-2026`,
  dc: `bowl|Dennis Lillee|2008-2008
bowl|Eric Simons|2014-2015
bat|Sridharan Sriram, Pravin Amre|2016-2016
bowl|James Hopes|2018-2019
bowl|Ryan Harris, Samuel Badree|2020-2021
bowl|James Hopes|2022-2024
bowl|Munaf Patel|2025-2026
bat|Mohammad Kaif|2021-2021
bat|Pravin Amre|2022-2022
field|Subhadeep Ghosh|2018-2019
field|Biju George|2023-2025`,
  pbks: `bowl|Joe Dawes|2014-2016
field|R Sridhar|2014-2016
bat|J Arunkumar|2017-2017
bowl|Ryan Harris|2019-2019
field|Craig McMillan|2019-2019
bat|Wasim Jaffer|2020-2021
bowl|Charl Langeveldt|2020-2020
bowl|Damien Wright|2021-2023
field|Jonty Rhodes|2020-2021
bat|Julian Wood|2022-2023
bat|Wasim Jaffer|2024-2024
bowl|Charl Langeveldt, Sunil Joshi|2024-2024
field|Trevor Gonsalves|2024-2024
bowl|James Hopes, Sunil Joshi|2025-2025
bowl|James Hopes|2026-2026
bowl|Paras Mhambrey|2027-2027`,
  gt: `bat|Gary Kirsten|2022-2024
bat|Parthiv Patel|2025-2025
bat|Matthew Hayden|2026-2026
bowl|Aashish Kapoor (spin)|2022-2022`,
  lsg: `bowl|Andy Bichel|2022-2023
bowl|Morne Morkel, Pravin Tambe|2024-2024
bowl|Bharat Arun|2026-2026
bat|Matthew Mott|2026-2026
field|Richard Halsall|2022-2023
field|Jonty Rhodes|2024-2025
field|Abhay Sharma|2026-2026`,
  dch: `bowl|Vincent Barnes|2009-2009
field|Mike Young|2009-2009`,
};
export interface StaffCell { name: string | null; carried?: boolean }
const map: Record<string, Record<number, Partial<Record<Role, string>>>> = {};
for (const [t, s] of Object.entries(RAW)) for (const line of s.split('\n')) {
  const [role, name, span] = line.split('|'); const [a, b] = span.split('-').map(Number);
  for (let y = a; y <= b; y++) ((map[t] ??= {})[y] ??= {})[role as Role] = name;
}
/** Coach in a role for a season. 2027: unchanged head coach + no announced change → shown as carried over from 2026. */
export function coach(team: string, year: number, role: Role, headChanged: boolean): StaffCell {
  const v = map[team]?.[year]?.[role];
  if (v) return { name: v };
  if (year === 2027 && !headChanged) { const prev = map[team]?.[2026]?.[role]; if (prev) return { name: prev, carried: true }; }
  return { name: null };
}
