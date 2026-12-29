import type { ChapterIndex, ChromeBandState, ChromePolarity } from '../types/crumble';

export const TOTAL_UNITS = 127;
export const SPRING_OM = 7.0;
export const SPRING_MAX_VEL = 48.0;

export const EDGE_1: [number, number] = [24, 38];
export const EDGE_2: [number, number] = [58, 70];
export const EDGE_3: [number, number] = [92, 104];

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function clamp01(val: number): number {
  return val < 0 ? 0 : val > 1 ? 1 : val;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

export function easeOutQuad(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) * (1 - c);
}

/**
 * Analytical critically damped spring (zeta = 1.0, OM = 7.0 rad/s)
 * with +/- 48 u/s velocity clamp and zero overshoot.
 */
export function stepCriticalSpring(
  currentU: number,
  targetU: number,
  velocity: number,
  rawDtSec: number
): { u: number; v: number; settled: boolean } {
  const dt = Math.min(Math.max(rawDtSec, 0.001), 0.05);
  const vClamped = clamp(velocity, -SPRING_MAX_VEL, SPRING_MAX_VEL);
  const x0 = currentU - targetU;
  const decay = Math.exp(-SPRING_OM * dt);
  const c2 = vClamped + SPRING_OM * x0;

  let nextU = targetU + (x0 + c2 * dt) * decay;
  let nextV = (vClamped - SPRING_OM * c2 * dt) * decay;

  nextV = clamp(nextV, -SPRING_MAX_VEL, SPRING_MAX_VEL);
  nextU = clamp(nextU, 0, TOTAL_UNITS);

  const settled = Math.abs(nextU - targetU) < 0.004 && Math.abs(nextV) < 0.02;
  if (settled) {
    return { u: targetU, v: 0, settled: true };
  }
  return { u: nextU, v: nextV, settled: false };
}

/**
 * Calibrated real-timestamp knots for vid-01-cookie-hero.mp4 (~8.0s duration)
 * [virtualScrollU, timestampSeconds]
 * - u=0..24: 0.00s -> 1.15s (intact crinkly brownie dome on basalt disk)
 * - u=24..58 (Ch 2 anchor u=48): 1.15s -> 2.75s (clean crack & thick molten caramel stretch ~2.55s)
 * - u=58..92 (Ch 3 anchor u=81): 2.75s -> 5.45s (glossy golden caramel ribbon pouring ~4.65s)
 * - u=92..127 (Ch 4 anchor u=122): 5.45s -> 7.75s (flaky sea salt rain 5.9s-6.9s, hero finish 7.2s-7.75s)
 */
const CALIBRATED_VIDEO_KNOTS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.0],
  [14, 0.62],
  [24, 1.15],
  [36, 1.88],
  [48, 2.52],
  [58, 2.75],
  [70, 3.68],
  [81, 4.65],
  [92, 5.45],
  [108, 6.45],
  [122, 7.52],
  [127, 7.75],
];

const REFERENCE_CLIP_DURATION = 8.0;

/**
 * Fritsch-Carlson Monotone Cubic Hermite Spline ensuring smooth, strictly
 * monotonic forward/reverse video scrubbing with zero local oscillation.
 */
function buildMonotoneSpline(knots: ReadonlyArray<readonly [number, number]>) {
  const n = knots.length;
  const xs = knots.map((k) => k[0]);
  const ys = knots.map((k) => k[1]);
  const ds: number[] = [];
  const ms: number[] = new Array(n).fill(0);

  for (let i = 0; i < n - 1; i++) {
    ds.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }

  ms[0] = ds[0];
  ms[n - 1] = ds[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (ds[i - 1] * ds[i] <= 0) {
      ms[i] = 0;
    } else {
      const hPrev = xs[i] - xs[i - 1];
      const hNext = xs[i + 1] - xs[i];
      const common = hPrev + hNext;
      ms[i] = (3 * common) / ((common + hNext) / ds[i - 1] + (common + hPrev) / ds[i]);
    }
  }

  // Enforce monotonicity constraint
  for (let i = 0; i < n - 1; i++) {
    if (ds[i] === 0) {
      ms[i] = 0;
      ms[i + 1] = 0;
    } else {
      const alpha = ms[i] / ds[i];
      const beta = ms[i + 1] / ds[i];
      const sq = alpha * alpha + beta * beta;
      if (sq > 9) {
        const tau = 3 / Math.sqrt(sq);
        ms[i] = tau * alpha * ds[i];
        ms[i + 1] = tau * beta * ds[i];
      }
    }
  }

  return function evaluate(u: number): number {
    const clampedU = clamp(u, xs[0], xs[n - 1]);
    let lo = 0;
    let hi = n - 2;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (clampedU < xs[mid]) {
        hi = mid - 1;
      } else if (clampedU > xs[mid + 1]) {
        lo = mid + 1;
      } else {
        lo = mid;
        break;
      }
    }
    const i = clamp(lo, 0, n - 2);
    const h = xs[i + 1] - xs[i];
    const t = (clampedU - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;

    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;

    return h00 * ys[i] + h10 * h * ms[i] + h01 * ys[i + 1] + h11 * h * ms[i + 1];
  };
}

