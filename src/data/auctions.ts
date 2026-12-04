// Auction records. Every auction is its own record; no list is ever reused for another year.
export interface AuctionSale { player: string; team: string; base: number; price: number; set: string }
export interface Auction {
  year: number; season: number; date: string; venue: string; status: 'completed' | 'upcoming';
  shortlisted?: number; slots?: number; sold?: number; overseasSold?: number; spend?: number;
  sales?: AuctionSale[]; salesComplete?: boolean; notes: string[];
}

const S = (set: string, rows: [string, string, number, number][]) => rows.map(([player, team, base, price]) => ({ player, team: team.toLowerCase(), base, price, set }));

export const auctions: Auction[] = [
  {
    year: 2027, season: 2027, date: '2026-12-16', venue: 'ITC Grand Goa', status: 'upcoming',
    shortlisted: 282, slots: 66,
    notes: [
      'Retention and release lists were confirmed on 17 November 2026 (deadline moved from 15 November).',
      '1,220 players registered. On 3 December the IPL published the auction list: 282 players (208 Indian, 74 overseas including 2 from associate nations) for 66 slots, 25 of them overseas.',
      'The auction starts at 11:00 IST on Wednesday 16 December at ITC Grand Goa.',
      'The trade window closes on 9 December and reopens the day after the auction.',
    ],
  },
  {
    year: 2026, season: 2026, date: '2025-12-16', venue: 'Etihad Arena, Abu Dhabi', status: 'completed',
    shortlisted: 369, slots: 77, sold: 77, overseasSold: 29, spend: 215.45, salesComplete: false,
    notes: [
      '77 players were sold (29 overseas) for a total of ₹215.45 Cr.',
      'Cameron Green’s ₹25.20 Cr is the highest overseas bid in IPL auction history. Under the mini-auction rule for this cycle, an overseas player’s fee is reported to be capped at ₹18 Cr, so the bid and the salary are not the same number.',
      'Prashant Veer and Kartik Sharma (both CSK, ₹14.20 Cr) are the joint-most expensive uncapped players ever bought.',
    ],
    sales: [
      ...S('Set 1', [['David Miller', 'DC', 2, 2], ['Cameron Green', 'KKR', 2, 25.2]]),
      ...S('Set 2', [['Wanindu Hasaranga', 'LSG', 2, 2], ['Venkatesh Iyer', 'RCB', 2, 7]]),
      ...S('Set 3', [['Quinton de Kock', 'MI', 1, 1], ['Ben Duckett', 'DC', 2, 2], ['Finn Allen', 'KKR', 2, 2]]),
      ...S('Set 4', [['Jacob Duffy', 'RCB', 2, 2], ['Matheesha Pathirana', 'KKR', 2, 18], ['Anrich Nortje', 'LSG', 2, 2]]),
      ...S('Set 5', [['Ravi Bishnoi', 'RR', 2, 7.2], ['Akeal Hosein', 'CSK', 2, 2]]),
      ...S('Set 7', [['Auqib Nabi', 'DC', 0.3, 8.4], ['Prashant Veer', 'CSK', 0.3, 14.2], ['Shivang Kumar', 'SRH', 0.3, 0.3]]),
      ...S('Set 8', [['Kartik Sharma', 'CSK', 0.3, 14.2], ['Mukul Choudhary', 'LSG', 0.3, 2.6], ['Tejasvi Singh', 'KKR', 0.3, 3]]),
      ...S('Set 9', [['Ashok Sharma', 'GT', 0.3, 0.9], ['Kartik Tyagi', 'KKR', 0.3, 0.3], ['Naman Tiwari', 'LSG', 0.3, 1], ['Sushant Mishra', 'RR', 0.3, 0.9]]),
      ...S('Set 10', [['Yash Raj Punja', 'RR', 0.3, 0.3], ['Prashant Solanki', 'KKR', 0.3, 0.3], ['Vignesh Puthur', 'RR', 0.3, 0.3]]),
      ...S('Accelerated 1', [
        ['Pathum Nissanka', 'DC', 0.75, 4], ['Rahul Tripathi', 'KKR', 0.75, 0.75], ['Jason Holder', 'GT', 2, 7], ['Matthew Short', 'CSK', 1.5, 1.5],
        ['Tim Seifert', 'KKR', 1.5, 1.5], ['Mustafizur Rahman', 'KKR', 2, 9.2], ['Danish Malewar', 'MI', 0.3, 0.3], ['Akshat Raghuwanshi', 'LSG', 0.3, 2.2],
        ['Satvik Deswal', 'RCB', 0.3, 0.3], ['Aman Khan', 'CSK', 0.3, 0.4], ['Mangesh Yadav', 'RCB', 0.3, 5.2], ['Salil Arora', 'SRH', 0.3, 1.5],
        ['Ravi Singh', 'RR', 0.3, 0.95], ['Sakib Hussain', 'SRH', 0.3, 0.3], ['Mohammed Izhar', 'MI', 0.3, 0.3], ['Onkar Tarmale', 'SRH', 0.3, 0.3],
        ['Cooper Connolly', 'PBKS', 2, 3], ['Amit Kumar', 'SRH', 0.3, 0.3], ['Atharva Ankolekar', 'MI', 0.3, 0.3], ['Praful Hinge', 'SRH', 0.3, 0.3],
        ['Krains Fuletra', 'SRH', 0.3, 0.3], ['Sarthak Ranjan', 'KKR', 0.3, 0.3], ['Daksh Kamra', 'KKR', 0.3, 0.3],
      ]),
      ...S('Accelerated 2', [
        ['Sarfaraz Khan', 'CSK', 0.75, 0.75], ['Liam Livingstone', 'SRH', 2, 13], ['Rachin Ravindra', 'KKR', 2, 2], ['Akash Deep', 'KKR', 1, 1],
        ['Matt Henry', 'CSK', 2, 2], ['Shivam Mavi', 'SRH', 0.75, 0.75], ['Rahul Chahar', 'CSK', 1, 5.2], ['Ben Dwarshuis', 'PBKS', 1, 4.4],
        ['Jordan Cox', 'RCB', 0.75, 0.75], ['Josh Inglis', 'LSG', 2, 8.6], ['Lungi Ngidi', 'DC', 2, 2], ['Aman Rao', 'RR', 0.3, 0.3],
        ['Mayank Rawat', 'MI', 0.3, 0.3], ['Praveen Dubey', 'PBKS', 0.3, 0.3], ['Sahil Parakh', 'DC', 0.3, 0.3], ['Vishal Nishad', 'PBKS', 0.3, 0.3],
        ['Brijesh Sharma', 'RR', 0.3, 0.3], ['Jack Edwards', 'SRH', 0.5, 3],
      ]),
    ],
  },
];

