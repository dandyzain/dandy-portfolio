import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Button from './Button';

describe('Button', () => {
  it('renders a <button> with type="button" by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('renders an <a> when href is set, and opens external links safely', () => {
    render(<Button href="https://example.com">Visit</Button>);
    const link = screen.getByRole('link', { name: 'Visit' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps internal links in the same tab', () => {
    render(<Button href="/work/kepo">Case study</Button>);
    expect(screen.getByRole('link', { name: 'Case study' })).not.toHaveAttribute('target');
  });

  it('applies the requested variant and size classes', () => {
    render(
      <Button variant="ghost" size="sm">
        Small
      </Button>
    );
    const el = screen.getByRole('button', { name: 'Small' });
    expect(el.className).toMatch(/\bh-9\b/);
    expect(el.className).toMatch(/hover:bg-surface-2/);
  });
});
