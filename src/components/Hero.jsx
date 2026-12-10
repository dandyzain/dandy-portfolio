import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import { useCopy } from '../hooks/useCopy';
import { scrollToSection } from '../hooks/useActiveSection';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { duration, ease, pop, rowRise, stagger } from '../lib/motion';
import Button from './ui/Button';
import IconButton from './ui/IconButton';
import Counter from './ui/Counter';
import SplitText from './ui/SplitText';
import ScrambleText from './ui/ScrambleText';
import MarkedText from './ui/MarkedText';
import Magnetic from './ui/Magnetic';
import { useTilt } from '../hooks/usePointerFx';
import { allProjects } from '../hooks/useProjects';
import { useAmbientMotion } from '../context/MotionContext';

// Entrance choreography: one sequence (~1.2s), never repeated.
const seq = (i) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: duration.slow + 0.1, ease: ease.out, delay: 0.08 + i * 0.09 } },
});

// Borders for a 2-col grid on mobile that becomes 4-col on desktop.
const PROOF_CELL = [
  '',
  'border-l pl-5 sm:pl-6',
  'border-t lg:border-l lg:border-t-0 lg:pl-6',
  'border-l border-t pl-5 sm:pl-6 lg:border-t-0',
];

/** Hand-drawn stroke under a headline word; draws itself after the words rise. */
function HeadlineUnderline() {
  return (
    <svg
      viewBox="0 0 200 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.22em] w-full overflow-visible"
    >
      <motion.path
        d="M3 9 C 40 3, 78 3, 112 7 S 176 12, 197 5"
        fill="none"
        stroke="rgb(var(--c-amber))"
        strokeWidth="4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1, transition: { duration: 0.7, ease: ease.out, delay: 1.05 } }}
      />
    </svg>
  );
}

const CABLE = 'M-10 215 C 30 195, 40 145, 70 132 S 200 62, 262 72 S 318 84, 340 70 S 398 38, 420 30';

function Portrait({ alt, coords, status }) {
  const figRef = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(figRef);
  const tilt = useTilt(5);
  const { ambient } = useAmbientMotion();
  const live = inView && ambient;
  // Gentle parallax: the portrait drifts up a little as the page scrolls.
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 700], [0, reduce ? 0 : -48]);

  return (
    <motion.figure
      ref={figRef}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: duration.story, ease: ease.out, delay: 0.25 } }}
      style={{ y: drift }}
      className="relative mx-auto w-full max-w-[22rem] sm:max-w-[26rem] lg:max-w-none"
    >
      <motion.div
        ref={tilt.ref}
        {...tilt.handlers}
        style={tilt.style}
        className="group relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-surface-2 will-change-transform"
      >
        <div
          className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_40%,black_30%,transparent_80%)]"
          aria-hidden="true"
        />

        {/* The cable: drawn once on load */}
        <svg
          viewBox="0 0 400 500"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <motion.path
            d={CABLE}
            stroke="rgb(var(--c-signal))"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, transition: { duration: 1.6, ease: ease.inOut, delay: 0.5 } }}
          />
          <motion.path
            d="M-10 300 C 40 290, 30 240, 60 228 S 120 236, 150 250"
            stroke="rgb(var(--c-amber))"
            strokeOpacity="0.7"
            strokeWidth="1"
            strokeDasharray="3 6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, transition: { duration: 1.6, ease: ease.inOut, delay: 0.8 } }}
          />
          {/* Ambient signal pulse: a short bright segment that travels the
              cable every few seconds once it has been drawn. Paused off-screen and while ambient motion is paused. */}
          {!reduce && (
            <motion.path
              d={CABLE}
              pathLength={1}
              stroke="rgb(var(--c-signal))"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="0.08 1"
              style={{ filter: 'drop-shadow(0 0 6px rgb(var(--c-signal) / 0.8))' }}
              initial={{ strokeDashoffset: 0.08, opacity: 0 }}
              animate={
                live
                  ? {
                      strokeDashoffset: [0.08, -1],
                      opacity: [0, 1, 1, 0],
                      transition: {
                        duration: 2.4,
                        ease: 'easeInOut',
                        delay: 2.3,
                        repeat: Infinity,
                        repeatDelay: 3.2,
                        times: [0, 0.1, 0.85, 1],
                      },
                    }
                  : { opacity: 0 }
              }
            />
          )}
          {[
            [70, 132],
            [340, 70],
          ].map(([cx, cy], i) => (
            <motion.g
              key={i}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1, transition: { delay: 1.1 + i * 0.35, duration: duration.base } }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            >
              <circle cx={cx} cy={cy} r="9" fill="rgb(var(--c-signal) / 0.18)" />
              <circle cx={cx} cy={cy} r="3.5" fill="rgb(var(--c-signal))" />
            </motion.g>
          ))}
        </svg>

        <picture>
          <source
            type="image/avif"
            srcSet="/images/portrait-640.avif 640w, /images/portrait-960.avif 960w"
            sizes="(min-width: 1024px) 420px, 80vw"
          />
          <source
            type="image/webp"
            srcSet="/images/portrait-640.webp 640w, /images/portrait-960.webp 960w"
            sizes="(min-width: 1024px) 420px, 80vw"
          />
          <img
            src="/images/portrait-640.webp"
            alt={alt}
            width="640"
            height="640"
            fetchpriority="high"
            loading="lazy"
            decoding="async"
            className="absolute bottom-0 left-1/2 w-[98%] max-w-none -translate-x-1/2 select-none object-contain"
          />
        </picture>

        <div
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-2 to-transparent"
          aria-hidden="true"
        />
        <div className="spotlight" aria-hidden="true" />
      </motion.div>

      <figcaption className="mt-3 flex items-center justify-between gap-3 font-mono text-[0.75rem] uppercase tracking-wider text-muted">
        <span>{coords}</span>
        <span className="inline-flex items-center gap-1.5 text-signal-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
          {status}
        </span>
      </figcaption>
    </motion.figure>
  );
}

