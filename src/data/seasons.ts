// Season archive. Team ids refer to franchises.ts; historical names are resolved per season.
export interface Cap { player: string; team: string; value: number }
export interface Season {
  year: number;
  teams: number;
  champion: string;
  runnerUp: string;
  margin: string;
  venue: string;
  orange: Cap;
  purple: Cap;
  pot: string;          // Player of the tournament / MVP
  potTeam?: string;
  note?: string;
}

export const seasons: Season[] = [
  { year: 2008, teams: 8, champion: 'rr', runnerUp: 'csk', margin: '3 wickets', venue: 'DY Patil Stadium, Navi Mumbai',
    orange: { player: 'Shaun Marsh', team: 'pbks', value: 616 }, purple: { player: 'Sohail Tanvir', team: 'rr', value: 22 }, pot: 'Shane Watson', potTeam: 'rr' },
  { year: 2009, teams: 8, champion: 'dch', runnerUp: 'rcb', margin: '6 runs', venue: 'Wanderers Stadium, Johannesburg',
    orange: { player: 'Matthew Hayden', team: 'csk', value: 572 }, purple: { player: 'RP Singh', team: 'dch', value: 23 }, pot: 'Adam Gilchrist', potTeam: 'dch', note: 'Played in South Africa.' },
  { year: 2010, teams: 8, champion: 'csk', runnerUp: 'mi', margin: '22 runs', venue: 'DY Patil Stadium, Navi Mumbai',
    orange: { player: 'Sachin Tendulkar', team: 'mi', value: 618 }, purple: { player: 'Pragyan Ojha', team: 'dch', value: 21 }, pot: 'Sachin Tendulkar', potTeam: 'mi' },
  { year: 2011, teams: 10, champion: 'csk', runnerUp: 'rcb', margin: '58 runs', venue: 'M. A. Chidambaram Stadium, Chennai',
    orange: { player: 'Chris Gayle', team: 'rcb', value: 608 }, purple: { player: 'Lasith Malinga', team: 'mi', value: 28 }, pot: 'Chris Gayle', potTeam: 'rcb' },
  { year: 2012, teams: 9, champion: 'kkr', runnerUp: 'csk', margin: '5 wickets', venue: 'M. A. Chidambaram Stadium, Chennai',
    orange: { player: 'Chris Gayle', team: 'rcb', value: 733 }, purple: { player: 'Morne Morkel', team: 'dc', value: 25 }, pot: 'Sunil Narine', potTeam: 'kkr' },
  { year: 2013, teams: 9, champion: 'mi', runnerUp: 'csk', margin: '23 runs', venue: 'Eden Gardens, Kolkata',
    orange: { player: 'Michael Hussey', team: 'csk', value: 733 }, purple: { player: 'Dwayne Bravo', team: 'csk', value: 32 }, pot: 'Shane Watson', potTeam: 'rr' },
  { year: 2014, teams: 8, champion: 'kkr', runnerUp: 'pbks', margin: '3 wickets', venue: 'M. Chinnaswamy Stadium, Bengaluru',
    orange: { player: 'Robin Uthappa', team: 'kkr', value: 660 }, purple: { player: 'Mohit Sharma', team: 'csk', value: 23 }, pot: 'Glenn Maxwell', potTeam: 'pbks' },
  { year: 2015, teams: 8, champion: 'mi', runnerUp: 'csk', margin: '41 runs', venue: 'Eden Gardens, Kolkata',
    orange: { player: 'David Warner', team: 'srh', value: 562 }, purple: { player: 'Dwayne Bravo', team: 'csk', value: 26 }, pot: 'Andre Russell', potTeam: 'kkr' },
  { year: 2016, teams: 8, champion: 'srh', runnerUp: 'rcb', margin: '8 runs', venue: 'M. Chinnaswamy Stadium, Bengaluru',
    orange: { player: 'Virat Kohli', team: 'rcb', value: 973 }, purple: { player: 'Bhuvneshwar Kumar', team: 'srh', value: 23 }, pot: 'Virat Kohli', potTeam: 'rcb' },
  { year: 2017, teams: 8, champion: 'mi', runnerUp: 'rps', margin: '1 run', venue: 'Rajiv Gandhi International Stadium, Hyderabad',
    orange: { player: 'David Warner', team: 'srh', value: 641 }, purple: { player: 'Bhuvneshwar Kumar', team: 'srh', value: 26 }, pot: 'Ben Stokes', potTeam: 'rps' },
  { year: 2018, teams: 8, champion: 'csk', runnerUp: 'srh', margin: '8 wickets', venue: 'Wankhede Stadium, Mumbai',
    orange: { player: 'Kane Williamson', team: 'srh', value: 735 }, purple: { player: 'Andrew Tye', team: 'pbks', value: 24 }, pot: 'Sunil Narine', potTeam: 'kkr' },
  { year: 2019, teams: 8, champion: 'mi', runnerUp: 'csk', margin: '1 run', venue: 'Rajiv Gandhi International Stadium, Hyderabad',
    orange: { player: 'David Warner', team: 'srh', value: 692 }, purple: { player: 'Imran Tahir', team: 'csk', value: 26 }, pot: 'Andre Russell', potTeam: 'kkr' },
  { year: 2020, teams: 8, champion: 'mi', runnerUp: 'dc', margin: '5 wickets', venue: 'Dubai International Cricket Stadium',
    orange: { player: 'KL Rahul', team: 'pbks', value: 670 }, purple: { player: 'Kagiso Rabada', team: 'dc', value: 30 }, pot: 'Jofra Archer', potTeam: 'rr', note: 'Played in the UAE.' },
  { year: 2021, teams: 8, champion: 'csk', runnerUp: 'kkr', margin: '27 runs', venue: 'Dubai International Cricket Stadium',
    orange: { player: 'Ruturaj Gaikwad', team: 'csk', value: 635 }, purple: { player: 'Harshal Patel', team: 'rcb', value: 32 }, pot: 'Harshal Patel', potTeam: 'rcb', note: 'Split between India and the UAE.' },
  { year: 2022, teams: 10, champion: 'gt', runnerUp: 'rr', margin: '7 wickets', venue: 'Narendra Modi Stadium, Ahmedabad',
    orange: { player: 'Jos Buttler', team: 'rr', value: 863 }, purple: { player: 'Yuzvendra Chahal', team: 'rr', value: 27 }, pot: 'Jos Buttler', potTeam: 'rr' },
  { year: 2023, teams: 10, champion: 'csk', runnerUp: 'gt', margin: '5 wickets (DLS)', venue: 'Narendra Modi Stadium, Ahmedabad',
    orange: { player: 'Shubman Gill', team: 'gt', value: 890 }, purple: { player: 'Mohammed Shami', team: 'gt', value: 28 }, pot: 'Shubman Gill', potTeam: 'gt' },
  { year: 2024, teams: 10, champion: 'kkr', runnerUp: 'srh', margin: '8 wickets', venue: 'M. A. Chidambaram Stadium, Chennai',
    orange: { player: 'Virat Kohli', team: 'rcb', value: 741 }, purple: { player: 'Harshal Patel', team: 'pbks', value: 24 }, pot: 'Sunil Narine', potTeam: 'kkr' },
  { year: 2025, teams: 10, champion: 'rcb', runnerUp: 'pbks', margin: '6 runs', venue: 'Narendra Modi Stadium, Ahmedabad',
    orange: { player: 'Sai Sudharsan', team: 'gt', value: 759 }, purple: { player: 'Prasidh Krishna', team: 'gt', value: 25 }, pot: 'Suryakumar Yadav', potTeam: 'mi' },
  { year: 2026, teams: 10, champion: 'rcb', runnerUp: 'gt', margin: '5 wickets', venue: 'Narendra Modi Stadium, Ahmedabad',
    orange: { player: 'Vaibhav Sooryavanshi', team: 'rr', value: 776 }, purple: { player: 'Kagiso Rabada', team: 'gt', value: 29 }, pot: 'Vaibhav Sooryavanshi', potTeam: 'rr',
    note: 'Final: GT 155/8, RCB 161/5. Player of the final: Virat Kohli (75* off 42). RCB became the third side to defend the title, after CSK and MI.' },
];

