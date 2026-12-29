import type { AnatomyItem, ChapterIndex, CookieAssortment, CookieFlavor, StoryMilestone } from '../types/crumble';

export const MEDIA_ASSETS = {
  heroPoster: '/media/img-01-hero-poster.jpg',
  heroVideo: '/media/vid-01-cookie-hero.mp4',
  boxFlatlay: '/media/img-02-box-flatlay.jpg',
  bakeryStack: '/media/img-03-bakery-stack.jpg',
} as const;

export const OFFICIAL_LINKS = {
  productPage: 'https://crumblepakistan.com/products/salted-caramel-brownie-cookie',
  homepage: 'https://crumblepakistan.com',
  localDelivery: 'https://crumblelocal.com',
  email: 'info@crumblepakistan.com',
} as const;

export const PACK_PRICES: Record<4 | 8, number> = {
  4: 1950,
  8: 3750,
};

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export const CHAPTER_META: Record<
  ChapterIndex,
  { indexLabel: string; shortLabel: string; title: string; anchorU: number }
> = {
  1: { indexLabel: '01 / 04', shortLabel: 'ARRIVAL', title: 'Arrival', anchorU: 0 },
  2: { indexLabel: '02 / 04', shortLabel: 'MOLTEN CENTER', title: 'Molten Center', anchorU: 48 },
  3: { indexLabel: '03 / 04', shortLabel: 'ANATOMY', title: 'What Goes Inside', anchorU: 81 },
  4: { indexLabel: '04 / 04', shortLabel: 'FINISH & CRAVE', title: 'Finish & Crave', anchorU: 122 },
};

export const COOKIE_FLAVORS: CookieFlavor[] = [
  {
    id: 'salted-caramel-brownie',
    name: 'Salted Caramel Brownie Cookie',
    shortName: 'Salted Caramel',
    shortCode: 'SC',
    badge: 'Monthly Drop',
    rating: { score: 5.0, reviews: 3 },
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Crinkly dark brownie dough oozing warm golden salted caramel & flaky sea salt.',
    chipColor: '#26130C',
    ringColor: '#FFB74A',
    isFeaturedDrop: true,
  },
  {
    id: 'classic-chocolate-chip',
    name: 'Classic Chocolate Chip',
    shortName: 'Classic Chip',
    shortCode: 'CC',
    badge: 'Best Seller',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Golden brown-butter dough loaded with chunky semi-sweet chocolate pools.',
    chipColor: '#8B5A2B',
    ringColor: '#D98B2B',
  },
  {
    id: 'smores-cookies',
    name: "S'Mores Cookies",
    shortName: "S'Mores",
    shortCode: 'SM',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Toasted marshmallow crown, dark fudge center, and graham crunch.',
    chipColor: '#4E2A1E',
    ringColor: '#F3DFC1',
  },
  {
    id: 'kunafa-chocolate',
    name: 'Kunafa Chocolate',
    shortName: 'Kunafa Choc',
    shortCode: 'KC',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Crisp pistachio-kunafa kataifi core tucked inside rich dark cocoa dough.',
    chipColor: '#3B2314',
    ringColor: '#98B84E',
  },
  {
    id: 'lotus-lava',
    name: 'Lotus Lava',
    shortName: 'Lotus Lava',
    shortCode: 'LL',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Caramelized Biscoff biscuit crumble wrapped around a warm spiced spread core.',
    chipColor: '#9E5822',
    ringColor: '#E8A85A',
  },
  {
    id: 'chocolate-hazelnut-filled',
    name: 'Chocolate Hazelnut Filled',
    shortName: 'Choc Hazelnut',
    shortCode: 'CH',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Soft-baked cocoa cookie hiding a generous roasted chocolate-hazelnut center.',
    chipColor: '#3E2016',
    ringColor: '#C58B59',
  },
  {
    id: 'double-chocolate',
    name: 'Double Chocolate',
    shortName: 'Double Choc',
    shortCode: 'DC',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Deep Dutch-process cocoa crumb studded with melted dark & milk chunks.',
    chipColor: '#2B1610',
    ringColor: '#9B6B4F',
  },
  {
    id: 'chocolate-chip-walnut',
    name: 'Chocolate Chip Walnut',
    shortName: 'Choc Walnut',
    shortCode: 'CW',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Chunky bakery-style golden dough folded with toasted walnuts and dark chips.',
    chipColor: '#7A5130',
    ringColor: '#D6B185',
  },
  {
    id: 'midnight-cookies-cream',
    name: 'Midnight Cookies & Cream',
    shortName: 'Midnight C&C',
    shortCode: 'MC',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Velvety black-cocoa dough layered with white cream filling and biscuit crunch.',
    chipColor: '#1E1A22',
    ringColor: '#E5E2EC',
  },
  {
    id: 'peanut-butter',
    name: 'Peanut Butter',
    shortName: 'Peanut Butter',
    shortCode: 'PB',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    tastingNote: 'Rich roasted peanut butter crumb with a tender, savory-sweet melt.',
    chipColor: '#9C6B32',
    ringColor: '#E7C389',
  },
];