export default function Hero({ onOpenCVModal }) {
  const { ui, language } = useCopy();
  const { personal, certifications } = portfolioData;
  // Headline count excludes coursework/exam/concept projects.
  const projectCount = allProjects.filter((p) => !p.academic).length;
  const h = ui.hero;
  // Phones get a shorter entrance. The lead is the LCP element there, so it paints at once
  // rather than fading in (the fade would hold its paint back by a few hundred ms).
  const compact = !useMediaQuery('(min-width: 768px)');
  const leadMotion = compact ? { initial: false } : seq(3);

  const years = personal.stats.find((s) => /year/i.test(s.label.en))?.value || '4+';
  const proof = [
    { value: years, label: h.proofYears, count: true },
    { value: String(projectCount), label: h.proofProjects, count: true },
    { value: String(certifications.length), label: h.proofCerts, count: true },
    { value: 'Telkominfra', label: h.proofEmployer },
  ];

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pb-16 pt-[calc(var(--nav-h)+1.25rem)] sm:pb-24 sm:pt-[calc(var(--nav-h)+5rem)]"
    >
      <div
        className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        aria-hidden="true"
      />
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:gap-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-10 lg:gap-y-20">
          <div className="order-1 lg:col-span-7">
            <motion.p {...seq(0)} className="eyebrow mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mb-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-1 normal-case tracking-normal text-signal-ink">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="status-ping absolute inset-0 rounded-full bg-signal motion-reduce:hidden" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-signal" />
                </span>
                <span className="font-sans text-xs font-semibold">{h.status}</span>
              </span>
              <ScrambleText lines={h.roles} />
            </motion.p>

            <h1
              id="hero-heading"
              className="text-[2.125rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-display-xl"
              key={language}
            >
              <SplitText
                text={h.titleA}
                trigger="mount"
                delay={0.12}
                step={0.06}
                className="block"
                decorate={(word) => ({
                  className: h.titleAccent.includes(word) ? 'text-accent' : undefined,
                  after: word === h.titleUnderline ? <HeadlineUnderline /> : null,
                })}
              />
              <motion.span
                {...seq(2)}
                className="mt-3 block max-w-[30ch] text-display-md font-medium text-muted sm:mt-4"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1, transition: { duration: duration.slow, ease: ease.out, delay: 0.75 } }}
                  className="inline-block origin-left text-signal-ink"
                >
                  —
                </motion.span>{' '}
                <MarkedText
                  text={h.titleB}
                  marks={h.titleBMarks}
                  delay={compact ? 0.2 : 1.25}
                  step={compact ? 0.2 : 0.35}
                  markClassName="text-ink-2"
                />
              </motion.span>
            </h1>

            <motion.p
              {...leadMotion}
              className="mt-6 max-w-prose text-[0.95rem] leading-[1.6] text-ink-2 sm:mt-7 sm:text-lg sm:leading-relaxed"
            >
              <MarkedText
                text={h.lead}
                marks={h.leadTerms}
                variant="underline"
                delay={compact ? 0.2 : 1.9}
                step={compact ? 0.06 : 0.09}
                duration={0.45}
                markClassName="font-medium text-ink"
              />
            </motion.p>

            <motion.div {...seq(4)} className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
              <Magnetic className="flex sm:inline-flex [&>*]:flex-1">
                <Button
                  size="lg"
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('projects');
                  }}
                >
                  {h.ctaWork}
                  <motion.span
                    aria-hidden="true"
                    className="inline-flex"
                    animate={{
                      y: [0, 4, 0],
                      transition: { duration: 0.9, ease: 'easeInOut', delay: 2.6 },
                    }}
                  >
                    <ArrowDown size={17} />
                  </motion.span>
                </Button>
              </Magnetic>
              {/* Phones: the CV button and the social links share one row. From sm up this wrapper is display: contents, so they sit in the row above. */}
              <div className="flex items-center gap-3 sm:contents">
                <Magnetic className="flex flex-1 sm:inline-flex sm:flex-none [&>*]:flex-1">
                  <Button size="lg" variant="secondary" onClick={onOpenCVModal}>
                    <FileText size={17} aria-hidden="true" />
                    {h.ctaCV}
                  </Button>
                </Magnetic>
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={stagger(0.08, 0.9)}
                  className="flex shrink-0 items-center gap-1 sm:ml-2"
                >
                  {[
                    { label: 'LinkedIn', href: personal.linkedin, Icon: Linkedin },
                    { label: 'GitHub', href: personal.github, Icon: Github },
                    { label: 'Email', href: `mailto:${personal.email}`, Icon: Mail },
                  ].map(({ label, href, Icon }) => (
                    <motion.span
                      key={label}
                      variants={pop}
                      whileHover={{ y: -3, rotate: -8 }}
                      whileTap={{ scale: 0.9 }}
                      className="inline-flex"
                    >
                      <IconButton label={label} href={href} variant="ghost">
                        <Icon size={18} />
                      </IconButton>
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Proof strip: second on phones; a full-width row under the text and portrait on desktop */}
          <motion.dl
            key={language}
            initial="hidden"
            animate="visible"
            variants={stagger(0.09, 0.6)}
            className="order-2 grid grid-cols-2 border-y border-line lg:order-3 lg:col-span-12 lg:grid-cols-4"
          >
            {proof.map((p, i) => (
              <motion.div
                key={p.label}
                variants={rowRise}
                className={`flex flex-col gap-1 border-line py-2 sm:py-6 ${PROOF_CELL[i]}`}
              >
                <dt className="order-2 text-sm text-muted">{p.label}</dt>
                <dd
                  className={`order-1 font-display font-semibold tracking-tight ${p.count ? 'text-2xl sm:text-4xl' : 'text-xl leading-[2.25rem] sm:text-2xl sm:leading-[2.5rem]'}`}
                >
                  {p.count ? <Counter value={p.value} /> : p.value}
                </dd>
              </motion.div>
            ))}
          </motion.dl>

          <div className="order-3 lg:order-2 lg:col-span-5">
            <Portrait alt={h.portraitAlt} coords={h.coords} status="WIB · UTC+7" />
          </div>
        </div>
      </div>
    </section>
  );
}
