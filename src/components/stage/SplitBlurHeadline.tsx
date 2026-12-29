import React, { useMemo } from 'react';

export interface TextSegment {
  text: string;
  italic?: boolean;
  className?: string;
}

export interface SplitBlurHeadlineProps {
  segments: TextSegment[];
  ariaLabel: string;
  as?: 'h2' | 'h3';
  className?: string;
  mode: 'char' | 'word' | 'static';
  itemRefs?: React.MutableRefObject<Array<HTMLSpanElement | null>>;
}

interface Token {
  text: string;
  italic: boolean;
  className: string;
  isSpace: boolean;
  animIndex: number;
}

export function SplitBlurHeadline({
  segments,
  ariaLabel,
  as = 'h2',
  className = '',
  mode,
  itemRefs,
}: SplitBlurHeadlineProps) {
  const tokens = useMemo<Token[]>(() => {
    const out: Token[] = [];
    let animIdx = 0;

    for (const seg of segments) {
      const italic = Boolean(seg.italic);
      const cls = seg.className || '';
      if (mode === 'char') {
        for (const ch of Array.from(seg.text)) {
          const isSpace = ch === ' ';
          out.push({
            text: ch,
            italic,
            className: cls,
            isSpace,
            animIndex: isSpace ? -1 : animIdx++,
          });
        }
      } else if (mode === 'word') {
        const parts = seg.text.split(/(\s+)/);
        for (const part of parts) {
          if (!part) continue;
          const isSpace = /^\s+$/.test(part);
          out.push({
            text: part,
            italic,
            className: cls,
            isSpace,
            animIndex: isSpace ? -1 : animIdx++,
          });
        }
      } else {
        out.push({
          text: seg.text,
          italic,
          className: cls,
          isSpace: false,
          animIndex: -1,
        });
      }
    }
    return out;
  }, [segments, mode]);

  const Tag = as;

  if (mode === 'static') {
    return (
      <Tag className={className}>
        {segments.map((seg, i) => (
          <span
            key={i}
            className={[seg.italic ? 'italic' : '', seg.className || '']
              .filter(Boolean)
              .join(' ')}
          >
            {seg.text}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag aria-label={ariaLabel} className={className}>
      {tokens.map((tok, i) => {
        if (tok.isSpace) {
          return (
            <span key={i} aria-hidden="true">
              {tok.text}
            </span>
          );
        }
        return (
          <span
            key={i}
            aria-hidden="true"
            ref={(el) => {
              if (itemRefs && tok.animIndex >= 0) {
                itemRefs.current[tok.animIndex] = el;
              }
            }}
            style={{
              opacity: 0,
              filter: mode === 'char' ? 'blur(8px)' : 'blur(6px)',
              transform: 'translate3d(0, 10px, 0)',
              display: 'inline-block',
            }}
            className={[tok.italic ? 'italic' : '', tok.className]
              .filter(Boolean)
              .join(' ')}
          >
            {tok.text}
          </span>
        );
      })}
    </Tag>
  );
}

/**
 * Imperatively updates split-blur tokens inside the single rAF scroll loop (0 React re-renders).
 */
export function applySplitBlurProgress(
  spans: Array<HTMLSpanElement | null>,
  u: number,
  startU: number,
  endU: number,
  maxBlurPx: number
): void {
  const activeSpans = spans.filter((el): el is HTMLSpanElement => el !== null);
  const count = activeSpans.length;
  if (count === 0) return;

  const spanWindow = Math.max(3.6, (endU - startU) * 0.42);
  const staggerRange = Math.max(0.1, endU - startU - spanWindow);

  for (let i = 0; i < count; i++) {
    const el = activeSpans[i];
    const frac = count === 1 ? 0 : i / (count - 1);
    const localStart = startU + frac * staggerRange;
    const raw = (u - localStart) / spanWindow;
    const t = raw < 0 ? 0 : raw > 1 ? 1 : raw;
    // Ease-out quad so characters clear crisply at finish
    const p = 1 - (1 - t) * (1 - t);

    el.style.opacity = p.toFixed(3);
    if (p >= 0.995) {
      el.style.filter = 'none';
      el.style.transform = 'translate3d(0, 0, 0)';
    } else if (p <= 0.004) {
      el.style.filter = `blur(${maxBlurPx}px)`;
      el.style.transform = 'translate3d(0, 10px, 0)';
    } else {
      const blur = ((1 - p) * maxBlurPx).toFixed(2);
      const ty = ((1 - p) * 10).toFixed(2);
      el.style.filter = `blur(${blur}px)`;
      el.style.transform = `translate3d(0, ${ty}px, 0)`;
    }
  }
}
