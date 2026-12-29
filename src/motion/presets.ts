export const DRAWER_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 36,
  mass: 0.9,
};

export const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.75,
};

export const MEDALLION_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
  mass: 0.7,
};

export const TOAST_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 32,
};

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
