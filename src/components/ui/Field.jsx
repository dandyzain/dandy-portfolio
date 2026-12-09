import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/cn';
import { duration } from '../../lib/motion';

/** Classes for a text input, select or textarea. `invalid` switches to the danger ring. */
export const inputCls = (invalid) =>
  cn(
    'w-full rounded-control border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted sm:text-[0.95rem] transition-[border-color,box-shadow] duration-fast focus:outline-none focus:ring-2',
    invalid ? 'border-danger focus:ring-danger/25' : 'border-line focus:border-signal-ink focus:ring-signal/30'
  );

/**
 * Labelled form field. The label targets `id`, so pass the same `id` to the
 * control. An error, when present, renders beneath the control with the id
 * `${id}-error` for aria-describedby.
 */
export default function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0, transition: { duration: duration.fast } }}
            exit={{ opacity: 0 }}
            className="mt-1.5 text-sm text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
