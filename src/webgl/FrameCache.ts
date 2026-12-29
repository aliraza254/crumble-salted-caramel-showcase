import type { TextureSource } from './ChromaKeyStage';

export interface FrameCacheCallbacks {
  onPosterReady?: (img: HTMLImageElement) => void;
  onFrameDecoded?: (decodedCount: number, totalCount: number) => void;
  onComplete?: () => void;
}

/**
 * Progressive Video Frame Cache
 * 1. Immediately loads the 134 KB Frame-0 poster for instant zero-flash first paint.
 * 2. Sequentially seeks a hidden muted <video> across [0.0s .. 7.75s] extracting
 *    memory-capped ImageBitmaps (92 frames @ 1120x630 desktop, 56 frames @ 768x432 mobile)
 *    so scrubbing runs at buttery 60-120fps with zero video-decoder stalls.
 * 3. While decoding is in progress, serves the nearest decoded frame or falls back
 *    gracefully to poster/live video.
 */
export class VideoFrameCache {
  private frames: Array<ImageBitmap | HTMLCanvasElement | null>;
  private totalFrames: number;
  private poster: HTMLImageElement | null = null;
  private video: HTMLVideoElement | null = null;
  private disposed = false;
  private decodedCount = 0;
  private videoDuration = 8.0;
  private maxSweepSeconds = 7.75;

  constructor(
    posterSrc: string,
    videoSrc: string,
    isMobile: boolean,
    private callbacks: FrameCacheCallbacks = {}
  ) {
    // Cap decoded resolution & frame count cleanly for memory efficiency
    const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowMem = isMobile || (typeof deviceMem === 'number' && deviceMem <= 4);

    this.totalFrames = lowMem ? 56 : 92;
    this.frames = new Array(this.totalFrames).fill(null);

    this.loadPoster(posterSrc);
    this.startBackgroundDecode(videoSrc, lowMem ? 768 : 1120, lowMem ? 432 : 630);
  }

  public getDuration(): number {
    return this.videoDuration;
  }

  public getTotalFrames(): number {
    return this.totalFrames;
  }

  public getDecodedCount(): number {
    return this.decodedCount;
  }

  /**
   * Returns best available frame for normalized progress p in [0, 1].
   * Always returns a valid source once poster is loaded (never blank!).
   */
  public getFrameForProgress(progress: number): {
    source: TextureSource | null;
    frameKey: string;
    isPoster: boolean;
  } {
    const clamped = Math.max(0, Math.min(1, progress));
    const targetIdx = Math.round(clamped * (this.totalFrames - 1));

    // Exact decoded frame available!
    const exact = this.frames[targetIdx];
    if (exact) {
      return { source: exact, frameKey: `f-${targetIdx}`, isPoster: false };
    }

    // Search nearest already-decoded frame within radius
    if (this.decodedCount > 0) {
      for (let delta = 1; delta < this.totalFrames; delta++) {
        const left = targetIdx - delta;
        if (left >= 0 && this.frames[left]) {
          return { source: this.frames[left], frameKey: `f-${left}`, isPoster: false };
        }
        const right = targetIdx + delta;
        if (right < this.totalFrames && this.frames[right]) {
          return { source: this.frames[right], frameKey: `f-${right}`, isPoster: false };
        }
      }
    }

    // Fallback to Frame-0 poster while initial decode warms up
    if (this.poster && this.poster.complete && this.poster.naturalWidth > 0) {
      return { source: this.poster, frameKey: 'poster', isPoster: true };
    }

    return { source: null, frameKey: 'none', isPoster: true };
  }

