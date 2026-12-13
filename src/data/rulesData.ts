export interface RuleItem {
  code: string;
  title: string;
  description: string;
  penalty: string;
}

export interface RuleSection {
  id: string;
  eyebrow: string;
  title: string;
  accent: 'amber' | 'violet' | 'cyan';
  rules: RuleItem[];
}

export interface RuleHighlight {
  label: string;
  value: string;
  accent?: boolean;
}

export const RULES_HIGHLIGHTS: RuleHighlight[] = [
  { label: 'Language', value: 'English' },
  { label: 'Warn Limit', value: '5 / 5', accent: true },
  { label: 'Chat Jail', value: '30m' },
  { label: 'Bail Cost', value: '5 Lvl' },
];

export const RULES_SECTIONS: RuleSection[] = [
  {
    id: 'rules-gc',
    eyebrow: 'Main Group Chat',
    title: 'PLATO COMMUNITY',
    accent: 'cyan',
    rules: [
      {
        code: '01',
        title: 'Respect All Members & Staff',
        description:
          'Keep banter fun and friendly. Harassment, personal attacks, bullying, or toxic drama toward players or staff will not be tolerated.',
        penalty: 'Warning / Removal',
      },
      {
        code: '02',
        title: 'English-Only Main Chat',
        description:
          'Nova Blaze is an English-speaking Plato community. Keep Main GC conversations in English so every member and ZENO 2.0 can follow along.',
        penalty: 'Auto-Warning',
      },
      {
        code: '03',
        title: 'No Profanity, Slurs or Bypasses',
        description:
          'Cursing, slurs, or disguised leetspeak bypasses (substituting numbers or symbols) are detected automatically by ZENO Sentinel.',
        penalty: 'Instant Warning',
      },
      {
        code: '04',
        title: 'No Spam, Flooding or Unauthorized Links',
        description:
          'Do not flood messages, spam bot commands, or drop external group invites or links without prior Owner or Admin approval.',
        penalty: 'Warning / Mute',
      },
      {
        code: '05',
        title: 'No NSFW or Scam Content',
        description:
          'Zero tolerance for NSFW media, account-trading scams, impersonation, or phishing links across Plato, Discord, or Instagram.',
        penalty: 'Permanent Ban',
      },
    ],
  },
  {
    id: 'rules-zeno',
    eyebrow: 'ZENO 2.0 Sentinel',
    title: 'WARNINGS, JAIL & XP',
    accent: 'violet',
    rules: [
      {
        code: '06',
        title: '5-Warning Chat Jail System',
        description:
          'Reaching 5/5 warnings automatically places you in Chat Jail for 30 minutes — pausing ZENO commands and XP gains until your timer clears.',
        penalty: '30m Block',
      },
      {
        code: '07',
        title: 'Posting Bail With /bail',
        description:
          'Need out early? Use /bail or /bail @friend to sacrifice 5 XP Levels, immediately clearing warnings (0/5) and releasing the player from Chat Jail.',
        penalty: '-5 XP Levels',
      },
      {
        code: '08',
        title: 'Fair XP & Monthly Leaderboard',
        description:
          'XP is earned naturally through active group participation (45s anti-spam cooldown, 250 XP/level). XP farming, alt boosting, or spam bursts result in XP revokes.',
        penalty: 'XP Revoke',
      },
    ],
  },
  {
    id: 'rules-tourney',
    eyebrow: 'Events & Rewards',
    title: 'TOURNAMENTS & PRIZES',
    accent: 'amber',
    rules: [
      {
        code: '09',
        title: 'On-Time Check-In & Fair Play',
        description:
          'Join your scheduled Plato tournament matches on time with your registered handle. Cheating, teaming, or stalling rounds results in disqualification.',
        penalty: 'Disqualification',
      },
      {
        code: '10',
        title: 'Submit Clear Match Proof',
        description:
          'Report match wins promptly with clear Plato victory screenshots as directed by Tournament & Event Managers (@Dice & @zuriah).',
        penalty: 'Round Forfeit',
      },
      {
        code: '11',
        title: 'Claim Prizes Within The Window',
        description:
          'Once results post in the Winners list, find your name, add the designated prize distributor, and claim within the active window. Unclaimed prizes expire after the deadline.',
        penalty: 'Prize Expiry',
      },
    ],
  },
];
