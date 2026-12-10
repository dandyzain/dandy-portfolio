import { describe, it, expect } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('joins truthy class names and drops falsy values', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('returns an empty string when nothing is truthy', () => {
    expect(cn(false, null)).toBe('');
  });

  it('lets the class written last win a conflict, so a className override beats its base', () => {
    expect(cn('px-2.5 py-1', 'px-3.5')).toBe('py-1 px-3.5');
    expect(cn('bg-surface text-ink-2', 'bg-ink text-bg')).toBe('bg-ink text-bg');
  });

  it('keeps a hover colour override in place of the hover it replaces', () => {
    expect(cn('border-line hover:border-ink/40', 'border-ink hover:border-ink')).toBe('border-ink hover:border-ink');
  });

  it('keeps utilities that do not conflict, including responsive and touch variants', () => {
    expect(cn('h-9 coarse:h-11 text-ink', 'h-8')).toBe('coarse:h-11 text-ink h-8');
    expect(cn('text-ink md:text-muted', 'text-bg')).toBe('md:text-muted text-bg');
  });

  it('reads the project font sizes as sizes, so they never drop a text colour', () => {
    expect(cn('text-ink', 'text-eyebrow')).toBe('text-ink text-eyebrow');
    expect(cn('text-xs text-ink-2', 'text-display-lg')).toBe('text-ink-2 text-display-lg');
  });

  it('does not let a text size drop an earlier line-height class', () => {
    expect(cn('leading-tight', 'text-sm')).toBe('leading-tight text-sm');
  });

  it('lets a later font family win', () => {
    expect(cn('font-mono', 'font-sans')).toBe('font-sans');
  });

  it('merges the semantic radius and stacking tokens like any other utility', () => {
    expect(cn('rounded-control', 'rounded-card')).toBe('rounded-card');
    expect(cn('z-raised', 'z-dialog')).toBe('z-dialog');
  });
});
