export type StaffTier =
  | 'founder'
  | 'owner'
  | 'admin'
  | 'moderator'
  | 'volunteer'
  | 'tech';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  tier: StaffTier;
  image: string;
}

export interface StaffSectionGroup {
  id: StaffTier;
  title: string;
  members: StaffMember[];
}

export const ABOUT_STAFF_GROUPS: StaffSectionGroup[] = [
  {
    id: 'founder',
    title: 'FOUNDER',
    members: [
      {
        id: 'tuhin',
        name: 'TUHIN',
        role: 'Founder',
        tier: 'founder',
        image: '/staff/01-tuhin.webp',
      },
    ],
  },
  {
    id: 'owner',
    title: 'OWNERS',
    members: [
      {
        id: 'dice',
        name: 'Dice',
        role: 'Owner',
        tier: 'owner',
        image: '/staff/02-dice.webp',
      },
      {
        id: 'kimche3e',
        name: 'Kimche3e',
        role: 'Owner',
        tier: 'owner',
        image: '/staff/03-kimche3e.webp',
      },
      {
        id: 'theoggoose',
        name: 'TheOGGoose',
        role: 'Owner',
        tier: 'owner',
        image: '/staff/04-theoggoose.webp',
      },
      {
        id: 'zuriah',
        name: 'zuriah',
        role: 'Owner',
        tier: 'owner',
        image: '/staff/05-zuriah.webp',
      },
      {
        id: 'x1_i',
        name: 'X1_i',
        role: 'Owner',
        tier: 'owner',
        image: '/staff/06-x1_i.webp',
      },
    ],
  },
  {
    id: 'admin',
    title: 'ADMINS',
    members: [
      {
        id: 'babybee',
        name: 'BabyBee',
        role: 'Admin',
        tier: 'admin',
        image: '/staff/07-babybee.webp',
      },
      {
        id: 'zeuss',
        name: 'Zeuss',
        role: 'Admin',
        tier: 'admin',
        image: '/staff/08-zeuss.webp',
      },
      {
        id: 'diviii',
        name: 'diviii',
        role: 'Admin',
        tier: 'admin',
        image: '/staff/09-diviii.webp',
      },
      {
        id: 'viinay',
        name: 'Viinay',
        role: 'Admin',
        tier: 'admin',
        image: '/staff/10-viinay.webp',
      },
      {
        id: 'phew',
        name: 'phew',
        role: 'Admin',
        tier: 'admin',
        image: '/staff/11-phew.webp',
      },
    ],
  },
  {
    id: 'moderator',
    title: 'MODERATORS',
    members: [
      {
        id: 'ad4rshh',
        name: 'AD4RSHH',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/12-ad4rshh.webp',
      },
      {
        id: 'kithv',
        name: 'kithv',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/13-kithv.webp',
      },
      {
        id: 'elevxn',
        name: 'elevxn',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/14-elevxn.webp',
      },
      {
        id: 'eyn',
        name: 'eyn',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/15-eyn.webp',
      },
      {
        id: 'zo1r',
        name: 'ZO1R',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/16-zo1r.webp',
      },
      {
        id: 'srzt',
        name: 'srzt',
        role: 'Moderator',
        tier: 'moderator',
        image: '/staff/17-srzt.webp',
      },
    ],
  },
  {
    id: 'volunteer',
    title: 'VOLUNTEERS',
    members: [
      {
        id: 'eos',
        name: 'eos',
        role: 'Volunteer',
        tier: 'volunteer',
        image: '/staff/18-eos.webp',
      },
      {
        id: 'afrizzle',
        name: 'Afrizzle',
        role: 'Volunteer',
        tier: 'volunteer',
        image: '/staff/19-afrizzle.webp',
      },
    ],
  },
  {
    id: 'tech',
    title: 'TECHNICAL LEAD',
    members: [
      {
        id: 'hawtshot',
        name: 'Hawtshot',
        role: 'Technical lead',
        tier: 'tech',
        image: '/staff/20-hawtshot.webp',
      },
    ],
  },
];
