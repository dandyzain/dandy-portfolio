import { describe, it, expect } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import Card from './Card';

describe('Card', () => {
  it('renders a bordered surface panel on the card radius by default', () => {
    render(<Card>body</Card>);
    const el = screen.getByText('body');
    expect(el).toHaveClass('border', 'border-line', 'bg-surface', 'rounded-card');
    expect(el).not.toHaveClass('shadow-card');
  });

  it('uses the panel radius and the resting shadow when asked', () => {
    render(
      <Card radius="panel" elevated>
        body
      </Card>
    );
    const el = screen.getByText('body');
    expect(el).toHaveClass('rounded-panel', 'shadow-card');
    expect(el).not.toHaveClass('rounded-card');
  });

  it('renders the element named by `as`', () => {
    render(<Card as="section">body</Card>);
    expect(screen.getByText('body').tagName).toBe('SECTION');
  });

  it('lets a call site override a surface class, with the last one winning', () => {
    render(<Card className="bg-line p-4">body</Card>);
    const el = screen.getByText('body');
    expect(el).toHaveClass('bg-line', 'p-4');
    expect(el).not.toHaveClass('bg-surface');
  });

  it('forwards the ref and other props to the element', () => {
    const ref = createRef();
    render(
      <Card ref={ref} tabIndex={0} data-testid="panel">
        body
      </Card>
    );
    expect(ref.current).toBe(screen.getByTestId('panel'));
    expect(ref.current).toHaveAttribute('tabindex', '0');
  });
});
