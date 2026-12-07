import { useEffect, useState } from 'react';

interface HeadlinePhrase {
  prefix1: string;
  highlight1: string;
  prefix2: string;
  highlight2: string;
  suffix2: string;
}

const HEADLINE_PHRASES: HeadlinePhrase[] = [
  {
    prefix1: 'Your career decisions, backed by ',
    highlight1: 'evidence',
    prefix2: 'rather than ',
    highlight2: 'hype',
    suffix2: '.',
  },
  {
    prefix1: 'Your salary targets, grounded in ',
    highlight1: 'real data',
    prefix2: 'rather than ',
    highlight2: 'hype',
    suffix2: '.',
  },
  {
    prefix1: 'Your career moves, weighed with ',
    highlight1: 'clarity',
    prefix2: 'rather than ',
    highlight2: 'hype',
    suffix2: '.',
  },
];

const RETAIN_PREFIX_CHARS = 2; // Keeps "Yo" briefly at turnaround

type AnimPhase = 'holding' | 'pre-delete' | 'deleting' | 'pausing' | 'typing' | 'slashing';

export function HeroAnimatedHeadline() {
  const firstPhrase = HEADLINE_PHRASES[0];
  const firstLine1Len = firstPhrase.prefix1.length + firstPhrase.highlight1.length;
  const firstLine2Len =
    firstPhrase.prefix2.length + firstPhrase.highlight2.length + firstPhrase.suffix2.length;

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(firstLine1Len + firstLine2Len);
  const [phase, setPhase] = useState<AnimPhase>('holding');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const current = HEADLINE_PHRASES[phraseIdx];
    const line1Len = current.prefix1.length + current.highlight1.length;
    const line2Len =
      current.prefix2.length + current.highlight2.length + current.suffix2.length;
    const totalLen = line1Len + line2Len;

    let timer = 0;

    if (phase === 'holding') {
      timer = window.setTimeout(() => {
        setPhase('pre-delete');
      }, 2500);
    } else if (phase === 'pre-delete') {
      timer = window.setTimeout(() => {
        setPhase('deleting');
      }, 220);
    } else if (phase === 'deleting') {
      if (charCount > RETAIN_PREFIX_CHARS) {
        timer = window.setTimeout(() => {
          setCharCount((c) => Math.max(RETAIN_PREFIX_CHARS, c - 1));
        }, 24);
      } else {
        timer = window.setTimeout(() => {
          setPhraseIdx((idx) => (idx + 1) % HEADLINE_PHRASES.length);
          setPhase('pausing');
        }, 180);
      }
    } else if (phase === 'pausing') {
      timer = window.setTimeout(() => {
        setPhase('typing');
      }, 140);
    } else if (phase === 'typing') {
      if (charCount < totalLen) {
        timer = window.setTimeout(() => {
          setCharCount((c) => Math.min(totalLen, c + 1));
        }, charCount >= line1Len ? 48 : 42);
      } else {
        setPhase('slashing');
      }
    } else if (phase === 'slashing') {
      timer = window.setTimeout(() => {
        setPhase('holding');
      }, 850);
    }

    return () => window.clearTimeout(timer);
  }, [charCount, phase, phraseIdx, reducedMotion]);

  const active = reducedMotion ? HEADLINE_PHRASES[0] : HEADLINE_PHRASES[phraseIdx];
  const line1Len = active.prefix1.length + active.highlight1.length;
  const line2Len =
    active.prefix2.length + active.highlight2.length + active.suffix2.length;
  const totalLen = line1Len + line2Len;

  const visibleTotal = reducedMotion ? totalLen : charCount;

  // Line 1 slices
  const visibleLine1 = Math.min(visibleTotal, line1Len);
  const visiblePrefix1 = active.prefix1.slice(0, Math.min(visibleLine1, active.prefix1.length));
  const visibleHighlight1 =
    visibleLine1 > active.prefix1.length
      ? active.highlight1.slice(0, visibleLine1 - active.prefix1.length)
      : '';

  // Line 2 slices
  const visibleLine2 = Math.max(0, visibleTotal - line1Len);
  const visiblePrefix2 = active.prefix2.slice(0, Math.min(visibleLine2, active.prefix2.length));
  const visibleHighlight2 =
    visibleLine2 > active.prefix2.length
      ? active.highlight2.slice(
          0,
          Math.min(visibleLine2 - active.prefix2.length, active.highlight2.length)
        )
      : '';
  const visibleSuffix2 =
    visibleLine2 > active.prefix2.length + active.highlight2.length
      ? active.suffix2.slice(0, visibleLine2 - active.prefix2.length - active.highlight2.length)
      : '';

  const cursorOnLine2 = visibleTotal > line1Len || (visibleTotal === line1Len && phase === 'typing');
  const isBlinking = phase === 'holding' || phase === 'slashing';
  const showSlowCross =
    reducedMotion ||
    ((phase === 'slashing' || phase === 'holding') &&
      visibleHighlight2.length === active.highlight2.length);

  return (
    <h1
      className="font-display font-bold tracking-tight leading-[1.12] sm:leading-[1.1] text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]"
      style={{ fontSize: 'clamp(1.38rem, 3.65vw, 3.35rem)' }}
      aria-label={`${active.prefix1}${active.highlight1} ${active.prefix2}${active.highlight2}${active.suffix2}`}
    >
      <span className="inline-block min-h-[2.1em] sm:min-h-[1.12em] lg:whitespace-nowrap">
        <span>{visiblePrefix1}</span>
        {visibleHighlight1.length > 0 && (
          <span className="relative inline-block">
            <span>{visibleHighlight1}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 180 12"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-0.5 sm:-bottom-1 left-0 w-full h-[6px] sm:h-[8px] text-[#B83D4E] dark:text-[#FF5268]"
            >
              <path
                d="M2 4 Q 90 1 178 4"
                stroke="currentColor"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M4 9 Q 92 6.5 176 9.5"
                stroke="currentColor"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
        )}
        {!reducedMotion && !cursorOnLine2 && (
          <span
            aria-hidden="true"
            className={`inline-block w-[2.5px] h-[0.88em] ml-1 align-[-0.08em] bg-[var(--cp-text-primary)] ${
              isBlinking ? 'cp-cursor-blink' : ''
            }`}
          />
        )}
      </span>

      <span className="block mt-1 min-h-[1.15em]">
        <span>{visiblePrefix2}</span>
        {visibleHighlight2.length > 0 && (
          <span className="relative inline-block italic font-semibold text-[#B83D4E] dark:text-[#FF6B7D] px-0.5">
            <span>{visibleHighlight2}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full text-[#B83D4E] dark:text-[#FF5268]"
            >
              <path
                d="M4 34 L116 12"
                pathLength={1}
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                className={showSlowCross ? 'cp-hype-cross-drawn' : 'cp-hype-cross-hidden'}
              />
            </svg>
          </span>
        )}
        <span>{visibleSuffix2}</span>
        {!reducedMotion && cursorOnLine2 && (
          <span
            aria-hidden="true"
            className={`inline-block w-[2.5px] h-[0.88em] ml-1 align-[-0.08em] bg-[var(--cp-text-primary)] ${
              isBlinking ? 'cp-cursor-blink' : ''
            }`}
          />
        )}
      </span>
    </h1>
  );
}
