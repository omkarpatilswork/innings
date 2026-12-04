// Franchise history: season finishes, captains, coaches, kits, captaincy records, shirt numbers and
// per-season team leaders. Sources: Wikipedia franchise pages (season-by-season tables, captaincy records,
// kit tables, current squads), "List of IPL seasons and results" (final standings), Wikipedia team-season
// pages (coach, captain, leaders), InsideSport team pages. Fields marked `c: true` were compiled from
// season reports and are not yet cross-checked against a second source.

export type Res = 'C' | 'RU' | 'PO' | 'SF' | 'L' | 'SUS';
export interface SeasonRow { year: number; rank: number | null; res: Res; league: number | null; captains: string[]; coach: string }

// year|final rank|result|league-stage position|captains (comma)|head coach
const T: Record<string, string> = {
  csk: `2008|2|RU|3|MS Dhoni|Kepler Wessels
2009||SF|2|MS Dhoni|Stephen Fleming
2010|1|C|3|MS Dhoni|Stephen Fleming
2011|1|C|2|MS Dhoni|Stephen Fleming
2012|2|RU|4|MS Dhoni|Stephen Fleming
2013|2|RU|2|MS Dhoni|Stephen Fleming
2014|3|PO|3|MS Dhoni|Stephen Fleming
2015|2|RU|1|MS Dhoni|Stephen Fleming
2016||SUS|||
2017||SUS|||
2018|1|C|2|MS Dhoni|Stephen Fleming
2019|2|RU|2|MS Dhoni|Stephen Fleming
2020|7|L|7|MS Dhoni|Stephen Fleming
2021|1|C|2|MS Dhoni|Stephen Fleming
2022|9|L|9|Ravindra Jadeja,MS Dhoni|Stephen Fleming
2023|1|C|2|MS Dhoni|Stephen Fleming
2024|5|L|5|Ruturaj Gaikwad|Stephen Fleming
2025|10|L|10|Ruturaj Gaikwad,MS Dhoni|Stephen Fleming
2026|8|L|8|Ruturaj Gaikwad|Stephen Fleming`,
  mi: `2008|5|L|5|Sachin Tendulkar,Harbhajan Singh|Lalchand Rajput
2009|7|L|7|Sachin Tendulkar|Shaun Pollock
2010|2|RU|1|Sachin Tendulkar|Robin Singh
2011|3|PO|3|Sachin Tendulkar|Robin Singh
2012|4|PO|3|Harbhajan Singh|Robin Singh
2013|1|C|2|Ricky Ponting,Rohit Sharma|John Wright
2014|4|PO|4|Rohit Sharma|John Wright
2015|1|C|2|Rohit Sharma|Ricky Ponting
2016|5|L|5|Rohit Sharma|Ricky Ponting
2017|1|C|1|Rohit Sharma|Mahela Jayawardene
2018|5|L|5|Rohit Sharma|Mahela Jayawardene
2019|1|C|1|Rohit Sharma|Mahela Jayawardene
2020|1|C|1|Rohit Sharma|Mahela Jayawardene
2021|5|L|5|Rohit Sharma|Mahela Jayawardene
2022|10|L|10|Rohit Sharma|Mahela Jayawardene
2023|3|PO|4|Rohit Sharma|Mark Boucher
2024|10|L|10|Hardik Pandya|Mark Boucher
2025|3|PO|4|Hardik Pandya|Mahela Jayawardene
2026|9|L|9|Hardik Pandya|Mahela Jayawardene`,
  rcb: `2008|7|L|7|Rahul Dravid|Venkatesh Prasad
2009|2|RU|3|Kevin Pietersen,Anil Kumble|Ray Jennings
2010|3|SF|4|Anil Kumble|Ray Jennings
2011|2|RU|1|Daniel Vettori|Ray Jennings
2012|5|L|5|Daniel Vettori|Ray Jennings
2013|5|L|5|Virat Kohli|Ray Jennings
2014|7|L|7|Virat Kohli|Daniel Vettori
2015|3|PO|3|Virat Kohli|Daniel Vettori
2016|2|RU|2|Virat Kohli|Daniel Vettori
2017|8|L|8|Virat Kohli|Daniel Vettori
2018|6|L|6|Virat Kohli|Daniel Vettori
2019|8|L|8|Virat Kohli|Gary Kirsten
2020|4|PO|4|Virat Kohli|Simon Katich
2021|4|PO|3|Virat Kohli|Mike Hesson
2022|3|PO|4|Faf du Plessis|Sanjay Bangar
2023|6|L|6|Faf du Plessis,Virat Kohli|Sanjay Bangar
2024|4|PO|4|Faf du Plessis|Andy Flower
2025|1|C|2|Rajat Patidar,Jitesh Sharma|Andy Flower
2026|1|C|1|Rajat Patidar|Andy Flower`,
  kkr: `2008|6|L|6|Sourav Ganguly|John Buchanan
2009|8|L|8|Brendon McCullum|John Buchanan
2010|6|L|6|Sourav Ganguly|Dav Whatmore
2011|4|PO|4|Gautam Gambhir|Dav Whatmore
2012|1|C|2|Gautam Gambhir|Trevor Bayliss
2013|7|L|7|Gautam Gambhir|Trevor Bayliss
2014|1|C|2|Gautam Gambhir|Trevor Bayliss
2015|5|L|5|Gautam Gambhir|Trevor Bayliss
2016|4|PO|4|Gautam Gambhir|Jacques Kallis
2017|3|PO|3|Gautam Gambhir|Jacques Kallis
2018|3|PO|3|Dinesh Karthik|Jacques Kallis
2019|5|L|5|Dinesh Karthik|Jacques Kallis
2020|5|L|5|Dinesh Karthik,Eoin Morgan|Brendon McCullum
2021|2|RU|4|Eoin Morgan|Brendon McCullum
2022|7|L|7|Shreyas Iyer|Brendon McCullum
2023|7|L|7|Nitish Rana|Chandrakant Pandit
2024|1|C|1|Shreyas Iyer|Chandrakant Pandit
2025|8|L|8|Ajinkya Rahane|Chandrakant Pandit
2026|7|L|7|Ajinkya Rahane|Abhishek Nayar`,
  rr: `2008|1|C|1|Shane Warne|Shane Warne
2009|6|L|6|Shane Warne|Shane Warne
2010|7|L|7|Shane Warne|Shane Warne
2011|6|L|6|Shane Warne|Monty Desai
2012|7|L|7|Rahul Dravid|Monty Desai
2013|3|PO|3|Rahul Dravid|Paddy Upton
2014|5|L|5|Shane Watson|Paddy Upton
2015|4|PO|4|Shane Watson,Steven Smith|Paddy Upton
2016||SUS|||
2017||SUS|||
2018|4|PO|4|Ajinkya Rahane|Paddy Upton
2019|7|L|7|Ajinkya Rahane,Steven Smith|Paddy Upton
2020|8|L|8|Steven Smith|Andrew McDonald
2021|7|L|7|Sanju Samson|Kumar Sangakkara
2022|2|RU|2|Sanju Samson|Kumar Sangakkara
2023|5|L|5|Sanju Samson|Kumar Sangakkara
2024|3|PO|3|Sanju Samson|Kumar Sangakkara
2025|9|L|9|Sanju Samson,Riyan Parag|Rahul Dravid
2026|3|PO|4|Riyan Parag|Kumar Sangakkara`,
  srh: `2013|4|PO|4|Kumar Sangakkara,Cameron White|Tom Moody
2014|6|L|6|Shikhar Dhawan,Daren Sammy|Tom Moody
2015|6|L|6|David Warner|Tom Moody
2016|1|C|3|David Warner|Tom Moody
2017|4|PO|3|David Warner|Tom Moody
2018|2|RU|1|Kane Williamson|Tom Moody
2019|4|PO|4|Kane Williamson,Bhuvneshwar Kumar|Tom Moody
2020|3|PO|3|David Warner|Trevor Bayliss
2021|8|L|8|David Warner,Kane Williamson|Trevor Bayliss
2022|8|L|8|Kane Williamson,Bhuvneshwar Kumar|Tom Moody
2023|10|L|10|Aiden Markram|Brian Lara
2024|2|RU|2|Pat Cummins|Daniel Vettori
2025|6|L|6|Pat Cummins|Daniel Vettori
2026|4|PO|3|Ishan Kishan,Pat Cummins|Daniel Vettori`,
  dc: `2008||SF|4|Virender Sehwag|Greg Shipperd
2009||SF|1|Virender Sehwag|Greg Shipperd
2010|5|L|5|Virender Sehwag,Gautam Gambhir|Greg Shipperd
2011|10|L|10|Virender Sehwag|Greg Shipperd
2012|3|PO|1|Virender Sehwag,Mahela Jayawardene|Eric Simons
2013|9|L|9|Mahela Jayawardene,David Warner|Eric Simons
2014|8|L|8|Kevin Pietersen|Gary Kirsten
2015|7|L|7|JP Duminy|Gary Kirsten
2016|6|L|6|Zaheer Khan|Paddy Upton
2017|6|L|6|Zaheer Khan,Karun Nair|Paddy Upton
2018|8|L|8|Gautam Gambhir,Shreyas Iyer|Ricky Ponting
2019|3|PO|3|Shreyas Iyer|Ricky Ponting
2020|2|RU|2|Shreyas Iyer|Ricky Ponting
2021|3|PO|1|Rishabh Pant|Ricky Ponting
2022|5|L|5|Rishabh Pant|Ricky Ponting
2023|9|L|9|David Warner|Ricky Ponting
2024|6|L|6|Rishabh Pant,Axar Patel|Ricky Ponting
2025|5|L|5|Axar Patel|Hemang Badani
2026|6|L|6|Axar Patel|Hemang Badani`,
  pbks: `2008||SF|2|Yuvraj Singh|Tom Moody
2009|5|L|5|Yuvraj Singh|Tom Moody
2010|8|L|8|Kumar Sangakkara,Mahela Jayawardene|Tom Moody
2011|5|L|5|Adam Gilchrist|Michael Bevan
2012|6|L|6|Adam Gilchrist,David Hussey|Adam Gilchrist
2013|6|L|6|Adam Gilchrist,David Hussey|Darren Lehmann
2014|2|RU|1|George Bailey|Sanjay Bangar
2015|8|L|8|George Bailey,Virender Sehwag|Sanjay Bangar
2016|8|L|8|David Miller,Murali Vijay|Sanjay Bangar
2017|5|L|5|Glenn Maxwell|Virender Sehwag
2018|7|L|7|Ravichandran Ashwin|Brad Hodge
2019|6|L|6|Ravichandran Ashwin|Mike Hesson
2020|6|L|6|KL Rahul|Anil Kumble
2021|6|L|6|KL Rahul,Mayank Agarwal|Anil Kumble
2022|6|L|6|Mayank Agarwal|Anil Kumble
2023|8|L|8|Shikhar Dhawan,Sam Curran|Trevor Bayliss
2024|9|L|9|Shikhar Dhawan,Sam Curran,Jitesh Sharma|Trevor Bayliss
2025|2|RU|1|Shreyas Iyer|Ricky Ponting
2026|5|L|5|Shreyas Iyer|Ricky Ponting`,
  gt: `2022|1|C|1|Hardik Pandya,Rashid Khan|Ashish Nehra
2023|2|RU|1|Hardik Pandya|Ashish Nehra
2024|8|L|8|Shubman Gill|Ashish Nehra
2025|4|PO|3|Shubman Gill|Ashish Nehra
2026|2|RU|2|Shubman Gill|Ashish Nehra`,
  lsg: `2022|4|PO|3|KL Rahul|Andy Flower
2023|4|PO|3|KL Rahul,Krunal Pandya|Andy Flower
2024|7|L|7|KL Rahul,Nicholas Pooran|Justin Langer
2025|7|L|7|Rishabh Pant|Justin Langer
2026|10|L|10|Rishabh Pant|Justin Langer`,
  dch: `2008|8|L|8|VVS Laxman,Adam Gilchrist|Robin Singh
2009|1|C|4|Adam Gilchrist|Darren Lehmann
2010|4|SF|4|Adam Gilchrist|Darren Lehmann
2011|7|L|7|Kumar Sangakkara|Darren Lehmann
2012|8|L|8|Kumar Sangakkara,Cameron White|Darren Lehmann`,
  ktk: `2011|8|L|8|Mahela Jayawardene|Geoff Lawson`,
  pwi: `2011|9|L|9|Yuvraj Singh|Geoff Marsh
2012|9|L|9|Sourav Ganguly|
2013|8|L|8|Aaron Finch,Angelo Mathews|`,
  rps: `2016|7|L|7|MS Dhoni|Stephen Fleming
2017|2|RU|2|Steven Smith|Stephen Fleming`,
  gl: `2016|3|PO|1|Suresh Raina|Brad Hodge
2017|7|L|7|Suresh Raina|Brad Hodge`,
};