// 2026 season leaderboards (final, after the 31 May final).
export const season2026Batting = [
  // player, team, mat, runs, hs, avg, sr, 100, 50, 4s, 6s
  ['Vaibhav Sooryavanshi', 'rr', 16, 776, '103', 48.50, 237.31, 1, 5, 63, 72],
  ['Shubman Gill', 'gt', 16, 732, '86', 45.75, 163.03, 1, 6, 74, 33],
  ['Sai Sudharsan', 'gt', 17, 722, '100', 45.12, 157.99, 1, 8, 75, 30],
  ['Virat Kohli', 'rcb', 16, 675, '105*', 56.25, 165.85, 1, 5, 73, 25],
  ['Heinrich Klaasen', 'srh', 15, 624, '69', 48.00, 160.00, 0, 6, 48, 31],
  ['Ishan Kishan', 'srh', 15, 602, '91', 40.12, 182.42, 0, 6, 60, 32],
  ['KL Rahul', 'dc', 14, 593, '152*', 45.62, 174.41, 1, 5, 56, 31],
  ['Mitchell Marsh', 'lsg', 13, 563, '111', 38.92, 163.19, 1, 3, 51, 36],
  ['Abhishek Sharma', 'srh', 15, 563, '135*', 40.21, 204.73, 1, 4, 50, 43],
  ['Dhruv Jurel', 'rr', 16, 515, '81', 36.79, 154.65, 0, 6, 47, 24],
] as const;

