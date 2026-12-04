// Squads are stored per season. The IPL 2027 squads are the post-retention lists (17 Nov 2026).
// The IPL 2026 squads are reconstructed from the same announcement: retained (not traded in) + released + traded out.
// Mid-season replacement signings are not yet in the database.

export interface Trade { player: string; from: string; to: string; date: string; note?: string; fee?: number }

// Trades announced for IPL 2027 (Oct–Nov 2026).
export const trades2027: Trade[] = [
  { player: 'Hardik Pandya', from: 'mi', to: 'pbks', date: '2026-11', fee: 18, note: 'Swap with Arshdeep Singh' },
  { player: 'Arshdeep Singh', from: 'pbks', to: 'mi', date: '2026-11', fee: 18, note: 'Swap with Hardik Pandya' },
  { player: 'Liam Livingstone', from: 'srh', to: 'csk', date: '2026-11', fee: 6, note: 'Four-player CSK–SRH trade' },
  { player: 'Jack Edwards', from: 'srh', to: 'csk', date: '2026-11', fee: 3, note: 'Four-player CSK–SRH trade' },
  { player: 'Khaleel Ahmed', from: 'csk', to: 'srh', date: '2026-11', fee: 4.8, note: 'Four-player CSK–SRH trade' },
  { player: 'Nathan Ellis', from: 'csk', to: 'srh', date: '2026-11', fee: 2, note: 'Four-player CSK–SRH trade' },
  { player: 'T Natarajan', from: 'dc', to: 'srh', date: '2026-11', fee: 5 },
  { player: 'Zeeshan Ansari', from: 'srh', to: 'dc', date: '2026-11', fee: 0.4 },
  { player: 'Harshal Patel', from: 'srh', to: 'gt', date: '2026-11', fee: 4, note: 'All-cash trade' },
  { player: 'Rishabh Pant', from: 'lsg', to: 'dc', date: '2026-11', fee: 15 },
  { player: 'Kuldeep Yadav', from: 'dc', to: 'lsg', date: '2026-11', fee: 13.5 },
  { player: 'Sam Curran', from: 'rr', to: 'lsg', date: '2026-11', fee: 2.4, note: 'Part of the Shami three-way deal' },
  { player: 'Manimaran Siddharth', from: 'lsg', to: 'rr', date: '2026-11', fee: 0.75, note: 'Part of the Shami deal' },
  { player: 'Mohammed Shami', from: 'lsg', to: 'rr', date: '2026-11', fee: 8, note: 'Swap with Manimaran Siddharth and Sam Curran' },
];

// Trades completed ahead of IPL 2026 (Nov 2025).
export const trades2026: Trade[] = [
  { player: 'Sanju Samson', from: 'rr', to: 'csk', date: '2025-11' },
  { player: 'Ravindra Jadeja', from: 'csk', to: 'rr', date: '2025-11' },
  { player: 'Sam Curran', from: 'csk', to: 'rr', date: '2025-11' },
  { player: 'Mohammed Shami', from: 'srh', to: 'lsg', date: '2025-11' },
  { player: 'Shardul Thakur', from: 'lsg', to: 'mi', date: '2025-11' },
  { player: 'Sherfane Rutherford', from: 'gt', to: 'mi', date: '2025-11' },
  { player: 'Mayank Markande', from: 'kkr', to: 'mi', date: '2025-11' },
  { player: 'Arjun Tendulkar', from: 'mi', to: 'lsg', date: '2025-11' },
  { player: 'Nitish Rana', from: 'rr', to: 'dc', date: '2025-11' },
  { player: 'Donovan Ferreira', from: 'dc', to: 'rr', date: '2025-11' },
];