export const history: Record<string, SeasonRow[]> = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.split('\n').map((l) => {
  const [y, r, res, lg, caps, coach] = l.split('|');
  return { year: +y, rank: r ? +r : null, res: res as Res, league: lg ? +lg : null, captains: caps ? caps.split(',') : [], coach: coach ?? '' };
})]));
export const rowFor = (team: string, year: number) => history[team]?.find((r) => r.year === year);

export const resLabel = (r: SeasonRow) => ({
  C: 'Champions', RU: 'Runners-up', SF: r.year === 2010 && r.rank === 3 ? 'Semi-final · won 3rd-place play-off' : 'Semi-final',
  PO: r.rank === 3 ? 'Playoffs · Qualifier 2' : 'Playoffs · Eliminator', L: 'League stage', SUS: 'Suspended',
}[r.res]);
const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
export const ordinal = ord;

// 2027 staff as listed on Wikipedia franchise pages (Nov 2026). null = not yet named.
export const staff2027: Record<string, { captain: string | null; coach: string }> = {
  csk: { captain: 'Ruturaj Gaikwad', coach: 'Zaheer Khan' }, mi: { captain: 'Rohit Sharma', coach: 'Kieron Pollard' },
  rcb: { captain: 'Rajat Patidar', coach: 'Andy Flower' }, kkr: { captain: null, coach: 'Abhishek Nayar' },
  rr: { captain: 'Riyan Parag', coach: 'Kumar Sangakkara' }, srh: { captain: 'Pat Cummins', coach: 'Daniel Vettori' },
  dc: { captain: 'Axar Patel', coach: 'Sourav Ganguly' }, pbks: { captain: 'Shreyas Iyer', coach: 'Ricky Ponting' },
  gt: { captain: 'Shubman Gill', coach: 'Ashish Nehra' }, lsg: { captain: null, coach: 'Justin Langer' },
};

