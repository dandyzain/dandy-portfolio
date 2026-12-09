import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import { useCopy } from '../hooks/useCopy';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { sectionIndex } from '../data/sections';
import { cn } from '../lib/cn';
import { pop, reveal, rowRise, stagger, viewportOnce } from '../lib/motion';
import Section from './ui/Section';
import Reveal from './ui/Reveal';

export default function About() {
  const { t, ui, language } = useCopy();
  const { personal } = portfolioData;
  // Paragraphs 3–4 fold away below md. While folded they are inert, so screen
  // readers and keyboard users skip them; the toggle reveals them.
  const [lead, second, ...more] = personal.bio[language];
  const [moreOpen, setMoreOpen] = useState(false);
  const moreId = useId();
  const isDesktop = useMediaQuery('(min-width: 768px)', true);
  const folded = !isDesktop && !moreOpen;

  return (
    <Section
      id="about"
      index={sectionIndex('about')}
      eyebrow={ui.about.eyebrow}
      title={ui.about.title}
      intro={t.about.subtitle}
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <p className="text-lg font-medium leading-relaxed text-ink sm:text-xl">{lead}</p>
          <div className="mt-6 text-base leading-relaxed text-ink-2">
            <p>{second}</p>
            <div
              id={moreId}
              inert={folded ? '' : undefined}
              className={cn(
                'grid transition-[grid-template-rows] duration-base ease-out motion-reduce:transition-none print:!grid-rows-[1fr]',
                moreOpen ? 'grid-rows-[1fr]' : 'max-md:grid-rows-[0fr]'
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="mt-5 space-y-5">
                  {more.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls={moreId}
              onClick={() => setMoreOpen((v) => !v)}
              className="no-print mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-signal-ink md:hidden"
            >
              {moreOpen ? ui.about.showLess : ui.about.readMore}
              <ChevronDown
                size={16}
                aria-hidden="true"
                className={cn('transition-transform duration-base', moreOpen && 'rotate-180')}
              />
            </button>
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <h3 className="eyebrow mb-4">{ui.about.principles}</h3>
            <motion.ul
              key={language}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              variants={stagger(0.08, 0.1)}
              className="grid gap-x-6 gap-y-3 sm:grid-cols-2"
            >
              {t.about.principles.map((item) => (
                <motion.li
                  key={item}
                  variants={rowRise}
                  className="flex items-start gap-2.5 text-sm font-medium text-ink"
                >
                  <motion.span variants={pop} className="mt-0.5 shrink-0">
                    <Check size={16} className="text-signal-ink" aria-hidden="true" />
                  </motion.span>
                  {item}
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <p className="mt-8 inline-flex items-center gap-2 text-sm text-muted">
            <MapPin size={15} aria-hidden="true" />
            <span>
              {ui.about.basedIn} <span className="font-medium text-ink-2">{personal.location[language]}</span>
            </span>
          </p>
        </Reveal>

        <div className="lg:col-span-5">
          <h3 className="eyebrow mb-2">{ui.about.whatIDo}</h3>
          <motion.ol
            key={language}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={stagger(0.08)}
            className="divide-y divide-line border-y border-line"
          >
            {t.about.cards.map((card, i) => (
              <motion.li key={card.title} variants={reveal} className="grid grid-cols-[2.25rem_1fr] gap-x-3 py-5">
                <span className="font-mono text-xs text-signal-ink">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h4 className="text-base font-semibold">{card.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{card.desc}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </Section>
  );
}