export const retained2027: Record<string, string[]> = {
  csk: ['Sanju Samson', 'Ruturaj Gaikwad', 'Ayush Mhatre', 'Dewald Brevis', 'Urvil Patel', 'Kartik Sharma', 'Sarfaraz Khan', 'Anshul Kamboj', 'Gurjapneet Singh', 'Mukesh Choudhary', 'Noor Ahmad', 'Rahul Chahar', 'Jamie Overton', 'Ramakrishna Ghosh', 'Shivam Dube', 'Shreyas Gopal', 'Akeal Hosein', 'Liam Livingstone', 'Jack Edwards'],
  dc: ['Ashutosh Sharma', 'KL Rahul', 'Sameer Rizvi', 'Tristan Stubbs', 'David Miller', 'Kyle Jamieson', 'Lungi Ngidi', 'Prithvi Shaw', 'Mukesh Kumar', 'Tripurana Vijay', 'Auqib Nabi', 'Axar Patel', 'Madhav Tiwari', 'Vipraj Nigam', 'Rishabh Pant', 'Zeeshan Ansari'],
  gt: ['Anuj Rawat', 'Jos Buttler', 'Kumar Kushagra', 'Sai Sudharsan', 'Shubman Gill', 'Tom Banton', 'Gurnoor Brar', 'Kagiso Rabada', 'Mohammed Siraj', 'Arshad Khan', 'Prasidh Krishna', 'Sai Kishore', 'Rashid Khan', 'Ashok Sharma', 'Glenn Phillips', 'Jayant Yadav', 'Manav Suthar', 'Nishant Sindhu', 'Rahul Tewatia', 'Washington Sundar', 'Jason Holder', 'Harshal Patel'],
  kkr: ['Angkrish Raghuvanshi', 'Manish Pandey', 'Rinku Singh', 'Rovman Powell', 'Finn Allen', 'Tim Seifert', 'Harshit Rana', 'Vaibhav Arora', 'Varun Chakaravarthy', 'Kartik Tyagi', 'Prashant Solanki', 'Anukul Roy', 'Ramandeep Singh', 'Sunil Narine', 'Cameron Green', 'Sarthak Ranjan', 'Daksh Kamra'],
  lsg: ['Abdul Samad', 'Himmat Singh', 'Shahbaz Ahmed', 'Nicholas Pooran', 'Mukul Choudhary', 'Akshat Raghuwanshi', 'Josh Inglis', 'Akash Singh', 'Arjun Tendulkar', 'Digvesh Rathi', 'Mayank Yadav', 'Mohsin Khan', 'Prince Yadav', 'Aiden Markram', 'Ayush Badoni', 'Mitchell Marsh', 'Kuldeep Yadav', 'Sam Curran'],
  mi: ['Rohit Sharma', 'Ryan Rickelton', 'Sherfane Rutherford', 'Suryakumar Yadav', 'Tilak Varma', 'Quinton de Kock', 'Ashwani Kumar', 'Jasprit Bumrah', 'Raghu Sharma', 'Shardul Thakur', 'Corbin Bosch', 'Mitchell Santner', 'Naman Dhir', 'Raj Bawa', 'Will Jacks', 'Arshdeep Singh'],
  pbks: ['Harnoor Singh Pannu', 'Prabhsimran Singh', 'Priyansh Arya', 'Shashank Singh', 'Shreyas Iyer', 'Vishnu Vinod', 'Vyshak Vijaykumar', 'Xavier Bartlett', 'Yash Thakur', 'Yuzvendra Chahal', 'Ben Dwarshuis', 'Azmatullah Omarzai', 'Harpreet Brar', 'Marco Jansen', 'Marcus Stoinis', 'Musheer Khan', 'Suryansh Shedge', 'Cooper Connolly', 'Hardik Pandya'],
  rr: ['Dhruv Jurel', 'Lhuan-dre Pretorius', 'Shubham Dubey', 'Vaibhav Sooryavanshi', 'Dasun Shanaka', 'Sushant Mishra', 'Aman Rao', 'Jofra Archer', 'Nandre Burger', 'Sandeep Sharma', 'Ravi Bishnoi', 'Yash Raj Punja', 'Brijesh Sharma', 'Donovan Ferreira', 'Ravindra Jadeja', 'Riyan Parag', 'Mohammed Shami', 'Manimaran Siddharth', 'Yashasvi Jaiswal'],
  rcb: ['Devdutt Padikkal', 'Jitesh Sharma', 'Phil Salt', 'Rajat Patidar', 'Tim David', 'Virat Kohli', 'Jordan Cox', 'Abhinandan Singh', 'Bhuvneshwar Kumar', 'Josh Hazlewood', 'Nuwan Thushara', 'Rasikh Salam Dar', 'Suyash Sharma', 'Yash Dayal', 'Jacob Duffy', 'Vicky Ostwal', 'Krunal Pandya', 'Romario Shepherd', 'Venkatesh Iyer', 'Kanishk Chouhan'],
  srh: ['Aniket Verma', 'Heinrich Klaasen', 'Ishan Kishan', 'Smaran Ravichandran', 'Salil Arora', 'Brydon Carse', 'Eshan Malinga', 'Pat Cummins', 'Sakib Hussain', 'Praful Hinge', 'Abhishek Sharma', 'Harsh Dubey', 'Nitish Kumar Reddy', 'Shivang Kumar', 'Krains Fuletra', 'Khaleel Ahmed', 'T Natarajan', 'Nathan Ellis'],
};