// Kit supplier and front-of-shirt sponsor by period (Wikipedia kit tables; "" = not stated in the source).
export interface Kit { period: string; supplier: string; sponsor: string }
const K = (s: string): Kit[] => s.trim().split('\n').map((l) => { const [period, supplier, sponsor] = l.split('|'); return { period, supplier, sponsor }; });
export const kits: Record<string, Kit[]> = {
  csk: K(`2008–2015|Reebok|Aircel
2015–2016|Spartan|Aircel
2018–2021|Seven|Muthoot Group
2021–2022|Seven|Myntra
2022–2024|Seven|Eurogrip Tyres
2024–2025|PlayR|Eurogrip Tyres
2025–present|PlayR|Etihad Airways`),
  mi: K(`2008–2009|Adidas|
2009–2010|Adidas|Idea
2010–2011|Adidas|Videocon
2011–2012|Adidas|Hero Honda
2012–2013|Adidas|Hero
2013–2014|Adidas|Videocon d2h
2014–2015||Jet Airways
2015–2018||Performax
2018–2019||Samsung
2019–2021||Colors TV
2021–2022||DHL
2022–2024||Slice
2024–2025|Skechers|
2025–present||Lauritz Knudsen`),
  rcb: K(`2008–2011|Reebok|Royal Challenge
2011–2014|Reebok|McDowell's No.1
2014–2015|Reebok|Huawei
2015–2016|Adidas|Huawei
2016–2017|Zeven|Hero Cycles
2017–2018|Zeven|Gionee
2018–2019|Zeven|Eros Now
2019–2020|Zeven|Wrogn
2020–2021|Wrogn|Muthoot Fincorp
2021–2023|Puma|Muthoot Fincorp
2023–2026|Puma|Qatar Airways
2026–present|Puma|Nothing`),
  kkr: K(`2008|Reebok|Nokia
2009|Reebok|StarPlus
2010|Reebok|XXX Energy Drink
2011|Reebok|Matrix
2014|U.S. Polo Assn.|Sansui
2015|U.S. Polo Assn.|Gionee
2017||Jio
2018–2019||Nokia
2020||MPL
2021|Wrogn|Unacademy
2022||WinZO
2023||MyFab11
2024||Dream11
2025||SIX5SIX
2026–present||Vida`),
  rr: K(`2008–2009|Reebok|Bajaj Allianz
2009–2011|Puma|UltraTech Cement
2018–2019|TYKA|JK Lakshmi Cement
2019–2020|Alcis|Surya LED
2020–2021||TV9 Bharatvarsh
2021–2022||Expo 2020
2022–2023||Happilo
2023–2026||Luminous
2026–present||Vany`),
  srh: K(`2013–2014|Puma|MakeMyTrip
2014–2015||TYKA
2015–2016||Red FM
2016–2017||UltraTech Cement
2017–2019||Red FM
2019–2020||Coolwinks
2020–2021||JK Lakshmi Cement
2022–2023|Wrogn|Cars24
2023–2024||FanCraze
2024–2025||Dream11
2026–present||Shree Cement`),
  pbks: K(`2008–2009|Provogue|Spice
2009–2010|Reebok|Fly Emirates
2010–2011||Mountain Dew
2011–2012||Pearls
2012–2013|U.S. Polo Assn.|Videocon d2h
2013–2014|TYKA Sports|NVD Solar
2014–2015|Tata Prima|Arise
2015–2016||Manforce
2016–2017||Idea
2017–2018||Hero Cycles
2018–2019|T10 Sports|Kent RO
2019–2020||Aaj Tak
2020–2021||EbixCash
2021–2024||BKT
2024–2025||SIX5SIX
2026–present||SIX5SIX`),
  gt: K(`2022–2024|EM|Ather
2024–2025||Dream11
2026–present||Birla Estates`),
  lsg: K(`2022–2023|T10 Sports|My11Circle
2023–2024|Alcis|Shyam Steel
2024–2025|SIX5SIX|BKT
2025–2026|UYP|Dream11
2026–present||JK Super Cement`),
  dc: K(`2008–2010|Adidas|Hero Honda
2011–2013|Adidas|
2019|Sqad Gear|
2020|Sqad Gear|JSW
2021–2022|Wrogn|JSW
2023||JSW
2024–present|Puma|Hero FinCorp`),
};