// Highest auction prices in IPL history (bids, ₹ crore).
export const allTimeTopBids = [
  { player: 'Rishabh Pant', team: 'lsg', year: 2025, price: 27.0 },
  { player: 'Shreyas Iyer', team: 'pbks', year: 2025, price: 26.75 },
  { player: 'Cameron Green', team: 'kkr', year: 2026, price: 25.2 },
  { player: 'Mitchell Starc', team: 'kkr', year: 2024, price: 24.75 },
  { player: 'Venkatesh Iyer', team: 'kkr', year: 2025, price: 23.75 },
  { player: 'Pat Cummins', team: 'srh', year: 2024, price: 20.5 },
  { player: 'Sam Curran', team: 'pbks', year: 2023, price: 18.5 },
  { player: 'Matheesha Pathirana', team: 'kkr', year: 2026, price: 18.0 },
  { player: 'Arshdeep Singh', team: 'pbks', year: 2025, price: 18.0 },
  { player: 'Yuzvendra Chahal', team: 'pbks', year: 2025, price: 18.0 },
];

// Latest known contract fee per player (₹ crore). Kept apart from auction bids and from model estimates.
export interface Contract { amount: number; season: number; type: 'Auction' | 'Retention' | 'Trade'; verified: boolean; note?: string }
const C = (amount: number, season: number, type: Contract['type'], verified = false, note?: string): Contract => ({ amount, season, type, verified, note });

