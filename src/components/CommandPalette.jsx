import { useRef } from 'react';
import { Command } from 'cmdk';
import { FileText, Languages, Mail, Moon, Pause, Play, Search, Sun } from 'lucide-react';
import Dialog from './ui/Dialog';
import { useToast } from './ui/Toast';
import { useCopy } from '../hooks/useCopy';
import { allProjects } from '../hooks/useProjects';
import { scrollToSection } from '../hooks/useActiveSection';
import { openProject } from '../lib/projectUrl';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAmbientMotion } from '../context/MotionContext';
import { portfolioData } from '../data/portfolioData';
import { SECTIONS } from '../data/sections';
import { shortTitle } from '../data/projectMeta';

const ITEM =
  'flex w-full cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 text-left text-sm text-ink-2 ' +
  'data-[selected=true]:bg-surface-2 data-[selected=true]:text-ink';
const HEADING = 'block px-3 pb-1 pt-3 font-mono text-xs uppercase tracking-[0.08em] text-muted';

/**
 * Command palette, opened with Ctrl/Cmd+K (see App). Lazy-loaded so cmdk stays out of the first load.
 * Type to filter, arrow keys to move, Enter to run, Esc to close (Dialog handles Esc and focus).
 */
export default function CommandPalette({ onClose, onOpenCV }) {
  const { ui } = useCopy();
  const { toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { ambient, toggleAmbient } = useAmbientMotion();
  const toast = useToast();
  const inputRef = useRef(null);

  // Close first, then act: a dialog the action opens then takes focus from the trigger,
  // not from this palette's input.
  const run = (action) => () => {
    onClose();
    action();
  };

  const copyEmail = async () => {
    onClose();
    try {
      await navigator.clipboard.writeText(portfolioData.personal.email);
      toast(ui.common.copied);
    } catch {
      /* clipboard blocked: the address is on the page */
    }
  };

  const themeLabel = isDark ? ui.common.themeToLight : ui.common.themeToDark;

  return (
    <Dialog
      open
      onClose={onClose}
      size="md"
      title={ui.palette.title}
      closeLabel={ui.common.close}
      initialFocusRef={inputRef}
      footer={<p className="hidden text-xs text-muted sm:block">{ui.palette.hint}</p>}
    >
      <Command label={ui.palette.title} loop>
        <div className="flex items-center gap-2.5 border-b border-line px-5">
          <Search size={17} aria-hidden="true" className="shrink-0 text-muted" />
          <Command.Input
            ref={inputRef}
            placeholder={ui.palette.placeholder}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
        </div>

        <Command.List className="max-h-[min(60dvh,26rem)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-muted">{ui.palette.empty}</Command.Empty>

          <Command.Group heading={<span className={HEADING}>{ui.palette.sections}</span>}>
            {SECTIONS.map((s) => {
              const label = ui.nav[s.nav];
              return (
                <Command.Item
                  key={s.id}
                  value={`section ${s.id}`}
                  keywords={[label]}
                  onSelect={run(() => scrollToSection(s.id))}
                  className={ITEM}
                >
                  <span className="font-mono text-xs text-muted" aria-hidden="true">
                    {s.index}
                  </span>
                  {label}
                </Command.Item>
              );
            })}
          </Command.Group>

          <Command.Group heading={<span className={HEADING}>{ui.palette.work}</span>}>
            {allProjects.map((p) => {
              const title = shortTitle(p.title);
              return (
                <Command.Item
                  key={p.slug}
                  value={`work ${p.slug}`}
                  keywords={[title, p.category]}
                  onSelect={run(() => openProject(p.slug))}
                  className={ITEM}
                >
                  {title}
                  <span className="ml-auto truncate text-xs text-muted">{p.category}</span>
                </Command.Item>
              );
            })}
          </Command.Group>

          <Command.Group heading={<span className={HEADING}>{ui.palette.actions}</span>}>
            <Command.Item value="action theme" keywords={[themeLabel]} onSelect={run(toggleTheme)} className={ITEM}>
              {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              {themeLabel}
            </Command.Item>
            <Command.Item
              value="action language"
              keywords={[ui.common.languageSwitch]}
              onSelect={run(toggleLanguage)}
              className={ITEM}
            >
              <Languages size={16} aria-hidden="true" />
              {ui.common.languageSwitch}
            </Command.Item>
            <Command.Item value="action email" keywords={[ui.common.copyEmail]} onSelect={copyEmail} className={ITEM}>
              <Mail size={16} aria-hidden="true" />
              {ui.common.copyEmail}
            </Command.Item>
            <Command.Item value="action cv" keywords={[ui.palette.openCv]} onSelect={run(onOpenCV)} className={ITEM}>
              <FileText size={16} aria-hidden="true" />
              {ui.palette.openCv}
            </Command.Item>
            <Command.Item
              value="action motion"
              keywords={[ui.common.ambientMotion]}
              onSelect={run(toggleAmbient)}
              className={ITEM}
            >
              {ambient ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {ambient ? ui.palette.pauseMotion : ui.palette.resumeMotion}
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </Dialog>
  );
}