// Captaincy records at the franchise (IPL only). Wikipedia franchise pages, Nov 2026.
export interface CapRec { player: string; span: string; m: number; w: number; l: number; t: number | null; nr: number | null }
const C = (s: string): CapRec[] => s.trim().split('\n').map((l) => { const [player, span, m, w, lo, t, nr] = l.split('|'); return { player, span, m: +m, w: +w, l: +lo, t: t === '' ? null : +t, nr: nr === '' ? null : +nr }; });
export const captaincy: Record<string, CapRec[]> = {
  csk: C(`MS Dhoni|2008–2025|244|145|96|1|0
Ruturaj Gaikwad|2024–present|33|14|19|0|0
Ravindra Jadeja|2022|8|2|6|0|0
Suresh Raina|2010–2019|6|2|3|1|0`),
  mi: C(`Rohit Sharma|2013–2023|163|91|68|4|0
Sachin Tendulkar|2008–2011|55|32|23|0|0
Hardik Pandya|2024–2026|39|15|24|0|0
Harbhajan Singh|2008–2012|30|14|14|0|2
Kieron Pollard|2014–2021|9|5|4|0|0
Ricky Ponting|2013|6|3|3|0|0
Suryakumar Yadav|2023–2026|5|2|3|0|0
Shaun Pollock|2008|4|3|1|0|0
Dwayne Bravo|2010|1|0|1|0|0
Jasprit Bumrah|2026|1|1|0|0|0`),
  rcb: C(`Virat Kohli|2013–2021|143|66|70|3|
Faf du Plessis|2022–2024|42|21|21|0|
Anil Kumble|2009–2010|35|19|16|0|
Daniel Vettori|2011–2012|28|15|13|0|
Rajat Patidar|2025–present|28|20|8|0|
Rahul Dravid|2008|14|4|10|0|
Kevin Pietersen|2009|6|2|4|0|
Shane Watson|2017|3|1|2|0|
Jitesh Sharma|2025–2026|3|2|1|0|`),
  kkr: C(`Gautam Gambhir|2011–2017|122|69|59|1|1
Dinesh Karthik|2018–2020|37|19|17|1|0
Shreyas Iyer|2022–2024|30|17|11|0|2
Sourav Ganguly|2008–2010|27|13|14|1|0
Eoin Morgan|2020–2021|24|11|12|1|0
Nitish Rana|2023|14|6|8|0|0
Brendon McCullum|2009|13|3|9|1|0
Ajinkya Rahane|2025–2026|10|4|5|0|1`),
  rr: C(`Sanju Samson|2021–2025|67|33|32|0|1
Shane Warne|2008–2011|56|31|24|1|0
Rahul Dravid|2012–2013|40|23|17|0|0
Steven Smith|2014–2020|27|15|11|0|1
Ajinkya Rahane|2018–2019|24|9|15|0|0
Shane Watson|2014–2015|21|7|11|2|1
Riyan Parag|2025–present|19|8|11|0|0
Yashasvi Jaiswal|2026|2|1|1|0|0`),
  srh: C(`David Warner|2015–2021|68|35|30|2|1
Kane Williamson|2018–2022|46|22|23|1|0
Pat Cummins|2024–present|38|21|15|0|2
Shikhar Dhawan|2013–2014|17|7|9|0|1
Aiden Markram|2023|13|4|9|0|0
Kumar Sangakkara|2013|9|4|4|1|0
Bhuvneshwar Kumar|2018–2023|8|2|6|0|0
Cameron White|2013|8|5|3|0|0
Ishan Kishan|2026|7|4|3|0|0
Daren Sammy|2014|4|2|2|0|0
Manish Pandey|2021|1|0|1|0|0`),
  dc: C(`Virender Sehwag|2008–2012|52|28|24|0|0
Rishabh Pant|2021–2024|43|23|20||
Shreyas Iyer|2018–2021|41|23|18||
Gautam Gambhir|2009–2018|25|12|13||
Axar Patel|2024–present|24|9|13|1|1
Zaheer Khan|2016–2017|23|10|13|0|
Mahela Jayawardene|2012–2013|18|6|11|1|0
David Warner|2013–2023|16|5|11|0|
JP Duminy|2015–2016|16|6|9|1|
Kevin Pietersen|2014|11|1|10||`),
  pbks: C(`Adam Gilchrist|2011–2013|34|17|17|0|0
George Bailey|2014–2015|30|14|16|0|0
Yuvraj Singh|2008–2009|29|17|12|0|0
Ravichandran Ashwin|2018–2019|28|12|16|0|0
KL Rahul|2020–2021|27|10|15|2|0
Shikhar Dhawan|2022–2024|17|6|11|0|0
Shreyas Iyer|2025–present|17|10|5|0|1
Glenn Maxwell|2017|14|7|7|0|0
Mayank Agarwal|2021–2022|14|7|7|0|0
Kumar Sangakkara|2010|13|3|9|1|0
David Hussey|2012–2013|12|6|6|0|0
Sam Curran|2023–2024|11|5|6|0|0`),
  gt: C(`Shubman Gill|2024–present|43|24|19|0|0
Hardik Pandya|2022–2023|31|22|9|0|0
Rashid Khan|2022|3|1|2|0|0`),
  lsg: C(`KL Rahul|2022–2024|37|20|17|0|0
Rishabh Pant|2025–2026|17|8|9|0|0
Krunal Pandya|2023|6|3|2|0|1
Nicholas Pooran|2024|1|1|0|0|0`),
};