export const contracts: Record<string, Contract> = {
  // From the IPL 2026 auction (verified against the published sold list)
  ...Object.fromEntries((auctions[1].sales ?? []).map((s) => [s.player, C(s.price, 2026, 'Auction', true,
    s.player === 'Cameron Green' ? 'Bid ₹25.20 Cr; salary reported capped at ₹18 Cr for overseas mini-auction buys' : undefined)])),
  // Retentions for IPL 2025 (compiled, pending verification)
  'Virat Kohli': C(21, 2025, 'Retention'), 'Rajat Patidar': C(11, 2025, 'Retention'), 'Yash Dayal': C(5, 2025, 'Retention'),
  'Jasprit Bumrah': C(18, 2025, 'Retention'), 'Suryakumar Yadav': C(16.35, 2025, 'Retention'), 'Hardik Pandya': C(16.35, 2025, 'Retention'),
  'Rohit Sharma': C(16.3, 2025, 'Retention'), 'Tilak Varma': C(8, 2025, 'Retention'),
  'Ruturaj Gaikwad': C(18, 2025, 'Retention'), 'Shivam Dube': C(12, 2025, 'Retention'),
  'Rinku Singh': C(13, 2025, 'Retention'), 'Varun Chakaravarthy': C(12, 2025, 'Retention'), 'Sunil Narine': C(12, 2025, 'Retention'),
  'Harshit Rana': C(4, 2025, 'Retention'), 'Ramandeep Singh': C(4, 2025, 'Retention'),
  'Yashasvi Jaiswal': C(18, 2025, 'Retention'), 'Riyan Parag': C(14, 2025, 'Retention'), 'Dhruv Jurel': C(14, 2025, 'Retention'),
  'Sandeep Sharma': C(4, 2025, 'Retention'), 'Shimron Hetmyer': C(11, 2025, 'Retention'),
  'Heinrich Klaasen': C(23, 2025, 'Retention'), 'Pat Cummins': C(18, 2025, 'Retention'), 'Abhishek Sharma': C(14, 2025, 'Retention'),
  'Travis Head': C(14, 2025, 'Retention'), 'Nitish Kumar Reddy': C(6, 2025, 'Retention'),
  'Axar Patel': C(16.5, 2025, 'Retention'), 'Tristan Stubbs': C(10, 2025, 'Retention'), 'Abishek Porel': C(4, 2025, 'Retention'),
  'Shashank Singh': C(5.5, 2025, 'Retention'), 'Prabhsimran Singh': C(4, 2025, 'Retention'),
  'Rashid Khan': C(18, 2025, 'Retention'), 'Shubman Gill': C(16.5, 2025, 'Retention'), 'Sai Sudharsan': C(8.5, 2025, 'Retention'),
  'Rahul Tewatia': C(4, 2025, 'Retention'), 'Shahrukh Khan': C(4, 2025, 'Retention'),
  'Nicholas Pooran': C(21, 2025, 'Retention'), 'Mayank Yadav': C(11, 2025, 'Retention'), 'Mohsin Khan': C(4, 2025, 'Retention'), 'Ayush Badoni': C(4, 2025, 'Retention'),
  // IPL 2025 auction (compiled, pending verification)
  'Shreyas Iyer': C(26.75, 2025, 'Auction'), 'Arshdeep Singh': C(18, 2025, 'Auction', false, 'Bought back using Right to Match'),
  'Yuzvendra Chahal': C(18, 2025, 'Auction'), 'Jos Buttler': C(15.75, 2025, 'Auction'), 'KL Rahul': C(14, 2025, 'Auction'),
  'Trent Boult': C(12.5, 2025, 'Auction'), 'Jofra Archer': C(12.5, 2025, 'Auction'), 'Josh Hazlewood': C(12.5, 2025, 'Auction'),
  'Mohammed Siraj': C(12.25, 2025, 'Auction'), 'Mitchell Starc': C(11.75, 2025, 'Auction'), 'Phil Salt': C(11.5, 2025, 'Auction'),
  'Ishan Kishan': C(11.25, 2025, 'Auction'), 'Jitesh Sharma': C(11, 2025, 'Auction'), 'Marcus Stoinis': C(11, 2025, 'Auction'),
  'Bhuvneshwar Kumar': C(10.75, 2025, 'Auction'), 'Kagiso Rabada': C(10.75, 2025, 'Auction'), 'T Natarajan': C(10.75, 2025, 'Auction'),
  'Noor Ahmad': C(10, 2025, 'Auction'), 'Avesh Khan': C(9.75, 2025, 'Auction'), 'Prasidh Krishna': C(9.5, 2025, 'Auction'),
  'Deepak Chahar': C(9.25, 2025, 'Auction'), 'Harshal Patel': C(8, 2025, 'Auction'), 'Mukesh Kumar': C(8, 2025, 'Auction'),
  'Marco Jansen': C(7, 2025, 'Auction'), 'Rasikh Salam Dar': C(6, 2025, 'Auction'), 'Krunal Pandya': C(5.75, 2025, 'Auction'),
  'Will Jacks': C(5.25, 2025, 'Auction'), 'Naman Dhir': C(5.25, 2025, 'Auction'), 'Khaleel Ahmed': C(4.8, 2025, 'Auction'),
  'Priyansh Arya': C(3.8, 2025, 'Auction'), 'Ashutosh Sharma': C(3.8, 2025, 'Auction'), 'Mitchell Marsh': C(3.4, 2025, 'Auction'),
  'Anshul Kamboj': C(3.4, 2025, 'Auction'), 'Washington Sundar': C(3.2, 2025, 'Auction'), 'Tim David': C(3, 2025, 'Auction'),
  'Aiden Markram': C(2, 2025, 'Auction'), 'Devdutt Padikkal': C(2, 2025, 'Auction'), 'Eshan Malinga': C(1.2, 2025, 'Auction'),
  'Vaibhav Sooryavanshi': C(1.1, 2025, 'Auction'), 'Ryan Rickelton': C(1, 2025, 'Auction'), 'Rishabh Pant': C(27, 2025, 'Auction'),
  // Trades ahead of IPL 2026 (fees as reported)
  'Sanju Samson': C(18, 2026, 'Trade'), 'Ravindra Jadeja': C(14, 2026, 'Trade', false, 'Fee revised from ₹18 Cr on moving to RR'),
  'Sam Curran': C(2.4, 2026, 'Trade'), 'Mohammed Shami': C(10, 2026, 'Trade'), 'Shardul Thakur': C(2, 2026, 'Trade'),
  'Sherfane Rutherford': C(2.6, 2026, 'Trade'), 'Nitish Rana': C(4.2, 2026, 'Trade'),
};

export const fmtCr = (cr: number) => (cr >= 1 ? `₹${cr.toFixed(2).replace(/\.00$/, '')} Cr` : `₹${Math.round(cr * 100)} L`);
