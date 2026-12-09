import { forwardRef } from 'react';
import { cn } from '../../lib/cn';

const RADIUS = {
  card: 'rounded-card',
  panel: 'rounded-panel',
};

/**
 * Surface panel: a bordered, surface-filled box on one of the two token radii.
 *
 * `as` renders any element or component (for example `motion.li` or `'a'`).
 * `elevated` adds the resting card shadow. Extra classes merge through `cn`,
 * so a call site can change padding or layout without `!` overrides.
 */
const Card = forwardRef(function Card(
  { as: Comp = 'div', radius = 'card', elevated = false, className, ...props },
  ref
) {
  return (
    <Comp
      ref={ref}
      className={cn('border border-line bg-surface', RADIUS[radius], elevated && 'shadow-card', className)}
      {...props}
    />
  );
});

export default Card;
