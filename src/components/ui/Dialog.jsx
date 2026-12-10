import { useEffect, useId, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { AnimatePresence, motion, useAnimate, useDragControls, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { dialogMotion, duration, ease } from '../../lib/motion';

// Shared scroll lock so stacked dialogs don't unlock each other.
let lockCount = 0;
function lockScroll() {
  if (lockCount === 0) {
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    document.getElementById('root')?.setAttribute('inert', '');
  }
  lockCount += 1;
}
function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    document.getElementById('root')?.removeAttribute('inert');
  }
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A phone sheet closes when dragged down past this distance (px) or flicked down faster than this (px/s).
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 600;

function DialogPanel({
  onClose,
  closeLabel = 'Close',
  mobile = 'sheet',
  title,
  hideTitle,
  size,
  className,
  bodyClassName,
  bodyRef,
  header,
  footer,
  children,
  initialFocusRef,
}) {
  const panelRef = useRef(null);
  const titleId = useId();
  const restoreRef = useRef(null);
  const reduce = useReducedMotion();
  const panelMotion = reduce ? dialogMotion.panelFade : dialogMotion.panel;

  // Phone sheets close by dragging their grab handle down. Touch only, below the sm breakpoint.
  const dragCapable = useMediaQuery('(max-width: 639px) and (pointer: coarse)');
  const sheetDrag = mobile === 'sheet' && dragCapable;
  const dragControls = useDragControls();
  const [, animate] = useAnimate();
  // The drag feature is armed on the first touch of the grab handle, not on mount: enabling it measures
  // the page (a forced layout). On a phone deep link that measure ran before the case-study image was
  // painted, so the first touch pays for it instead.
  const [dragArmed, setDragArmed] = useState(false);
  const startSheetDrag = (e) => {
    if (!dragArmed) flushSync(() => setDragArmed(true));
    dragControls.start(e);
  };

  const onDragEnd = (_, info) => {
    if (info.offset.y <= DISMISS_DISTANCE && info.velocity.y <= DISMISS_VELOCITY) return;
    if (reduce || !panelRef.current) {
      onClose();
      return;
    }
    // Slide the sheet off the bottom edge first; the exit then fades out a panel that is already hidden.
    animate(
      panelRef.current,
      { y: window.innerHeight, opacity: 0 },
      { duration: duration.fast, ease: ease.inOut }
    ).then(() => onClose());
  };

  useEffect(() => {
    restoreRef.current = document.activeElement;
    lockScroll();
    const focusTarget = initialFocusRef?.current || panelRef.current;
    // wait one frame so the portal is painted
    const raf = requestAnimationFrame(() => focusTarget?.focus({ preventScroll: true }));

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll(FOCUSABLE)).filter(
        (n) => n.offsetParent !== null || n === document.activeElement
      );
      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      unlockScroll();
      const el = restoreRef.current;
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const widths = { md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-5xl' };

  return (
    <div className="fixed inset-0 z-dialog flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        {...dialogMotion.backdrop}
        className="absolute inset-0 bg-[#05070d]/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        {...panelMotion}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        drag={sheetDrag && dragArmed ? 'y' : false}
        dragListener={false}
        dragControls={dragArmed ? dragControls : undefined}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        dragMomentum={false}
        onDragEnd={onDragEnd}
        className={cn(
          'relative flex w-full flex-col overflow-hidden border border-line bg-surface shadow-lift outline-none sm:max-h-[92dvh] sm:rounded-panel',
          mobile === 'fullscreen' ? 'h-[100dvh] max-sm:border-0 sm:h-auto' : 'max-h-[92dvh] rounded-t-panel',
          widths[size] || widths.md,
          className
        )}
      >
        {sheetDrag && (
          <div
            data-sheet-handle
            aria-hidden="true"
            onPointerDown={startSheetDrag}
            className="flex h-7 shrink-0 touch-none cursor-grab items-center justify-center active:cursor-grabbing"
          >
            <span className="h-1 w-10 rounded-full bg-muted/50" />
          </div>
        )}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div className="min-w-0 flex-1">
            {header}
            <h2
              id={titleId}
              className={cn('font-display text-lg font-semibold leading-tight sm:text-xl', hideTitle && 'sr-only')}
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 inline-flex h-10 w-10 coarse:h-11 coarse:w-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            aria-label={closeLabel}
            title={closeLabel}
          >
            <X size={18} />
          </button>
        </div>
        <div ref={bodyRef} className={cn('flex-1 overflow-y-auto overscroll-contain', bodyClassName)}>
          {children}
        </div>
        {footer && <div className="border-t border-line px-5 py-3.5 sm:px-7">{footer}</div>}
      </motion.div>
    </div>
  );
}

/**
 * Accessible modal dialog: role=dialog + aria-modal, labelled by `title`,
 * focus trap, Esc to close, focus restore, shared scroll lock, background inert.
 * On small screens `mobile="sheet"` (default) rises from the bottom edge and
 * `mobile="fullscreen"` fills the viewport.
 */
export default function Dialog({ open, ...props }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>{open && <DialogPanel key="dialog" {...props} />}</AnimatePresence>,
    document.body
  );
}