export const released2027: Record<string, string[]> = {
  csk: ['Matthew Short', 'Matt Henry', 'Zak Foulkes', 'Prashant Veer', 'Aman Khan', 'Kuldip Yadav', 'Akash Madhwal', 'Dian Forrester', 'Macneil Noronha', 'MS Dhoni', 'Spencer Johnson'],
  dc: ['Nitish Rana', 'Abishek Porel', 'Pathum Nissanka', 'Ben Duckett', 'Karun Nair', 'Sahil Parakh', 'Dushmantha Chameera', 'Rehan Ahmed', 'Mitchell Starc', 'Ajay Mandal'],
  gt: ['Ishant Sharma', 'Luke Wood', 'Kulwant Khejroliya', 'Shahrukh Khan', 'Prithvi Raj Yarra', 'Connor Esterhuizen'],
  kkr: ['Ajinkya Rahane', 'Akash Deep', 'Blessing Muzarabani', 'Luvnith Sisodia', 'Matheesha Pathirana', 'Mustafizur Rahman', 'Navdeep Saini', 'Rachin Ravindra', 'Rahul Tripathi', 'Tejasvi Singh', 'Umran Malik'],
  lsg: ['Matthew Breetzke', 'Anrich Nortje', 'George Linde', 'Wanindu Hasaranga', 'Naman Tiwari', 'Arshin Kulkarni', 'Avesh Khan'],
  mi: ['Deepak Chahar', 'Trent Boult', 'Robin Minz', 'Allah Ghazanfar', 'Atharva Ankolekar', 'Keshav Maharaj', 'Mohammed Izhar', 'Danish Malewar', 'Mayank Markande', 'Mayank Rawat'],
  pbks: ['Lockie Ferguson', 'Mitch Owen', 'Nehal Wadhera', 'Pyla Avinash', 'Praveen Dubey', 'Vishal Nishad'],
  rr: ['Adam Milne', 'Kwena Maphaka', 'Tushar Deshpande', 'Kuldeep Sen', 'Yudhvir Singh', 'Vignesh Puthur', 'Ravi Singh', 'Shimron Hetmyer'],
  rcb: ['Jacob Bethell', 'Mangesh Yadav', 'Swapnil Singh', 'Richard Gleeson', 'Satvik Deswal', 'Vihaan Malhotra'],
  srh: ['Travis Head', 'Kamindu Mendis', 'Jaydev Unadkat', 'Dilshan Madushanka', 'Onkar Tarmale', 'Amit Kumar', 'Shivam Mavi', 'Gerald Coetzee', 'David Payne'],
};

