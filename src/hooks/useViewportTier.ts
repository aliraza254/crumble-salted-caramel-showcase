import { useEffect, useState } from 'react';

export interface ViewportMetrics {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

function readMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900, isMobile: false, isTablet: false, isDesktop: true };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
  };
}

export function useViewportTier(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(readMetrics);

  useEffect(() => {
    let rafId = 0;
    const onResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setMetrics(readMetrics());
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return metrics;
}
