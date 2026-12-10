import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MotionProvider, useAmbientMotion } from './MotionContext';

function Probe() {
  const { ambient, toggleAmbient } = useAmbientMotion();
  return (
    <button type="button" aria-pressed={ambient} onClick={toggleAmbient}>
      {ambient ? 'running' : 'paused'}
    </button>
  );
}

describe('MotionProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.ambient;
  });

  it('starts running and mirrors the state onto <html>', () => {
    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.ambient).toBe('on');
  });

  it('pauses on toggle and remembers the choice across mounts', () => {
    const first = render(
      <MotionProvider>
        <Probe />
      </MotionProvider>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(document.documentElement.dataset.ambient).toBe('paused');
    expect(localStorage.getItem('dandy_portfolio_motion')).toBe('paused');
    first.unmount();

    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('throws when used outside the provider', () => {
    const original = console.error;
    console.error = () => {};
    try {
      expect(() => render(<Probe />)).toThrow(/MotionProvider/);
    } finally {
      console.error = original;
    }
  });
});