// Retired from the IPL: the two named in 2027 retention lists, plus players who have publicly announced retirement.
export const retired = new Set(['MS Dhoni', 'Ajinkya Rahane',
  'Sachin Tendulkar', 'Rahul Dravid', 'Sourav Ganguly', 'Anil Kumble', 'VVS Laxman', 'Adam Gilchrist', 'Shane Warne', 'Matthew Hayden', 'Jacques Kallis',
  'AB de Villiers', 'Suresh Raina', 'Harbhajan Singh', 'Yuvraj Singh', 'Gautam Gambhir', 'Virender Sehwag', 'Zaheer Khan', 'Ashish Nehra', 'Dwayne Bravo',
  'Kieron Pollard', 'Ambati Rayudu', 'Shikhar Dhawan', 'Dinesh Karthik', 'Ravichandran Ashwin', 'Amit Mishra', 'Piyush Chawla', 'Wriddhiman Saha',
  'Shane Watson', 'Brendon McCullum', 'Michael Hussey', 'Kumar Sangakkara', 'Mahela Jayawardene', 'Lasith Malinga', 'Dale Steyn', 'Muttiah Muralitharan',
  'Brett Lee', 'Glenn McGrath', 'Andrew Symonds', 'Robin Uthappa', 'Irfan Pathan', 'Yusuf Pathan', 'Munaf Patel', 'Parthiv Patel', 'Praveen Kumar', 'RP Singh',
  'Pragyan Ojha', 'Vinay Kumar', 'Albie Morkel', 'Morne Morkel', 'JP Duminy', 'David Hussey', 'Ross Taylor', 'Kevin Pietersen', 'Shaun Pollock',
  'Sanath Jayasuriya', 'Mark Boucher', 'Jacob Oram', 'Daniel Vettori', 'Tillakaratne Dilshan', 'Herschelle Gibbs', 'Andrew Flintoff', 'Aaron Finch', 'Shaun Marsh',
  'Mitchell Johnson', 'Shane Bond', 'Brad Hodge', 'Chris Morris', 'Murali Vijay', 'Dhawal Kulkarni', 'Kedar Jadhav', 'Varun Aaron', 'Siddarth Kaul', 'Sreesanth',
  'Manoj Tiwary', 'Saurabh Tiwary', 'Matthew Wade', 'Lakshmipathy Balaji', 'Ashok Dinda', 'Ricky Ponting', 'Michael Clarke']);

// Remaining auction purse after retentions, IPL 2027 (₹ crore).
export const purse2027: Record<string, number> = {
  csk: 28.05, dc: 39.5, gt: 8.75, kkr: 41.65, lsg: 47.45, mi: 32.6, pbks: 18.6, rr: 27.05, rcb: 14.15, srh: 40.15,
};

// IPL 2027 total purse per franchise (₹ crore). Implied by the published figures: MI, RCB, RR, PBKS and SRH
// each reconcile exactly to this amount (retained salaries + purse left).
export const CAP_2027 = 130;

// Known gaps in the published lists, shown on the team page.
export const squadNotes: Record<string, string[]> = {
  kkr: ['Daksh Kamra appears in both the retained and released lists in the source. Shown as retained until clarified.'],
  rr: ['Yashasvi Jaiswal is missing from Wisden’s published RR list but is shown as retained: RR’s remaining purse (₹27.05 Cr) only adds up to the ₹130 Cr cap if his ₹18 Cr fee is included, and he was not in any released list.'],
};

export interface SquadEntry { player: string; how: 'Retained' | 'Traded in' | 'Released' | 'Traded out' | 'Unconfirmed'; from?: string; to?: string }

export function squad(team: string, season: 2026 | 2027): SquadEntry[] {
  const tradedIn = trades2027.filter((t) => t.to === team);
  const tradedOut = trades2027.filter((t) => t.from === team);
  if (season === 2027) {
    const list: SquadEntry[] = retained2027[team].map((p) => {
      const t = tradedIn.find((x) => x.player === p);
      return t ? { player: p, how: 'Traded in', from: t.from } : { player: p, how: 'Retained' };
    });
    return list;
  }
  const kept = retained2027[team].filter((p) => !tradedIn.some((t) => t.player === p)).map((p) => ({ player: p, how: 'Retained' as const }));
  const rel = released2027[team].map((p) => ({ player: p, how: 'Released' as const }));
  const out = tradedOut.map((t) => ({ player: t.player, how: 'Traded out' as const, to: t.to }));
  return [...kept, ...rel, ...out];
}

// Which current team (2027) a player belongs to, if any.
export const currentTeamOf: Record<string, string> = {};
for (const [t, list] of Object.entries(retained2027)) list.forEach((p) => (currentTeamOf[p] = t));
export const team2026Of: Record<string, string> = {};
for (const t of Object.keys(retained2027)) squad(t, 2026).forEach((e) => { if (e.how !== 'Unconfirmed') team2026Of[e.player] = t; });
export const releasedBy: Record<string, string> = {};
for (const [t, list] of Object.entries(released2027)) list.forEach((p) => (releasedBy[p] = t));