// Franchise all-time leaders, where the franchise page states a figure.
export const allTime: Record<string, { runs?: [string, number | null]; wkts?: [string, number | null]; catches?: [string, number | null] }> = {
  csk: { runs: ['MS Dhoni', 4865], wkts: ['Ravindra Jadeja', 143], catches: ['Suresh Raina', 98] },
  mi: { runs: ['Rohit Sharma', 6159], wkts: ['Jasprit Bumrah', 183] },
  rcb: { runs: ['Virat Kohli', 9336], wkts: ['Yuzvendra Chahal', 139], catches: ['Virat Kohli', 126] },
  kkr: { runs: ['Gautam Gambhir', 3035], wkts: ['Sunil Narine', 207], catches: ['Rinku Singh', 47] },
  rr: { runs: ['Sanju Samson', 4027], wkts: ['Jofra Archer', 82], catches: ['Riyan Parag', 46] },
  srh: { runs: ['David Warner', 4014], wkts: ['Bhuvneshwar Kumar', 157], catches: ['David Warner', 46] },
  dc: { runs: ['Rishabh Pant', 3284], wkts: ['Amit Mishra', 106], catches: ['Axar Patel', 43] },
  pbks: { runs: ['KL Rahul', 2548], wkts: ['Arshdeep Singh', 111] },
  gt: { runs: ['Shubman Gill', 3171], wkts: ['Rashid Khan', 86] },
  lsg: {},
};