export const FLAVOR_MAP: Record<string, CookieFlavor> = Object.fromEntries(
  COOKIE_FLAVORS.map((f) => [f.id, f])
);

export const COOKIE_ASSORTMENTS: CookieAssortment[] = [
  {
    id: 'royal',
    name: 'The Royal Assortment',
    tagline: 'Signature Crowd-Pleaser Mix',
    description: 'Salted Caramel Brownie, Kunafa Chocolate, Lotus Lava & Classic Chocolate Chip.',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    defaultFlavorIdsBox4: [
      'salted-caramel-brownie',
      'kunafa-chocolate',
      'lotus-lava',
      'classic-chocolate-chip',
    ],
    defaultFlavorIdsBox8: [
      'salted-caramel-brownie',
      'salted-caramel-brownie',
      'kunafa-chocolate',
      'kunafa-chocolate',
      'lotus-lava',
      'lotus-lava',
      'classic-chocolate-chip',
      'classic-chocolate-chip',
    ],
  },
  {
    id: 'chocolate-lovers',
    name: "Chocolate Lovers' Assortment",
    tagline: 'Deep Dark Cocoa Curation',
    description: 'Salted Caramel Brownie, Double Chocolate, Chocolate Hazelnut Filled & Midnight C&C.',
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    defaultFlavorIdsBox4: [
      'salted-caramel-brownie',
      'double-chocolate',
      'chocolate-hazelnut-filled',
      'midnight-cookies-cream',
    ],
    defaultFlavorIdsBox8: [
      'salted-caramel-brownie',
      'salted-caramel-brownie',
      'double-chocolate',
      'double-chocolate',
      'chocolate-hazelnut-filled',
      'chocolate-hazelnut-filled',
      'midnight-cookies-cream',
      'midnight-cookies-cream',
    ],
  },
  {
    id: 'signature',
    name: 'Signature Assortment',
    tagline: 'Timeless Crumble Classics',
    description: "Classic Chocolate Chip, S'Mores Cookies, Chocolate Chip Walnut & Peanut Butter.",
    boxOf4PricePkr: 1950,
    boxOf8PricePkr: 3750,
    defaultFlavorIdsBox4: [
      'classic-chocolate-chip',
      'smores-cookies',
      'chocolate-chip-walnut',
      'peanut-butter',
    ],
    defaultFlavorIdsBox8: [
      'classic-chocolate-chip',
      'classic-chocolate-chip',
      'smores-cookies',
      'smores-cookies',
      'chocolate-chip-walnut',
      'chocolate-chip-walnut',
      'peanut-butter',
      'peanut-butter',
    ],
  },
];