const evaluateCalibratedSeconds = buildMonotoneSpline(CALIBRATED_VIDEO_KNOTS);

/**
 * Maps virtual scroll u in [0, 127] to target video timestamp in seconds,
 * scaling proportionally if actual media duration differs slightly from 8.0s.
 */
export function mapScrollUToVideoTime(u: number, actualDuration = REFERENCE_CLIP_DURATION): number {
  const safeDuration = actualDuration > 0.5 ? actualDuration : REFERENCE_CLIP_DURATION;
  const calibratedSec = evaluateCalibratedSeconds(u);
  const ratio = safeDuration / REFERENCE_CLIP_DURATION;
  return clamp(calibratedSec * ratio, 0, Math.max(0, safeDuration - 0.04));
}

/**
 * Maps virtual scroll u in [0, 127] to normalized video progress [0, 1] across
 * the usable calibrated sweep [0s .. 7.75s].
 */
export function mapScrollUToVideoProgress(u: number): number {
  const calibratedSec = evaluateCalibratedSeconds(u);
  return clamp01(calibratedSec / 7.75);
}

/**
 * Computes edge transition progress p_e1, p_e2, p_e3 in [0, 1]
 */
export function getEdgeProgress(u: number): { e1: number; e2: number; e3: number } {
  return {
    e1: smoothstep(EDGE_1[0], EDGE_1[1], u),
    e2: smoothstep(EDGE_2[0], EDGE_2[1], u),
    e3: smoothstep(EDGE_3[0], EDGE_3[1], u),
  };
}

/**
 * Computes exact independent chrome polarity states for top & bottom chrome bars
 * based on exact vertical backdrop-sheet passage behind y = 38px (top) and y = vh - 30px (bottom).
 * Note: Vertical 50/50 split on Chapter 2 applies strictly at Desktop (>= 1024px);
 * Mobile & Portrait Tablet (< 1024px) use Top Cream / Bottom Cobalt split.
 */
export function computeChromeBandState(
  u: number,
  viewportHeight: number,
  isDesktop: boolean
): ChromeBandState {
  const vh = Math.max(viewportHeight, 480);
  const { e1, e2, e3 } = getEdgeProgress(u);

  const bottomThreshold = 30 / vh;
  const topThreshold = 1 - 38 / vh;

  // Which chapter backdrop covers the bottom chrome midpoint?
  let bottomChapter: ChapterIndex = 1;
  if (e3 >= bottomThreshold) bottomChapter = 4;
  else if (e2 >= bottomThreshold) bottomChapter = 3;
  else if (e1 >= bottomThreshold) bottomChapter = 2;

  // Which chapter backdrop covers the top chrome midpoint?
  let topChapter: ChapterIndex = 1;
  if (e3 >= topThreshold) topChapter = 4;
  else if (e2 >= topThreshold) topChapter = 3;
  else if (e1 >= topThreshold) topChapter = 2;

  // Active narrative chapter for index indicators & focus gating
  let activeChapter: ChapterIndex = 1;
  if (u >= 98) activeChapter = 4;
  else if (u >= 64) activeChapter = 3;
  else if (u >= 31) activeChapter = 2;

  // Top polarity (Desktop >= 1024px splits Left Cream / Right Cobalt on Ch 2;
  // Mobile & Portrait Tablet < 1024px keep full Light Top Bar over Top Cream!)
  let topLeftPolarity: ChromePolarity = 'light';
  let topRightPolarity: ChromePolarity = 'light';

  if (topChapter === 1) {
    topLeftPolarity = 'light';
    topRightPolarity = 'light';
  } else if (topChapter === 2) {
    if (isDesktop) {
      topLeftPolarity = 'light';
      topRightPolarity = 'dark';
    } else {
      topLeftPolarity = 'light';
      topRightPolarity = 'light';
    }
  } else {
    topLeftPolarity = 'dark';
    topRightPolarity = 'dark';
  }

  // Bottom polarity & Ch 2 Desktop Split-Seam Micro-Capsule
  const useBottomSplitCapsule = bottomChapter === 2 && isDesktop;
  const bottomPolarity: ChromePolarity = bottomChapter === 1 ? 'light' : 'dark';

  return {
    activeChapter,
    topLeftPolarity,
    topRightPolarity,
    bottomPolarity,
    useBottomSplitCapsule,
    isCh4Finale: topChapter === 4,
  };
}
