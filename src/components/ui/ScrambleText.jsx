import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn';
import { useAmbientMotion } from '../../context/MotionContext';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_·';

/**
 * Mono "signal decode" text: each line resolves letter by letter out of random
 * glyphs, holds, then decodes into the next line. The sequence runs two passes
 * over `lines` and settles on the first line, so it never loops forever. Width
 * is reserved for the longest line so nothing around it shifts.
 *
 * Runs only while scrolled into view and the tab is visible. Stays on the first
 * line for reduced motion or when ambient motion is paused. Screen readers get
 * the first line only.
 */
export default function ScrambleText({ lines, hold = 2600, charMs = 28, startDelay = 300, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref);
  const { ambient } = useAmbientMotion();
  const still = reduce || !ambient;
  const [text, setText] = useState(still ? lines[0] : '');
  const state = useRef({ index: 0, raf: 0, timer: 0, lines: null });

  useEffect(() => {
    const s = state.current;
    if (still) {
      setText(lines[0]);
      return undefined;
    }
    if (!inView) return undefined;

    // A different line set (language switch) starts the sequence again.
    if (s.lines !== lines) {
      s.lines = lines;
      s.index = 0;
    }
    // Two passes, then settle on the first line.
    const sequence = [...lines, ...lines, lines[0]];

    let cancelled = false;
    const decode = (target, from, done) => {
      const start = performance.now();
      const len = Math.max(target.length, from.length);
      const tick = (now) => {
        if (cancelled) return;
        const resolved = Math.floor((now - start) / charMs);
        let out = '';
        for (let i = 0; i < len; i += 1) {
          const ch = target[i];
          if (i < resolved)
            out += ch ?? ''; // settled (extra old letters vanish)
          else if (ch === ' ')
            out += ' '; // keep word gaps readable
          else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setText(out);
        if (resolved < len) s.raf = requestAnimationFrame(tick);
        else {
          setText(target);
          done();
        }
      };
      s.raf = requestAnimationFrame(tick);
    };

    const next = (from) => {
      const target = sequence[Math.min(s.index, sequence.length - 1)];
      decode(target, from, () => {
        if (s.index >= sequence.length - 1) return; // settled
        s.timer = window.setTimeout(() => {
          if (document.hidden) {
            // try again when the tab is visible
            s.timer = window.setTimeout(() => next(target), 1000);
            return;
          }
          s.index += 1;
          next(target);
        }, hold);
      });
    };

    s.timer = window.setTimeout(() => next(text || ''), text ? 0 : startDelay);
    return () => {
      cancelled = true;
      cancelAnimationFrame(s.raf);
      clearTimeout(s.timer);
    };
    // `text` is read once on start; it is not a trigger for a new run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, still, lines, hold, charMs, startDelay]);

  return (
    <span ref={ref} className={cn('relative inline-grid', className)}>
      <span className="sr-only">{lines[0]}</span>
      {/* Invisible copies reserve the width of the longest line */}
      {lines.map((l) => (
        <span key={l} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {l}
        </span>
      ))}
      <span aria-hidden="true" className="col-start-1 row-start-1 whitespace-nowrap">
        {text}
        {/* Static caret: a blinking cursor would be a third ambient loop. */}
        <span className="ml-0.5 inline-block w-[0.55em] text-signal-ink motion-reduce:hidden">▍</span>
      </span>
    </span>
  );
}
