export type PackSize = 4 | 8;

export type DrawerTabId = 'box' | 'menu' | 'story' | 'shipping';

export type ChapterIndex = 1 | 2 | 3 | 4;

export type ChromePolarity = 'light' | 'dark';

export interface CookieFlavor {
  id: string;
  name: string;
  shortName: string;
  shortCode: string;
  badge?: 'Monthly Drop' | 'Best Seller';
  rating?: { score: number; reviews: number };
  boxOf4PricePkr: 1950;
  boxOf8PricePkr?: 3750;
  tastingNote: string;
  chipColor: string;
  ringColor: string;
  isFeaturedDrop?: boolean;
}

export interface CookieAssortment {
  id: 'royal' | 'chocolate-lovers' | 'signature';
  name: string;
  tagline: string;
  description: string;
  boxOf4PricePkr: 1950;
  boxOf8PricePkr: 3750;
  defaultFlavorIdsBox4: [string, string, string, string];
  defaultFlavorIdsBox8: string[];
}

export interface AnatomyItem {
  id: '01' | '02' | '03' | '04' | '05' | '06';
  title: string;
  shortTitle: string;
  descriptor: string;
  mobileDescriptor: string;
  side: 'left' | 'right';
  desktopCoords: {
    tagX: number;
    tagY: number;
    elbowX: number;
    elbowY: number;
    dotX: number;
    dotY: number;
  };
  mobilePin: {
    x: number;
    y: number;
  };
}

export interface StoryMilestone {
  step: string;
  title: string;
  location: string;
  detail: string;
}

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface StatusToastMessage {
  id: number;
  text: string;
  action?: ToastAction;
}

export interface ChromeBandState {
  activeChapter: ChapterIndex;
  topLeftPolarity: ChromePolarity;
  topRightPolarity: ChromePolarity;
  bottomPolarity: ChromePolarity;
  useBottomSplitCapsule: boolean;
  isCh4Finale: boolean;
}