// Shirt numbers from the 2026 squad lists on Wikipedia franchise pages.
export const shirt: Record<string, number> = {
  'Ruturaj Gaikwad': 31, 'Sarfaraz Khan': 97, 'Dewald Brevis': 12, 'Ayush Mhatre': 56, 'MS Dhoni': 7, 'Sanju Samson': 11, 'Urvil Patel': 37, 'Kartik Sharma': 26,
  'Shivam Dube': 25, 'Jamie Overton': 88, 'Matthew Short': 2, 'Aman Hakim Khan': 23, 'Ramakrishna Ghosh': 1, 'Anshul Kamboj': 47, 'Zak Foulkes': 35, 'Prashant Veer': 13,
  'Akeal Hosein': 21, 'Shreyas Gopal': 19, 'Rahul Chahar': 17, 'Noor Ahmad': 15, 'Matt Henry': 24, 'Nathan Ellis': 72, 'Mukesh Choudhary': 90, 'Khaleel Ahmed': 71, 'Gurjapneet Singh': 9,
  'Rohit Sharma': 45, 'Suryakumar Yadav': 63, 'Tilak Varma': 9, 'Danish Malewar': 17, 'Quinton de Kock': 12, 'Ryan Rickelton': 44, 'Robin Minz': 13, 'Mitchell Santner': 74,
  'Shardul Thakur': 54, 'Hardik Pandya': 33, 'Corbin Bosch': 37, 'Sherfane Rutherford': 68, 'Will Jacks': 22, 'Mayank Rawat': 66, 'Naman Dhir': 19, 'Atharva Ankolekar': 96,
  'Raj Bawa': 8, 'Trent Boult': 18, 'Deepak Chahar': 56, 'Jasprit Bumrah': 93, 'Ashwani Kumar': 42, 'Raghu Sharma': 23, 'Mayank Markande': 11, 'Allah Ghazanfar': 70,
  'Rajat Patidar': 97, 'Virat Kohli': 18, 'Devdutt Padikkal': 37, 'Phil Salt': 28, 'Jitesh Sharma': 55, 'Jordan Cox': 22, 'Krunal Pandya': 25, 'Tim David': 8, 'Jacob Bethell': 2,
  'Romario Shepherd': 16, 'Swapnil Singh': 24, 'Josh Hazlewood': 38, 'Bhuvneshwar Kumar': 15, 'Rasikh Salam Dar': 42, 'Yash Dayal': 103, 'Nuwan Thushara': 53, 'Abhinandan Singh': 14, 'Suyash Sharma': 12,
  'Ajinkya Rahane': 3, 'Rinku Singh': 35, 'Manish Pandey': 9, 'Rahul Tripathi': 28, 'Angkrish Raghuvanshi': 18, 'Finn Allen': 16, 'Tim Seifert': 43, 'Tejasvi Dahiya': 21, 'Sunil Narine': 74,
  'Anukul Roy': 45, 'Ramandeep Singh': 19, 'Rovman Powell': 52, 'Cameron Green': 42, 'Rachin Ravindra': 8, 'Sarthak Ranjan': 4, 'Daksh Kamra': 63, 'Vaibhav Arora': 14, 'Umran Malik': 24,
  'Blessing Muzarabani': 40, 'Navdeep Saini': 23, 'Kartik Tyagi': 26, 'Saurabh Dubey': 33, 'Varun Chakaravarthy': 29,
  'Travis Head': 62, 'Aniket Verma': 108, 'Smaran Ravichandran': 10, 'Heinrich Klaasen': 45, 'Ishan Kishan': 23, 'Salil Arora': 12, 'Abhishek Sharma': 4, 'Nitish Kumar Reddy': 88,
  'Shivam Mavi': 26, 'RS Ambrish': 42, 'Shivang Kumar': 5, 'Harsh Dubey': 7, 'Liam Livingstone': 32, 'Brydon Carse': 92, 'Kamindu Mendis': 21, 'Pat Cummins': 30, 'Dilshan Madushanka': 98,
  'David Payne': 14, 'Harshal Patel': 16, 'Jaydev Unadkat': 91, 'Eshan Malinga': 97, 'Praful Hinge': 9, 'Onkar Tarmale': 33, 'Sakib Hussain': 18, 'T Natarajan': 35, 'Amit Kumar': 25, 'Krains Fuletra': 53,
  'David Miller': 10, 'Karun Nair': 69, 'Nitish Rana': 27, 'Ben Duckett': 17, 'Pathum Nissanka': 18, 'Prithvi Shaw': 100, 'Sameer Rizvi': 7, 'Sahil Parakh': 47, 'KL Rahul': 1, 'Tristan Stubbs': 30,
  'Abishek Porel': 24, 'Axar Patel': 20, 'Ajay Mandal': 19, 'Auqib Nabi': 84, 'Ashutosh Sharma': 77, 'Tripurana Vijay': 98, 'Madhav Tiwari': 11, 'Mitchell Starc': 56, 'Dushmantha Chameera': 5,
  'Mukesh Kumar': 49, 'Kyle Jamieson': 12, 'Lungi Ngidi': 22, 'Vipraj Nigam': 28,
  'Shreyas Iyer': 96, 'Pyla Avinash': 15, 'Nehal Wadhera': 19, 'Priyansh Arya': 18, 'Harnoor Singh Pannu': 12, 'Musheer Khan': 97, 'Vishnu Vinod': 4, 'Prabhsimran Singh': 84, 'Marcus Stoinis': 17,
  'Shashank Singh': 27, 'Azmatullah Omarzai': 9, 'Marco Jansen': 70, 'Mitch Owen': 16, 'Suryansh Shedge': 5, 'Cooper Connolly': 9, 'Lockie Ferguson': 69, 'Ben Dwarshuis': 27, 'Vyshak Vijaykumar': 31,
  'Yash Thakur': 28, 'Xavier Bartlett': 15, 'Arshdeep Singh': 2, 'Yuzvendra Chahal': 3, 'Pravin Dubey': 25, 'Harpreet Brar': 13, 'Vishal Nishad': 30,
  'Shubham Dubey': 27, 'Shimron Hetmyer': 89, 'Yashasvi Jaiswal': 64, 'Vaibhav Sooryavanshi': 12, 'Aman Rao Parela': 14, 'Dhruv Jurel': 21, 'Ravi Inder Singh': 88, 'Lhuan-dre Pretorius': 6,
  'Ravindra Jadeja': 8, 'Yudhvir Singh': 34, 'Dasun Shanaka': 7, 'Riyan Parag': 5, 'Donovan Ferreira': 2, 'Adam Milne': 23, 'Sandeep Sharma': 20, 'Jofra Archer': 22, 'Tushar Deshpande': 24,
  'Nandre Burger': 17, 'Kuldeep Sen': 18, 'Sushant Mishra': 51, 'Kwena Maphaka': 11, 'Ravi Bishnoi': 56, 'Vignesh Puthur': 4,
  'Anuj Rawat': 1, 'Washington Sundar': 5, 'Prithvi Raj Yarra': 8, 'Gurnoor Brar': 18, 'Rashid Khan': 19, 'Jayant Yadav': 22, 'Sai Sudharsan': 23, 'Glenn Phillips': 23, 'Kagiso Rabada': 25,
  'Nishant Sindhu': 27, 'Ishant Sharma': 29, 'Manav Suthar': 30, 'Shahrukh Khan': 35, 'Tom Banton': 38, 'Prasidh Krishna': 43, 'Ashok Sharma': 45, 'Rahul Tewatia': 46, 'Sai Kishore': 60,
  'Jos Buttler': 63, 'Mohammed Siraj': 73, 'Luke Wood': 77, 'Shubman Gill': 7, 'Jason Holder': 98,
  'Abdul Samad': 1, 'Ayush Badoni': 3, 'Avesh Khan': 6, 'Mitchell Marsh': 8, 'Mohammed Shami': 11, 'Matthew Breetzke': 18, 'Anrich Nortje': 20, 'Shahbaz Ahmed': 21, 'Mohsin Khan': 23,
  'Arjun Tendulkar': 24, 'Mukul Choudhary': 25, 'Prince Yadav': 25, 'Nicholas Pooran': 29, 'Manimaran Siddharth': 30, 'Arshin Kulkarni': 33, 'Naman Tiwari': 36, 'Mayank Yadav': 44,
  'Akshat Raghuwanshi': 45, 'Wanindu Hasaranga': 49, 'Himmat Singh': 69, 'Akash Singh': 72, 'Digvesh Rathi': 74, 'Aiden Markram': 94, 'Josh Inglis': 95,
};

