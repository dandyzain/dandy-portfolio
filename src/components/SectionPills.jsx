import { SECTIONS, SECTION_IDS } from '../data/sections';
import { useActiveSection, scrollToSection } from '../hooks/useActiveSection';
import { useScrollDirection } from '../hooks/useScrollDirection';
import { useCopy } from '../hooks/useCopy';
import { cn } from '../lib/cn';

/**
 * Tablet section bar (md up to lg): one tap to any section, just below the
 * navbar. It slides away while the reader scrolls down and returns on the way
 * up. From lg the navbar carries the same links, and from xl the rail does.
 */
export default function SectionPills() {
  const { ui } = useCopy();
  const active = useActiveSection(SECTION_IDS);
  const hidden = useScrollDirection() === 'down';

  return (
    <nav
      id="section-pills"
      aria-label={ui.common.sectionNav}
      inert={hidden ? '' : undefined}
      className={cn(
        'no-print fixed inset-x-0 top-[var(--nav-h)] z-sticky hidden border-b border-line bg-bg/90 backdrop-blur-md transition-[transform,opacity] duration-base ease-out md:block lg:hidden',
        hidden ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      )}
    >
      <ol className="container-page flex gap-2 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(s.id);
                }}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors duration-fast',
                  isActive ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-ink-2 hover:text-ink'
                )}
              >
                <span className="font-mono text-[0.75rem] tabular-nums opacity-70" aria-hidden="true">
                  {s.index}
                </span>
                {ui.nav[s.nav]}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
