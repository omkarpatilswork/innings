// The first-visit tour and the Guide page share this content. Screenshots live in public/tour/ (made by scripts/tour-shots.py).
export interface TourStep {
  id: string; kicker: string; title: string; text: string; chips: string[];
  href: string; link: string; example?: { label: string; rows: [string, string][]; note: string };
}

export const TOUR: TourStep[] = [
  { id: 'welcome', kicker: 'Welcome to Innings', title: 'The IPL, all in one place.', href: '/', link: 'Home',
    text: 'Think Transfermarkt, for the IPL: every player, team, season and auction since 2008, with a market value for every player. Independent, free, no sign-up.',
    chips: ['964 players', '19 seasons', '1,242 matches'] },
  { id: 'players', kicker: 'Players', title: 'Every player, and what he\'s worth.', href: '/players/virat-kohli/', link: 'Open a player',
    text: 'Career numbers, every IPL fee, and the teams he has played for. Tap Follow on any player or team to keep them on your home page.',
    chips: ['Career numbers', 'Transfer history', 'Follow'] },
  { id: 'value', kicker: 'Market value vs salary', title: 'What he\'s paid, and what he\'s worth.', href: '/players/market-values/', link: 'See all market values',
    text: 'Salary is what his franchise pays him for the season: his auction or retention fee. Market value is our estimate of what he would fetch at an auction today, from his record, age and role, and never below his salary. The gap shows who is a bargain.',
    chips: ['Working shown', 'Bargains', 'Updated each season'],
    example: { label: 'Biggest bargain in 2027', rows: [['Salary', '₹1.1 Cr'], ['Market value', '₹26.75 Cr']], note: 'Vaibhav Sooryavanshi, Rajasthan Royals' } },
  { id: 'teams', kicker: 'Teams and seasons', title: 'Every squad, every season.', href: '/teams/mumbai-indians/', link: 'Open a team',
    text: 'Pick a year on any team for that season\'s squad and captain, the trophies it won and its Orange and Purple Caps.',
    chips: ['Squads since 2008', 'Captains', 'Trophies and caps'] },
  { id: 'compare', kicker: 'Compare and records', title: 'Settle the argument.', href: '/compare/?p=virat-kohli,rohit-sharma', link: 'Compare players',
    text: 'Put up to four players side by side, with the better figure in each row marked, and share the link. Records are counted from the ball-by-ball record of every match.',
    chips: ['Up to 4 players', 'Shareable link', 'All-time records'] },
  { id: 'auctions', kicker: 'Auctions', title: 'Auction season, covered.', href: '/auctions/2027/', link: 'See the 2027 auction',
    text: 'The 2027 list of 282 players, what every team has left to spend, and every auction since 2008. The countdown runs to the hammer on 16 December.',
    chips: ['2027 auction list', 'Purses and slots', 'Every auction'] },
  { id: 'builder', kicker: 'Squad Builder', title: 'Build your team\'s squad.', href: '/squad-builder/', link: 'Try Squad Builder',
    text: 'Spend your team\'s real purse on the auction list, name your squad and share it. Post it to the Squad Wall for other fans to like and argue over.',
    chips: ['Real purses', 'Share image', 'Squad Wall'] },
];

export const WALL_STEP = { id: 'wall', kicker: 'Squad Wall', title: 'Post it, like it, argue about it.', href: '/squad-builder/wall/', link: 'Open the Squad Wall',
  text: 'Sign in with Google or an email link to post squads, like them and comment. Reading and sharing never need an account.' };
