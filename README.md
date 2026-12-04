<div align="center">

<img src="docs/hero.svg" alt="Innings: every IPL player, his price and his record, ball by ball. 19 seasons, 1,242 matches, 964 player profiles." width="100%"/>

<br/>

[![Live](https://img.shields.io/badge/live-innings.netlify.app-A8261C?style=for-the-badge)](https://innings.netlify.app)
![Astro](https://img.shields.io/badge/Astro-static-BC52EE?style=for-the-badge&logo=astro&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)

**[Why](#01--why-it-exists)** ·
**[What's inside](#02--whats-inside)** ·
**[The data](#03--the-data)** ·
**[Design](#04--design)** ·
**[Where it stands](#05--where-it-stands)**

</div>

---

## 01 · Why it exists

Football fans have [Transfermarkt](https://www.transfermarkt.com): every player's value, contract and transfer history in one place. IPL fans have scattered scorecards and auction news. **Innings** is the IPL's version: who every player is, what he's paid, what he'd fetch at an auction today, and what he's actually done, counted ball by ball from every match since 2008.

## 02 · What's inside

| | |
|---|---|
| 🧑 **964 player profiles** | Every player who has appeared in an IPL match: career stats, salary history, teams, and a market value |
| 💰 **Market values** | What each player would cost at an auction today, never below his salary. *Worth more than they're paid* ranks the biggest gaps |
| 🔨 **Auctions** | 19 auctions and ₹3,829 Cr of spending, every buy and fee, plus the **2027 auction**: the full 282-player auction list with base prices, purses left, players released and retentions |
| 🔁 **Trades** | The trade window before each auction, including swaps and multi-player deals |
| 🏆 **Seasons** | All 19 seasons: champions, Orange and Purple Caps, award cards, numbers and squads |
| 📊 **Records** | Highest totals, best figures, fastest fifties and hundreds, partnerships and a **Hall of Fame** with five strict bars |
| 🏟️ **Teams** | All 15 franchises, including the five defunct ones, with season-by-season squads, kits and coaches |
| ⚖️ **Compare and follow** | Compare players side by side, and follow players and teams on your device |

## 03 · The data

```mermaid
flowchart LR
  A["Cricsheet<br/>ball-by-ball data<br/>1,242 matches"] --> B["Python build scripts<br/>stats · records · profiles"]
  C["Auction and contract<br/>records 2008–2026"] --> B
  B --> D["JSON data files"]
  D --> E["Astro static build<br/>1,516 pages"]
  E --> F["Netlify"]
  G["ESPNcricinfo"] -. cross-check .-> B
```

- **Match stats** are computed from [Cricsheet](https://cricsheet.org)'s ball-by-ball data (ODbL), not copied from a stats site.
- **Cross-checked:** IPL records were checked against ESPNcricinfo and match. One known difference: Innings counts wicketkeeping catches as catches, and Cricinfo's fielding list leaves them out.
- **Money:** contract and fee history for every season's squad, and the complete 2026 auction (all 77 buys).
- **2027 auction list:** all 282 shortlisted players from the official IPL list of 3 December 2026, checked against the IPL's own counts.

## 04 · Design

**"Scorebook"**: an editorial look inspired by a printed scorebook. Warm paper, ink, hairline rules and a single ball-red accent, set in Newsreader and Schibsted Grotesk (both self-hosted).

- **No player photos.** Players appear as numbered jerseys in kit colours: their current club, their last club if they've been released, or their most-played club on a hanger if they've retired.
- **Visuals first, tables kept.** Every section leads with illustrated cards and number strips, and the full tables follow for people who want the detail.
- **Motion with a purpose only**, and none for people who prefer reduced motion.

## 05 · Where it stands

|  |  |
|---|---|
| **Status** | Live at [innings.netlify.app](https://innings.netlify.app) |
| **Coverage** | IPL 2008–2026, plus the 2027 auction list (auction on 16 December 2026). The data model is built to add other leagues later |
| **Size** | 1,516 static pages, no server and no database |
| **Next** | 2027 auction results on 16 December, a custom domain, and refreshed market values after the auction |

## 06 · How it was built

I wrote the brief as a product spec (scope, sources, design rules and what to leave out) and built Innings with Claude in **Nov 2026**, one version at a time, with every number checked against a second source.

<details>
<summary><b>Run it locally</b></summary>

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Data scripts live in `scripts/` (Python 3). Generated data is committed in `src/data/gen/`, so a build needs only Node.

</details>

---

<div align="center">
<sub>Built by <a href="https://www.omkarpatil.in">Omkar Patil</a> · Founder, <a href="https://ezzbill.com">EZZ BILL</a> · Match data © <a href="https://cricsheet.org">Cricsheet</a>, ODbL · Not affiliated with the IPL or BCCI</sub>
</div>
