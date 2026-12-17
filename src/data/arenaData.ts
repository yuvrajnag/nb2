export interface ArenaEventItem {
  id: string;
  title: string;
  schedule: string;
  date: string;
  timings: string;
  prizePool: string;
  prizeBreakdown: string[];
  theme: string;
  requirements: string;
  about: string;
  highlights: string[];
  category: 'themed' | 'bday';
  status: 'over' | 'live' | 'upcoming';
  /** Portrait poster for the 3-card Arena showcase strip */
  portraitImage?: string;
  /** Poster for the full events archive & detail modal */
  image: string;
}

export interface ArenaToolItem {
  id: 'bracket' | 'wheel' | 'contest' | 'list' | 'form';
  number: string;
  label: string;
  size: 'wide' | 'compact';
  summary: string;
  features: string[];
  actionLabel: string;
  actionHref?: string;
  internalRoute?: '/bracket' | '/wheel' | '/contest' | '/list' | '/forms' | '/leaderboard' | '/rules';
}

export const ARENA_EVENTS: ArenaEventItem[] = [
  {
    id: 'dbz-team-tour',
    title: 'DRAGON BALL Z — TEAM TOURNAMENT',
    schedule: 'COLLAB EVENT',
    date: 'Nova Blaze × Lucifer’s Lounge',
    timings: 'Reg Friday 2:00 PM GMT · Main Event Saturday 2:00 PM GMT',
    prizePool: '500 PIPS',
    prizeBreakdown: ['500 Pips Total Prize Pool — Team Tournament Champions'],
    theme: 'Nova Blaze × Lucifer’s Lounge Collaboration',
    requirements: 'Team Registration Friday 2:00 PM GMT',
    about:
      'An electrifying Nova Blaze × Lucifer’s Lounge collaboration! Squads powered up for the Dragon Ball Z Team Tournament battling across intense bracket rounds for a 500 Pips prize pool.',
    highlights: [
      'Official Nova Blaze × Lucifer’s Lounge cross-community collab',
      'Registration Friday 2:00 PM GMT · Main Event Saturday 2:00 PM GMT',
      '500 Pips prize pool contested by duo & squad teams',
    ],
    category: 'themed',
    status: 'over',
    portraitImage: '/arena/events/dbz-team-tour.jpg',
    image: '/arena/events/dbz-team-tour.jpg',
  },
  {
    id: 'dice-bday',
    title: "DICE'S BDAY BASH",
    schedule: 'NOV 29, 2026',
    date: '29th November 2026',
    timings: 'All-Day Celebration',
    prizePool: '1,300,000 COINS & 300 PIPS',
    prizeBreakdown: [
      '1,000,000+ Coins — Grand Birthday Giveaway & Tournaments',
      '3 × Black Star Giveaways + Lucky Wheel Reveal',
      '2 × Mixed Game Giveaways & 2 × Tournaments',
      '1 × Big Bingo Giveaway (145 Total Winners)',
    ],
    theme: '1 Million Coins Mega Birthday Bash',
    requirements: 'Dice B’day Frame Mandatory',
    about:
      'Nova Blaze’s biggest birthday celebration of the year! Dice’s Birthday Bash featured a massive 1,300,000 Coins & 300 Pips total prize pool across 3 Black Star giveaways, 2 Mixed GAs, 2 Tournaments, and a Big Bingo finale with 145 winners.',
    highlights: [
      '3 × Black Star Giveaways with Discord Lucky Spin reveal',
      '2 × Mixed Game Giveaways + 2 × Competitive Tournaments',
      '1 × Big Bingo Giveaway — 145 verified winners across Nova Blaze',
    ],
    category: 'bday',
    status: 'over',
    portraitImage: '/arena/events/dice-bday-portrait.webp',
    image: '/arena/events/dice-bday-sm.webp',
  },
  {
    id: 'hideo-bday',
    title: "HIDEO'S BIRTHDAY",
    schedule: 'NOV 7, 2026',
    date: '7th November 2026',
    timings: '3:00 PM GMT',
    prizePool: '300 PIPS',
    prizeBreakdown: ['100 Pips — Mixed Games', '200 Pips — Bingo Giveaway'],
    theme: 'Haikyuu!! Court Edition',
    requirements: 'Frame & Bio Mandatory',
    about:
      'Nova Blaze celebrated Hideo with a high-energy Haikyuu!!-themed birthday session packed with Mixed Games and a massive Bingo Giveaway for the entire Plato group.',
    highlights: [
      'Mixed Games lineup awarding 100 Pips to round winners',
      'Big Bingo Giveaway with 200 Pips in prizes',
      'Official Hideo Birthday Frame and Nova Blaze Bio required',
    ],
    category: 'bday',
    status: 'over',
    portraitImage: '/arena/events/hideo-bday-portrait.webp',
    image: '/arena/events/hideo-bday-sm.webp',
  },
  {
    id: 'zeno-drop',
    title: 'ZENO DROP',
    schedule: 'NOV 2026',
    date: 'November 2026',
    timings: 'Live Drop Event in Plato GC',
    prizePool: '1,500 PIPS',
    prizeBreakdown: ['1,500 Pips — Zeno Drop Community Rewards'],
    theme: 'Zeno AI Parachute Drop',
    requirements: 'Open to Nova Blaze Plato GC Members',
    about:
      'Zeno parachuted straight into Nova Blaze with a massive 1,500 Pips community drop! Packed with rapid-fire Plato games, surprise pip crates, and nonstop Zeno-powered hype.',
    highlights: [
      'Massive 1,500 Pips prize pool dropped across Nova Blaze GC',
      'Powered by Zeno AI with fast-paced community games',
      'One of Nova Blaze’s highest-reward themed events',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/zeno-drop-sm.webp',
  },
  {
    id: 'kora-bday',
    title: "KORA'S B'DAY EVENT",
    schedule: 'OCT 27–29, 2026',
    date: '27th – 29th October 2026',
    timings: '2:30 PM GMT Daily',
    prizePool: '1,500 PIPS',
    prizeBreakdown: [
      'Day 1 (27 Oct) — Plox GA & Tour + PFP Contest — 300 Pips',
      'Day 2 (28 Oct) — Big Bingo Day + Trivia — 500 Pips',
      'Day 3 (29 Oct) — Brawlbots Tour + Zeno’s GA + Insta GA — 700 Pips',
    ],
    theme: '3-Day Mega Birthday Festival',
    requirements: 'Frame & Bio Mandatory',
    about:
      'Three straight days of nonstop action celebrating Kora’s birthday with an epic 1,500 Pips prize pool spanning Plox, a PFP Contest, Big Bingo, Trivia, Brawlbots Tour, Zeno’s GA, and Instagram giveaways.',
    highlights: [
      'Day 1: Plox GA & Tour + PFP Contest — 300 Pips',
      'Day 2: Big Bingo Day + Trivia — 500 Pips',
      'Day 3: Brawlbots Tour + Zeno’s GA + Insta GA — 700 Pips',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/kora-bday-sm.webp',
  },
  {
    id: 'werewolf-hunt',
    title: 'WEREWOLF HUNT',
    schedule: 'OCT 16, 2026',
    date: '16th October 2026',
    timings: '3:00 PM GMT',
    prizePool: '500 PIPS',
    prizeBreakdown: ['500 Pips Combined — Werewolf Giveaway + Instagram Giveaway'],
    theme: 'Werewolf Hunt',
    requirements: 'Open to Nova Blaze Plato & Instagram Members',
    about:
      'A thrilling midnight social-deduction event featuring high-stakes Werewolf games in Plato GC paired with a community Instagram giveaway for a combined 500 Pips prize pool.',
    highlights: [
      '500 Pips total rewards across Plato Werewolf rounds & Instagram GA',
      'Fast-paced Werewolf lobbies hosted live in Nova Blaze GC',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/werewolf-hunt-sm.webp',
  },
  {
    id: 'aly-bday',
    title: "ALY'S BIRTHDAY",
    schedule: 'OCT 3, 2026',
    date: '3rd October 2026',
    timings: '3:30 PM GMT',
    prizePool: '250 PIPS',
    prizeBreakdown: ['250 Pips — Birthday Bingo Giveaway'],
    theme: 'Fast & Furious — Drifting Into A New Year',
    requirements: 'Bio: Happy B’day Aly | Nova Blaze',
    about:
      'Drifting into a new year Fast & Furious style! Nova Blaze threw a midnight street-racing themed Bingo Giveaway to celebrate Aly’s birthday with 250 Pips on the line.',
    highlights: [
      'Fast & Furious street-drift aesthetic across the community',
      '250 Pips Birthday Bingo Giveaway open to all members',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/aly-bday-sm.webp',
  },
  {
    id: 'beehide-glide',
    title: 'BEEHIDE GLIDE',
    schedule: 'SEP 27, 2026',
    date: '27th September 2026',
    timings: '3:00 PM GMT',
    prizePool: '200 PIPS',
    prizeBreakdown: ['200 Pips — Mixed Games Giveaway'],
    theme: 'Aviation Noir',
    requirements: 'No Frame Needed · Bio Only',
    about:
      'First-class vibes only. BeeHide Glide took off in Aviation Noir style with a sleek Mixed Games Giveaway offering 200 Pips with zero frame hassle.',
    highlights: [
      'Aviation Noir special edition themed evening',
      'Mixed Games Giveaway with 200 Pips total rewards',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/beehide-glide-sm.webp',
  },
  {
    id: '7-deadly-sins',
    title: '7 DEADLY SINS',
    schedule: 'SEP 20, 2026',
    date: '20th September 2026',
    timings: '4:30 AM – 7:30 PM GMT (15 Hours)',
    prizePool: '1,000 PIPS',
    prizeBreakdown: [
      '1,000 Pips Total across 7 Tournaments, 3 Bingo Giveaways & Instagram GAs',
      'MVP of the Day — +100 Extra Pips',
    ],
    theme: '7 Deadly Sins Marathon',
    requirements: 'No Frame Needed — Open to Everyone',
    about:
      'Nova Blaze’s legendary 15-hour non-stop mega marathon! Featuring 1,000 Pips across 7 back-to-back tournaments, 3 Bingo giveaways, Instagram drops, and an overall MVP points race.',
    highlights: [
      'Game Order: Ocho → Poker → Bingo → Soccer → Carrom → Brawlbots → Bingo → Plox → Ludo → Bingo',
      '15 continuous hours from 10:00 AM IST to 1:00 AM IST',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/7-deadly-sins-sm.webp',
  },
  {
    id: 'kurf-bday',
    title: "KURF'S BIRTHDAY",
    schedule: 'SEP 16, 2026',
    date: '16th September 2026',
    timings: '2:00 – 5:00 PM GMT',
    prizePool: '600 PIPS',
    prizeBreakdown: [
      '2v2 Brawlbots Tour — 100 Pips',
      'Mixed Game Giveaway + Trivia — 200 Pips',
      'Bingo Giveaway — 300 Pips',
    ],
    theme: 'The Matrix — Choose Your Game',
    requirements: 'Frame Mandatory',
    about:
      'Red pill or blue pill? Kurf’s Matrix-themed birthday celebration delivered 3 packed hours of 2v2 Brawlbots combat, Mixed Game giveaways, Trivia rounds, and a 300 Pips Bingo finale.',
    highlights: [
      '2v2 Brawlbots Tour (100 Pips) + Live Trivia (200 Pips)',
      'Grand Bingo Giveaway finale (300 Pips)',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/kurf-bday-sm.webp',
  },
  {
    id: 'soul-bday',
    title: "SOUL'S BIRTHDAY",
    schedule: 'SEP 13, 2026',
    date: '13th September 2026',
    timings: '3:00 PM GMT',
    prizePool: '60,000 COINS',
    prizeBreakdown: ['60,000 Coins — Mixed Game Giveaway'],
    theme: 'Starlit Roblox Celebration',
    requirements: 'Frame Mandatory',
    about:
      'Nova Blaze gathered to celebrate Soul’s birthday with a 60,000 Coins Mixed Game Giveaway across fan-favorite Plato game lobbies.',
    highlights: [
      '60,000 Coins total Mixed Game Giveaway prize pool',
      'Multiple fast-paced Plato game tabs starting at 3:00 PM GMT',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/soul-bday-sm.webp',
  },
  {
    id: 'tuhin-bday',
    title: "TUHIN'S BIRTHDAY",
    schedule: 'SEP 9, 2026',
    date: '9th September 2026',
    timings: '3:00 PM GMT',
    prizePool: '400 PIPS',
    prizeBreakdown: ['400 Pips — Red Dead Redemption Bingo Bonanza'],
    theme: 'Red Dead Event',
    requirements: 'GC Name in Bio · Frame Mandatory',
    about:
      'Saddle up for the Founder’s birthday! Tuhin’s Red Dead Redemption themed celebration featured a massive 400 Pips Bingo Bonanza for Nova Blaze members.',
    highlights: [
      '400 Pips Bingo Bonanza across back-to-back Bingo tabs',
      'Red Dead Event outlaw theme across the server',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/tuhin-bday-sm.webp',
  },
  {
    id: 'callmehas-bday',
    title: "CALLMEHAS'S BIRTHDAY",
    schedule: 'SEP 2, 2026',
    date: '2nd September 2026',
    timings: 'Reg 4:30 PM · Tour 5:00 PM GMT',
    prizePool: '100 PIPS',
    prizeBreakdown: ['1st Place — 60 Pips', '2nd Place — 40 Pips'],
    theme: 'Breaking Bad — Mixed Game Tour',
    requirements: '2v2 Team Registration at 4:30 PM GMT',
    about:
      'Cooking up pure competition! CallMeHas’s Breaking Bad themed birthday brought duo squads together for a strategic 2v2 Mixed Game Tour fighting for 100 Pips.',
    highlights: [
      '2v2 Mixed Game Tournament bracket',
      'Top 2 duos split 60 Pips and 40 Pips',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/callmehas-bday-sm.webp',
  },
  {
    id: 'cherry-bday',
    title: "CHERRY'S BIRTHDAY",
    schedule: 'SEP 1, 2026',
    date: '1st September 2026',
    timings: '3:00 PM GMT',
    prizePool: '200 PIPS',
    prizeBreakdown: ['200 Pips — Birthday Bingo Tabs'],
    theme: 'Cherry Glam Party',
    requirements: 'Frame Mandatory',
    about:
      'Sweet vibes and pure birthday chaos! Nova Blaze kicked off September celebrating Cherry with 200 Pips worth of live Bingo Tabs in the main group chat.',
    highlights: [
      '200 Pips distributed across live Birthday Bingo Tabs',
      'Official Cherry Birthday Frame mandatory',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/cherry-bday-sm.webp',
  },
  {
    id: 'monster-tour',
    title: 'MONSTER TOUR — BOYS VS GIRLS',
    schedule: 'AUG 26, 2026',
    date: '26th August 2026',
    timings: 'Reg 2:00 PM GMT',
    prizePool: '250 PIPS',
    prizeBreakdown: ['250 Pips — Match Monster Boys vs Girls Prize Pool'],
    theme: 'Match Monsters · Boys vs Girls',
    requirements: 'Hosted by Dice · Registration at 2:00 PM GMT',
    about:
      'Blue Wolves vs Pink Foxes! Hosted by Dice, the Match Monster Boys vs Girls Tournament pitted Nova Blaze’s sharpest Monster battlers against each other for a 250 Pips prize pool.',
    highlights: [
      'Official Plato Match Monsters tournament format',
      'Boys vs Girls faction rivalry hosted by @Dice',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/monster-tour-sm.webp',
  },
  {
    id: 'evrena-bday',
    title: "EVRENA'S BIRTHDAY",
    schedule: 'AUG 22, 2026',
    date: '22nd August 2026',
    timings: '3:00 PM GMT',
    prizePool: '300 PIPS',
    prizeBreakdown: ['250 Pips — Birthday Bingo Giveaway', '50 Pips — Profile Contest'],
    theme: 'Purr-fect Celebration',
    requirements: 'Frame Mandatory',
    about:
      'Bringing paw-sitive energy! Evrena’s birthday featured a cozy kitten-themed celebration with a 250 Pips Bingo bash plus a 50 Pips Profile Contest.',
    highlights: [
      '250 Pips Bingo Giveaway live in Nova Blaze GC',
      '50 Pips Creative Profile Contest',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/evrena-bday-sm.webp',
  },
  {
    id: 'zuriah-bday',
    title: "ZURIAH'S BIRTHDAY — HOGWARTS CUP",
    schedule: 'AUG 18, 2026',
    date: '18th August 2026',
    timings: 'Reg 2:00 PM · Tour 3:00 PM GMT',
    prizePool: '100 PIPS',
    prizeBreakdown: ['100 Pips — Awarded to the Winning Hogwarts House'],
    theme: 'Hogwarts 4-House Cup',
    requirements: '4 Houses: Gryffindor · Slytherin · Hufflepuff · Ravenclaw',
    about:
      'Hogwarts called and Nova Blaze answered! Members were sorted into Gryffindor, Slytherin, Hufflepuff, and Ravenclaw to battle for the 100 Pips House Cup.',
    highlights: [
      '4 Houses, 1 Cup, 1 Winner — full faction competition',
      '100 Pips prize awarded to the champion House',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/zuriah-bday-sm.webp',
  },
  {
    id: 'lucifer-bday',
    title: "LUCIFER'S BIRTHDAY",
    schedule: 'AUG 1–2, 2026',
    date: '1st – 2nd August 2026',
    timings: 'Sat 2:00 PM GMT · Sun Bingo GA',
    prizePool: '100+ PIPS',
    prizeBreakdown: [
      'Saturday — 100 Pips Bingo + 2v2 Partner Tour',
      'Sunday — Grand Birthday Bingo Giveaway',
    ],
    theme: 'The Devil Invites You',
    requirements: 'Event Frame Mandatory',
    about:
      'A grand gothic two-day weekend celebrating Lucifer! Saturday opened with 100 Pips Bingo followed immediately by a 2v2 Tour, before resuming on Sunday for a second Bingo Giveaway.',
    highlights: [
      '2-day weekend schedule across Saturday & Sunday',
      '100 Pips Bingo + 2v2 Partner Tour & Sunday Bingo GA',
    ],
    category: 'bday',
    status: 'over',
    image: '/arena/events/lucifer-bday-sm.webp',
  },
  {
    id: 'jasmine-bday',
    title: "JASMINE'S BIRTHDAY",
    schedule: 'JUL 25, 2026',
    date: '25th July 2026',
    timings: '3:00 PM GMT',
    prizePool: '120 PIPS',
    prizeBreakdown: ['120 Pips — Birthday Bingo Giveaway'],
    theme: 'Rose Gold Glamour',
    requirements: 'Official Birthday Frame Required',
    about:
      'Rose gold sparkle, disco lights, and nonstop Bingo! Nova Blaze celebrated Jasmine’s birthday with a 120 Pips Birthday Bingo Giveaway filled with community vibes.',
    highlights: ['120 Pips Birthday Bingo Giveaway at 3:00 PM GMT'],
    category: 'bday',
    status: 'over',
    image: '/arena/events/jasmine-bday-sm.webp',
  },
  {
    id: 'priya-bday',
    title: "PRIYA'S BIRTHDAY",
    schedule: 'JUL 14, 2026',
    date: '14th July 2026',
    timings: '4:00 PM GMT',
    prizePool: '100 PIPS',
    prizeBreakdown: ['100 Pips — Birthday Celebration & Community Games'],
    theme: 'Golden Sunset',
    requirements: 'Birthday Frame Required',
    about:
      'A golden-hour celebration thanking Priya for bringing nonstop warmth and energy to Nova Blaze GC, featuring 100 Pips in prizes and live party lobbies.',
    highlights: ['100 Pips birthday event rewards across Nova Blaze GC'],
    category: 'bday',
    status: 'over',
    image: '/arena/events/priya-bday-sm.webp',
  },
  {
    id: 'mystery-hunt',
    title: 'MYSTERY HUNT',
    schedule: 'JUL 8, 2026',
    date: '8th July 2026',
    timings: 'All-Day Registration & Bracket',
    prizePool: '130 PIPS',
    prizeBreakdown: ['1st Place — 70 Pips', '2nd Place — 40 Pips', '3rd Place — 20 Pips'],
    theme: 'Mystery Games · Hosted by Dice & Kim',
    requirements: 'Win 2v2 Ocho & Submit SS (First 16 Teams)',
    about:
      'Presented by Dice & Kim! Teams had to prove themselves by winning a 2v2 Ocho qualifier and submitting their screenshot to lock one of 16 tournament slots.',
    highlights: [
      'Exclusive 16-team bracket unlocked via 2v2 Ocho victory proof',
      'Top 3 teams won 70 Pips, 40 Pips, and 20 Pips',
    ],
    category: 'themed',
    status: 'over',
    image: '/arena/events/mystery-hunt-sm.webp',
  },
  {
    id: 'arizn-bday',
    title: "ARIZN'S BIRTHDAY",
    schedule: 'JUL 6, 2026',
    date: '6th July 2026',
    timings: '1:00 – 2:00 PM GMT',
    prizePool: '50 PIPS',
    prizeBreakdown: ['1st Highest Score — 30 Pips', '2nd Highest Score — 20 Pips'],
    theme: 'Dice Party Challenge',
    requirements: 'Submit Final Score SS + Nova GC Tab SS',
    about:
      'Another year, another legend! Arizn’s birthday kicked off with a fierce 1-hour Dice Party High-Score Challenge where the top two highest scores took home 50 Pips.',
    highlights: ['1-hour live Dice Party high-score sprint (1:00 – 2:00 PM GMT)'],
    category: 'bday',
    status: 'over',
    image: '/arena/events/arizn-bday-sm.webp',
  },
  {
    id: 'girls-vs-boys',
    title: 'GIRLS VS BOYS — GLOBAL CHAMPIONSHIP',
    schedule: 'JUL 5, 2026',
    date: '5th July 2026',
    timings: 'Sunday Championship',
    prizePool: 'CHAMPIONSHIP',
    prizeBreakdown: ['Kunoichi vs Shinobi Faction Championship'],
    theme: 'Naruto · Kunoichi vs Shinobi',
    requirements: 'Open to All Nova Blaze Faction Teams',
    about:
      'Strength meets skill, beauty meets will — Nova Blaze’s iconic Kunoichi vs Shinobi Global Championship brought both sides head-to-head in an epic Sunday clash.',
    highlights: ['Naruto-inspired Kunoichi (Girls) vs Shinobi (Boys) showdown'],
    category: 'themed',
    status: 'over',
    image: '/arena/events/girls-vs-boys-sm.webp',
  },
];

export const ARENA_TOOLS: ArenaToolItem[] = [
  {
    id: 'bracket',
    number: '01',
    label: 'BRACKET',
    size: 'wide',
    summary:
      'Generate single elimination, double elimination, round-robin, and group-stage brackets for up to 100 players with full-screen landscape view.',
    features: [
      'Auto-seeded 2 to 100 player brackets & 4 Challonge modes',
      'Live animated progress tree & rotatable fullscreen view',
      'Instant bracket announcements for Plato GC & Discord',
    ],
    actionLabel: 'Open Bracket',
    internalRoute: '/bracket',
  },
  {
    id: 'wheel',
    number: '02',
    label: 'WHEEL',
    size: 'wide',
    summary:
      'Spin the fair Nova Blaze lucky wheel for giveaways, random matchups, tiebreakers, and live community drops.',
    features: [
      'Bulk paste player lists directly from Plato chat',
      'Fair randomized spin physics & instant winner log',
      'Auto-remove previous winners for multi-round drops',
    ],
    actionLabel: 'Open Spin Wheel',
    internalRoute: '/wheel',
  },
  {
    id: 'contest',
    number: '03',
    label: 'CONTEST',
    size: 'wide',
    summary:
      'Host profile contests, avatar frame showcases, and community voting events with judge picks and live vote tallies.',
    features: [
      'Visual submission gallery with clean card previews',
      'Verified community voting & Judge Pick highlights',
      'Built for themed birthday & seasonal PFP battles',
    ],
    actionLabel: 'Open Contest',
    internalRoute: '/contest',
  },
  {
    id: 'list',
    number: '04',
    label: 'LIST',
    size: 'compact',
    summary:
      'Build clean spreadsheet-style winners lists, team rosters, verification sheets, and prize claim trackers right from your phone.',
    features: [
      'Add custom rows, columns, and verified/claimed checkboxes',
      'Instant Sheet & Mobile Card views with 1-tap paste',
      'Copy formatted lists for Plato chat or export CSV',
    ],
    actionLabel: 'Open List',
    internalRoute: '/list',
  },
  {
    id: 'form',
    number: '05',
    label: 'FORM',
    size: 'compact',
    summary:
      'Create custom tournament registrations, team builders, and staff applications with 9 field types and direct Bracket & Wheel sync.',
    features: [
      '9 field types, slot caps, progress bar & instant templates',
      'Visual response charts, CSV export & clean chat copy',
      'Send responses straight into Bracket or Spin Wheel in 1 tap',
    ],
    actionLabel: 'Open Forms',
    internalRoute: '/forms',
  },
];