// Team leaders per season. [name, value]; c = compiled from season reports (not yet cross-checked).
export interface Lead { n: string; v: number; c?: boolean }
export interface SeasonLeaders { runs?: Lead; wkts?: Lead | Lead[]; catches?: Lead[]; potm?: [string, number][] }
const L = (n: string, v: number, c?: boolean): Lead => ({ n, v, ...(c ? { c } : {}) });
export const leaders: Record<number, Record<string, SeasonLeaders>> = {
  2022: {
    csk: { runs: L('Ruturaj Gaikwad', 368), wkts: L('Dwayne Bravo', 16), catches: [L('Ravindra Jadeja', 7)] },
    dc: { runs: L('David Warner', 432), wkts: L('Kuldeep Yadav', 21) },
    gt: { runs: L('Hardik Pandya', 487), wkts: L('Mohammed Shami', 20) },
    kkr: { runs: L('Shreyas Iyer', 401), wkts: L('Andre Russell', 17) },
    lsg: { runs: L('KL Rahul', 616), wkts: L('Avesh Khan', 18) },
    mi: { runs: L('Ishan Kishan', 418), wkts: L('Jasprit Bumrah', 15), catches: [L('Tilak Varma', 10)] },
    pbks: { runs: L('Shikhar Dhawan', 460), wkts: L('Kagiso Rabada', 23) },
    rr: { runs: L('Jos Buttler', 863), wkts: L('Yuzvendra Chahal', 27), catches: [L('Riyan Parag', 17)] },
    rcb: { runs: L('Faf du Plessis', 468), wkts: L('Wanindu Hasaranga', 26) },
    srh: { runs: L('Abhishek Sharma', 426), wkts: L('Umran Malik', 22), catches: [L('Kane Williamson', 10)] },
  },
  2023: {
    csk: { runs: L('Devon Conway', 672), wkts: L('Tushar Deshpande', 21), catches: [L('Ruturaj Gaikwad', 17)] , potm: [['Ravindra Jadeja', 3], ['Devon Conway', 3]] },
    dc: { runs: L('David Warner', 516) , potm: [['Ishant Sharma', 1], ['Axar Patel', 1], ['Mitchell Marsh', 1], ['Phil Salt', 1]] },
    gt: { runs: L('Shubman Gill', 890), wkts: L('Mohammed Shami', 28) , potm: [['Shubman Gill', 4]] },
    kkr: { runs: L('Rinku Singh', 474), wkts: L('Varun Chakaravarthy', 20) , potm: [['Rinku Singh', 2], ['Varun Chakaravarthy', 2]] },
    lsg: { runs: L('Marcus Stoinis', 408), wkts: L('Ravi Bishnoi', 16) , potm: [['Marcus Stoinis', 3]] },
    mi: { runs: L('Suryakumar Yadav', 605), wkts: L('Piyush Chawla', 22), catches: [L('Tim David', 10)] , potm: [['Cameron Green', 2], ['Suryakumar Yadav', 2]] },
    pbks: { runs: L('Shikhar Dhawan', 373), wkts: L('Arshdeep Singh', 17) , potm: [['Arshdeep Singh', 1], ['Nathan Ellis', 1], ['Shikhar Dhawan', 1], ['Sikandar Raza', 1], ['Sam Curran', 1], ['Prabhsimran Singh', 1], ['Rilee Rossouw', 1]] },
    rr: { runs: L('Yashasvi Jaiswal', 625), wkts: L('Yuzvendra Chahal', 21) , potm: [['Yashasvi Jaiswal', 4]] },
    rcb: { runs: L('Faf du Plessis', 730), wkts: L('Mohammed Siraj', 19) , potm: [['Faf du Plessis', 2], ['Virat Kohli', 2]] },
    srh: { runs: L('Heinrich Klaasen', 448), wkts: L('Bhuvneshwar Kumar', 16) , potm: [['Harry Brook', 1], ['Glenn Phillips', 1]] },
  },
  2024: {
    csk: { runs: L('Ruturaj Gaikwad', 583), wkts: L('Tushar Deshpande', 17), catches: [L('Daryl Mitchell', 9)], potm: [['Ravindra Jadeja', 2]] },
    dc: { runs: L('Rishabh Pant', 446), wkts: L('Mukesh Kumar', 17), catches: [L('Axar Patel', 13)], potm: [['Kuldeep Yadav', 2], ['Rishabh Pant', 2]] },
    gt: { runs: L('Sai Sudharsan', 527), wkts: L('Mohit Sharma', 13), catches: [L('Shahrukh Khan', 6)], potm: [['Sai Sudharsan', 1], ['Mohit Sharma', 1], ['Rashid Khan', 1], ['Sai Kishore', 1], ['Shubman Gill', 1]] },
    kkr: { runs: L('Sunil Narine', 488), wkts: L('Varun Chakaravarthy', 21), catches: [L('Shreyas Iyer', 10)], potm: [['Sunil Narine', 3]] },
    lsg: { runs: L('KL Rahul', 520), wkts: L('Naveen-ul-Haq', 14), catches: [L('Nicholas Pooran', 7)], potm: [['Mayank Yadav', 2], ['Marcus Stoinis', 2]] },
    mi: { runs: L('Rohit Sharma', 417), wkts: L('Jasprit Bumrah', 20), catches: [L('Tilak Varma', 9)], potm: [['Jasprit Bumrah', 2]] },
    pbks: { runs: L('Shashank Singh', 354, true), wkts: L('Harshal Patel', 24), catches: [L('Jonny Bairstow', 7)], potm: [['Sam Curran', 2]] },
    rr: { runs: L('Riyan Parag', 573), wkts: L('Avesh Khan', 19), catches: [L('Dhruv Jurel', 13)], potm: [['Sanju Samson', 2], ['Jos Buttler', 2]] },
    rcb: { runs: L('Virat Kohli', 741), wkts: L('Yash Dayal', 15), catches: [L('Faf du Plessis', 8)], potm: [['Virat Kohli', 2]] },
    srh: { runs: L('Travis Head', 567), wkts: L('T Natarajan', 19), catches: [L('Abdul Samad', 9)], potm: [['Abhishek Sharma', 3], ['Travis Head', 3]] },
  },
  2025: {
    csk: { runs: L('Shivam Dube', 357), wkts: L('Noor Ahmad', 24, true), potm: [['Noor Ahmad', 2]] },
    dc: { runs: L('KL Rahul', 539), wkts: L('Kuldeep Yadav', 15), catches: [L('Mitchell Starc', 7), L('Tristan Stubbs', 7)] },
    gt: { runs: L('Sai Sudharsan', 759), wkts: L('Prasidh Krishna', 25) },
    kkr: { runs: L('Ajinkya Rahane', 390), wkts: L('Varun Chakaravarthy', 17), catches: [L('Rinku Singh', 9)] },
    lsg: { runs: L('Mitchell Marsh', 627), wkts: L('Digvesh Rathi', 14) },
    mi: { runs: L('Suryakumar Yadav', 717), wkts: L('Trent Boult', 22), catches: [L('Naman Dhir', 12)] },
    pbks: { runs: L('Shreyas Iyer', 604), wkts: L('Arshdeep Singh', 21), catches: [L('Marco Jansen', 8), L('Priyansh Arya', 8)] },
    rr: { runs: L('Yashasvi Jaiswal', 559), wkts: [L('Wanindu Hasaranga', 11), L('Jofra Archer', 11), L('Maheesh Theekshana', 11)], catches: [L('Shimron Hetmyer', 13)] },
    rcb: { runs: L('Virat Kohli', 657), wkts: L('Josh Hazlewood', 22) },
    srh: { runs: L('Heinrich Klaasen', 487), wkts: [L('Pat Cummins', 16), L('Harshal Patel', 16)], catches: [L('Abhishek Sharma', 8)] },
  },
  2026: {
    srh: { catches: [L('Heinrich Klaasen', 13)] }, mi: { catches: [L('Tilak Varma', 12)] }, rcb: { catches: [L('Devdutt Padikkal', 13)] },
    dc: { catches: [L('David Miller', 7), L('Axar Patel', 7), L('Tristan Stubbs', 7)] }, rr: { catches: [L('Donovan Ferreira', 13)] }, pbks: { catches: [L('Xavier Bartlett', 10)] }, lsg: { catches: [L('Aiden Markram', 8)] },
  },
};

// Season-wide Player-of-the-Match tallies we hold for every match: 2023 (The Stats Zone list) and 2024 (Wikipedia).
export const potmComplete = new Set([2023, 2024]);
