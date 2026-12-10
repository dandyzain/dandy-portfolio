import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Dialog from './Dialog';

// Focus trapping relies on layout (offsetParent), which jsdom does not model,
// so it is covered by the Playwright suite instead.
describe('Dialog', () => {
  it('renders a modal dialog named by its title', () => {
    render(
      <Dialog open title="Certificate" onClose={() => {}}>
        <p>body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { name: 'Certificate' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('calls onClose on Escape', () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Certificate" onClose={onClose}>
        <p>body</p>
      </Dialog>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose from the close button', () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Certificate" onClose={onClose}>
        <p>body</p>
      </Dialog>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('makes the page behind it inert while open, and restores it on close', async () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);
    try {
      const { rerender } = render(
        <Dialog open title="T" onClose={() => {}}>
          <p>x</p>
        </Dialog>
      );
      expect(root.hasAttribute('inert')).toBe(true);
      rerender(
        <Dialog open={false} title="T" onClose={() => {}}>
          <p>x</p>
        </Dialog>
      );
      await waitFor(() => expect(root.hasAttribute('inert')).toBe(false));
    } finally {
      root.remove();
    }
  });

  it('rises as a sheet on small screens by default', () => {
    render(
      <Dialog open title="Menu" onClose={() => {}}>
        <p>body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toHaveClass('max-h-[92dvh]', 'rounded-t-panel');
    expect(dialog).not.toHaveClass('h-[100dvh]');
  });

  it('fills the viewport on small screens when mobile is fullscreen', () => {
    render(
      <Dialog open title="Menu" mobile="fullscreen" onClose={() => {}}>
        <p>body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toHaveClass('h-[100dvh]');
    expect(dialog).not.toHaveClass('rounded-t-panel');
  });
});
