import { useEffect, useRef } from 'react';
import { MEDIA_ASSETS } from '../../data/catalog';
import { ChromaKeyStage, renderSoftwareChromaKey } from '../../webgl/ChromaKeyStage';

export interface ChromaKeyedStaticCookieProps {
  className?: string;
  alt?: string;
}

/**
 * One-shot static chroma-keyed Frame-0 Cookie visual.
 * Renders img-01-hero-poster.jpg cleanly with transparent background & soft neutral
 * contact shadow (using WebGL first, falling back seamlessly to 2D Canvas chroma-key)
 * so reduced-motion sections and WebGL-fallback states NEVER display a neon green box!
 */
export function ChromaKeyedStaticCookie({
  className = '',
  alt = 'Salted Caramel Brownie Cookie on dark stoneware pedestal',
}: ChromaKeyedStaticCookieProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let stage: ChromaKeyStage | null = null;

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;

      // Attempt single-shot WebGL chroma-key first for crisp retina sharpness
      try {
        stage = new ChromaKeyStage(canvasRef.current);
        if (stage.isReady()) {
          const rect = canvasRef.current.getBoundingClientRect();
          const cssW = Math.max(320, rect.width || 640);
          const cssH = Math.max(180, rect.height || 360);
          stage.resize(cssW, cssH, 2);
          stage.uploadTexture(img);
          stage.render({ scale: 1.0, offsetY: 0, applyCornerMatte: false });
          return;
        }
      } catch {
        // Fallback to 2D software chroma-key below
      }

      if (stage) {
        stage.dispose();
        stage = null;
      }
      renderSoftwareChromaKey(img, canvasRef.current, 720);
    };
    img.src = MEDIA_ASSETS.heroPoster;

    return () => {
      cancelled = true;
      stage?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`aspect-video w-full object-contain ${className}`}
    />
  );
}