  private loadPoster(src: string) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (this.disposed) return;
      this.poster = img;
      this.callbacks.onPosterReady?.(img);
    };
    img.src = src;
  }

  private async startBackgroundDecode(videoSrc: string, targetW: number, targetH: number) {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';
    video.src = videoSrc;
    this.video = video;

    try {
      await this.waitForVideoReady(video);
      if (this.disposed) return;

      if (Number.isFinite(video.duration) && video.duration > 0.5) {
        this.videoDuration = video.duration;
        this.maxSweepSeconds = Math.min(video.duration - 0.05, (7.75 / 8.0) * video.duration);
      }

      // Priority-interleaved extraction order:
      // Pass 1: 12 key anchor frames across full timeline so instant scrubbing works within ~300ms!
      // Pass 2: Remaining intermediate frames filling in silky 60fps density.
      const order: number[] = [];
      const seen = new Set<number>();

      const keySteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) =>
        Math.round((k / 11) * (this.totalFrames - 1))
      );
      for (const idx of keySteps) {
        if (!seen.has(idx)) {
          seen.add(idx);
          order.push(idx);
        }
      }
      // Mid-density pass (every 3rd frame)
      for (let i = 0; i < this.totalFrames; i += 3) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }
      // Final full-density pass
      for (let i = 0; i < this.totalFrames; i++) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }

      const supportsBitmap = typeof createImageBitmap === 'function';

      for (const idx of order) {
        if (this.disposed) return;

        const frac = idx / (this.totalFrames - 1);
        const seekTime = frac * this.maxSweepSeconds;

        const seeked = await this.seekVideo(video, seekTime);
        if (!seeked || this.disposed) continue;

        let frame: ImageBitmap | HTMLCanvasElement | null = null;
        if (supportsBitmap) {
          try {
            frame = await createImageBitmap(video, {
              resizeWidth: targetW,
              resizeHeight: targetH,
              resizeQuality: 'medium',
            });
          } catch {
            frame = this.captureToCanvas(video, targetW, targetH);
          }
        } else {
          frame = this.captureToCanvas(video, targetW, targetH);
        }

        if (this.disposed) {
          if (frame && 'close' in frame && typeof frame.close === 'function') {
            frame.close();
          }
          return;
        }

        if (frame) {
          this.frames[idx] = frame;
          this.decodedCount++;
          this.callbacks.onFrameDecoded?.(this.decodedCount, this.totalFrames);
        }
      }

      if (!this.disposed) {
        // Release hidden video decoder once all frames are cached in GPU/RAM
        this.releaseVideoElement();
        this.callbacks.onComplete?.();
      }
    } catch {
      // Gracefully keep poster fallback active on codec/network errors
      this.releaseVideoElement();
    }
  }

  private captureToCanvas(
    video: HTMLVideoElement,
    w: number,
    h: number
  ): HTMLCanvasElement | null {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, w, h);
    return off;
  }

  private waitForVideoReady(video: HTMLVideoElement): Promise<void> {
    return new Promise((resolve, reject) => {
      if (video.readyState >= 2) {
        resolve();
        return;
      }
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Video load timeout'));
      }, 14000);

      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Video decode error'));
      };
      const cleanup = () => {
        window.clearTimeout(timeout);
        video.removeEventListener('loadeddata', onReady);
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
      };

      video.addEventListener('loadeddata', onReady, { once: true });
      video.addEventListener('canplay', onReady, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.load();
    });
  }

  private seekVideo(video: HTMLVideoElement, timeSec: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.disposed) {
        resolve(false);
        return;
      }
      if (Math.abs(video.currentTime - timeSec) < 0.008 && video.readyState >= 2) {
        resolve(true);
        return;
      }

      const timeout = window.setTimeout(() => {
        video.removeEventListener('seeked', onSeeked);
        resolve(false);
      }, 1600);

      const onSeeked = () => {
        window.clearTimeout(timeout);
        resolve(true);
      };

      video.addEventListener('seeked', onSeeked, { once: true });
      try {
        video.currentTime = timeSec;
      } catch {
        window.clearTimeout(timeout);
        video.removeEventListener('seeked', onSeeked);
        resolve(false);
      }
    });
  }

  private releaseVideoElement() {
    if (!this.video) return;
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
    this.video = null;
  }

  public dispose(): void {
    this.disposed = true;
    this.releaseVideoElement();
    for (let i = 0; i < this.frames.length; i++) {
      const f = this.frames[i];
      if (f && 'close' in f && typeof f.close === 'function') {
        f.close();
      }
      this.frames[i] = null;
    }
    this.poster = null;
  }
}
