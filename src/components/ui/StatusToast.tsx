import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { X } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { TOAST_SPRING } from '../../motion/presets';

export function StatusToast({ reducedMotion }: { reducedMotion: boolean }) {
  const { toast, dismissToast, liveAnnouncement } = useBox();

  return (
    <>
      {/* Screen-reader polite status region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Visual floating status toast (z-60) anchored cleanly at bottom-20 so it NEVER overlaps top crumble wordmark */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-[max(76px,calc(68px+env(safe-area-inset-bottom)))] z-[60] flex justify-center px-4 md:bottom-[84px]"
        aria-live="polite"
      >
        <AnimatePresence>
          {toast && (
            <m.div
              key={toast.id}
              data-el="status-toast"
              role="status"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
              transition={reducedMotion ? { duration: 0.1 } : TOAST_SPRING}
              className="pointer-events-auto flex max-w-[min(460px,calc(100vw-32px))] items-center gap-3 rounded-full border border-[#FBF8F3]/20 bg-[#00006B]/95 px-4 py-2.5 text-[13px] font-medium text-[#FBF8F3] shadow-[0_14px_34px_rgba(0,0,0,0.34)] backdrop-blur-md"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#FFB74A]" aria-hidden="true" />
              <span className="leading-snug">{toast.text}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismissToast();
                  }}
                  className="shrink-0 cursor-pointer rounded-full bg-[#FFB74A] px-3 py-1 text-[11.5px] font-semibold text-[#26130C] transition-colors hover:bg-[#FFC56B]"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="ml-0.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#D8CEC4] transition-colors hover:bg-[#FBF8F3]/12 hover:text-[#FBF8F3]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