export const ANATOMY_ITEMS: AnatomyItem[] = [
  {
    id: '01',
    title: 'Crinkly Brownie Crust',
    shortTitle: 'Crinkly Crust',
    descriptor: 'Paper-thin crackled dark cocoa shell baked to a crisp edge',
    mobileDescriptor: 'Crackled dark shell',
    side: 'left',
    desktopCoords: {
      tagX: 22.8,
      tagY: 34.0,
      elbowX: 32.5,
      elbowY: 34.0,
      dotX: 41.5,
      dotY: 37.5,
    },
    mobilePin: { x: 35, y: 36 },
  },
  {
    id: '02',
    title: 'Melted Chocolate Chunks',
    shortTitle: 'Chocolate Chunks',
    descriptor: 'Generous semi-sweet dark pockets folded throughout',
    mobileDescriptor: 'Semi-sweet pockets',
    side: 'left',
    desktopCoords: {
      tagX: 22.8,
      tagY: 52.0,
      elbowX: 31.2,
      elbowY: 52.0,
      dotX: 39.2,
      dotY: 51.5,
    },
    mobilePin: { x: 30, y: 52 },
  },
  {
    id: '03',
    title: 'Dense Fudgy Core',
    shortTitle: 'Fudgy Core',
    descriptor: 'Slow-baked dark brownie crumb with rich chocolate pull',
    mobileDescriptor: 'Dark brownie crumb',
    side: 'left',
    desktopCoords: {
      tagX: 22.8,
      tagY: 70.0,
      elbowX: 33.0,
      elbowY: 70.0,
      dotX: 43.2,
      dotY: 63.0,
    },
    mobilePin: { x: 41, y: 66 },
  },
  {
    id: '04',
    title: 'Molten Salted Caramel',
    shortTitle: 'Molten Caramel',
    descriptor: 'Slow-simmered mirror-gloss amber ribbon pooling warm inside',
    mobileDescriptor: 'Glossy amber core',
    side: 'right',
    desktopCoords: {
      tagX: 77.2,
      tagY: 34.0,
      elbowX: 67.5,
      elbowY: 34.0,
      dotX: 52.0,
      dotY: 38.5,
    },
    mobilePin: { x: 52, y: 39 },
  },
  {
    id: '05',
    title: 'Flaky Sea Salt Crystals',
    shortTitle: 'Flaky Sea Salt',
    descriptor: 'Crisp white mineral flakes balancing rich fudge sweetness',
    mobileDescriptor: 'Crisp mineral finish',
    side: 'right',
    desktopCoords: {
      tagX: 77.2,
      tagY: 52.0,
      elbowX: 68.8,
      elbowY: 52.0,
      dotX: 57.5,
      dotY: 48.0,
    },
    mobilePin: { x: 61, y: 49 },
  },
  {
    id: '06',
    title: 'Warm Bakery Finish',
    shortTitle: 'Warm <60s Bake',
    descriptor: '10 days airtight freshness · microwave < 1 min until gooey',
    mobileDescriptor: 'Gooey in < 60s',
    side: 'right',
    desktopCoords: {
      tagX: 77.2,
      tagY: 70.0,
      elbowX: 67.0,
      elbowY: 70.0,
      dotX: 56.5,
      dotY: 63.0,
    },
    mobilePin: { x: 59, y: 64 },
  },
];

export const STORY_MILESTONES: StoryMilestone[] = [
  {
    step: '01',
    title: 'GIKI Dorm Rooms',
    location: 'Topi, Swabi · Origin',
    detail: 'Born in university dorm rooms — late-night small-batch experiments perfecting thick, chunky American-style bakery cookies.',
  },
  {
    step: '02',
    title: 'Campus Countertop & Home Kitchen',
    location: 'Grassroots Growth',
    detail: 'Word-of-mouth quickly turned dorm baking into a buzzing countertop display and dedicated home-kitchen bakehouse.',
  },
  {
    step: '03',
    title: 'Chaklala Scheme 3 Launch',
    location: 'Rawalpindi · First Commercial Store',
    detail: 'Opened Crumble’s first commercial bakery kitchen, establishing the iconic electric cobalt box and "Baked Fresh · Big Cookies" craft.',
  },
  {
    step: '04',
    title: 'Arena Mall Flagship & Nationwide Courier',
    location: 'Gulberg Greens, Islamabad · 7 Cities',
    detail: 'Expanded to Arena Mall, Gulberg Greens and launched nationwide sealed-box courier dispatch across Pakistan.',
  },
];

export const CRAFT_STEPS = [
  { code: '01', label: 'Small-Batch Bake', sub: 'Chunky dark brownie dough' },
  { code: '02', label: 'Molten Fill', sub: 'Slow-simmered salted caramel' },
  { code: '03', label: 'Sealed Fresh', sub: '10 days airtight shelf life' },
  { code: '04', label: 'Nationwide Box', sub: '7 Pakistani cities in 3–7 days' },
] as const;

export const PAKISTAN_CITIES = [
  'Rawalpindi',
  'Islamabad',
  'Karachi',
  'Lahore',
  'Multan',
  'Faisalabad',
  'Peshawar',
] as const;

export const ALLERGENS = [
  'Dairy',
  'Soy',
  'Eggs',
  'Wheat',
  'Walnuts',
  'Peanuts',
  'Hazelnuts',
] as const;
