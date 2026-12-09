import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge needs the project's own tokens, or it reads them as the wrong kind of class (for
// example `text-eyebrow` as a text colour, which would drop a real text colour). Keep in step with
// tailwind.config.js.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      borderRadius: ['control', 'card', 'panel'],
    },
    classGroups: {
      'font-size': [{ text: ['display-xl', 'display-lg', 'display-md', 'eyebrow'] }],
      z: [{ z: ['raised', 'sticky', 'nav', 'dialog', 'skip', 'toast'] }],
    },
  },
  override: {
    // Tailwind emits `leading-*` after a font size's own line-height, so a later `text-*` must not
    // drop an earlier `leading-*`, which tailwind-merge would do by default.
    conflictingClassGroups: { 'font-size': [] },
  },
});

/**
 * Joins class names, drops falsy values and resolves Tailwind conflicts: when two utilities set the
 * same property, the one written last wins, so a `className` override replaces its base.
 */
export function cn(...parts) {
  return twMerge(parts.filter(Boolean).join(' '));
}
