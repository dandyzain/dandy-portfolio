import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CertificateModal from './CertificateModal';

// The modal reads its copy through useCopy. Pin English so the assertions match what a visitor sees.
vi.mock('../hooks/useCopy', async () => {
  const { uiCopy } = await import('../data/uiCopy');
  return { useCopy: () => ({ language: 'en', ui: uiCopy.en }) };
});

const certificate = (id) => ({
  id,
  title: `Certificate ${id}`,
  issuer: 'Issuer',
  file: `certificate/${id}.webp`,
  fileType: 'image',
  category: 'ai',
});
const items = [certificate('a'), certificate('b'), certificate('c')];

function renderModal({ current = items[0], list = items, onNavigate = vi.fn() } = {}) {
  const view = (cur) => (
    <CertificateModal isOpen onClose={() => {}} certificate={cur} items={list} onNavigate={onNavigate} />
  );
  const result = render(view(current));
  return { onNavigate, rerenderWith: (cur) => result.rerender(view(cur)) };
}

afterEach(() => cleanup());

describe('CertificateModal navigation', () => {
  it('shows the position and disables Previous on the first certificate', () => {
    renderModal({ current: items[0] });
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous certificate' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Next certificate' })).toHaveAttribute('aria-disabled', 'false');
  });

  it('steps to the neighbouring certificate from the nav buttons', () => {
    const { onNavigate } = renderModal({ current: items[1] });
    fireEvent.click(screen.getByRole('button', { name: 'Next certificate' }));
    expect(onNavigate).toHaveBeenLastCalledWith(items[2]);
    fireEvent.click(screen.getByRole('button', { name: 'Previous certificate' }));
    expect(onNavigate).toHaveBeenLastCalledWith(items[0]);
  });

  it('steps with the arrow keys', () => {
    const { onNavigate } = renderModal({ current: items[1] });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(onNavigate).toHaveBeenLastCalledWith(items[2]);
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(onNavigate).toHaveBeenLastCalledWith(items[0]);
  });

  it('does nothing past either end of the list', () => {
    const { onNavigate } = renderModal({ current: items[2] });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.click(screen.getByRole('button', { name: 'Next certificate' }));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('ignores arrow keys pressed with a modifier, so browser shortcuts keep working', () => {
    const { onNavigate } = renderModal({ current: items[1] });
    fireEvent.keyDown(document, { key: 'ArrowLeft', altKey: true });
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('announces the new certificate and its position', () => {
    const { rerenderWith } = renderModal({ current: items[0] });
    rerenderWith(items[1]);
    expect(screen.getByText('Certificate b, 2 of 3')).toBeInTheDocument();
  });

  it('hides the navigation when the certificate is the only one', () => {
    renderModal({ current: items[0], list: [items[0]] });
    expect(screen.queryByRole('navigation', { name: 'Certificate navigation' })).not.toBeInTheDocument();
  });
});