export const season2026Bowling = [
  // player, team, mat, wkts, bbi, econ
  ['Kagiso Rabada', 'gt', 17, 29, '3/25', 9.43],
  ['Bhuvneshwar Kumar', 'rcb', 16, 28, '4/23', 8.00],
  ['Jofra Archer', 'rr', 16, 25, '3/17', 9.31],
  ['Rashid Khan', 'gt', 17, 21, '4/33', 9.29],
  ['Anshul Kamboj', 'csk', 14, 21, '3/22', 10.52],
  ['Eshan Malinga', 'srh', 15, 20, '4/32', 9.33],
  ['Rasikh Salam Dar', 'rcb', 12, 19, '4/24', 9.64],
  ['Mohammed Siraj', 'gt', 16, 18, '3/26', 9.06],
  ['Kartik Tyagi', 'kkr', 14, 18, '3/22', 9.76],
  ['Jason Holder', 'gt', 11, 17, '4/24', 7.54],
] as const;

// Team-wise top three, 2026 (runs / wickets only, as published).
export const season2026TeamLeaders: Record<string, { runs: [string, number][]; wkts: [string, number][] }> = {
  csk: { runs: [['Sanju Samson', 477], ['Ruturaj Gaikwad', 321], ['Kartik Sharma', 276]], wkts: [['Anshul Kamboj', 21], ['Jamie Overton', 14], ['Noor Ahmad', 13]] },
  dc: { runs: [['KL Rahul', 593], ['Pathum Nissanka', 278], ['Tristan Stubbs', 275]], wkts: [['Lungi Ngidi', 13], ['Axar Patel', 11], ['Mitchell Starc', 11]] },
  gt: { runs: [['Shubman Gill', 732], ['Sai Sudharsan', 722], ['Jos Buttler', 518]], wkts: [['Kagiso Rabada', 29], ['Rashid Khan', 21], ['Mohammed Siraj', 18]] },
  kkr: { runs: [['Angkrish Raghuvanshi', 422], ['Finn Allen', 349], ['Ajinkya Rahane', 335]], wkts: [['Kartik Tyagi', 18], ['Sunil Narine', 15], ['Varun Chakaravarthy', 11]] },
  lsg: { runs: [['Mitchell Marsh', 563], ['Rishabh Pant', 312], ['Josh Inglis', 266]], wkts: [['Prince Yadav', 16], ['Mohammed Shami', 12], ['Mohsin Khan', 11]] },
  mi: { runs: [['Ryan Rickelton', 448], ['Tilak Varma', 359], ['Naman Dhir', 318]], wkts: [['Allah Ghazanfar', 15], ['Corbin Bosch', 12], ['Shardul Thakur', 12]] },
  pbks: { runs: [['Prabhsimran Singh', 510], ['Shreyas Iyer', 498], ['Cooper Connolly', 491]], wkts: [['Arshdeep Singh', 14], ['Yuzvendra Chahal', 12], ['Marco Jansen', 9]] },
  rr: { runs: [['Vaibhav Sooryavanshi', 776], ['Dhruv Jurel', 515], ['Yashasvi Jaiswal', 427]], wkts: [['Jofra Archer', 25], ['Brijesh Sharma', 14], ['Nandre Burger', 14]] },
  rcb: { runs: [['Virat Kohli', 675], ['Rajat Patidar', 501], ['Devdutt Padikkal', 464]], wkts: [['Bhuvneshwar Kumar', 28], ['Rasikh Salam Dar', 19], ['Krunal Pandya', 14]] },
  srh: { runs: [['Heinrich Klaasen', 624], ['Ishan Kishan', 602], ['Abhishek Sharma', 563]], wkts: [['Eshan Malinga', 20], ['Sakib Hussain', 15], ['Praful Hinge', 14]] },
};
