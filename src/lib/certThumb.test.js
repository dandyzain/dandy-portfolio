import { describe, expect, it } from 'vitest';
import { certThumb } from './certThumb';

describe('certThumb', () => {
  it('maps a PDF to its JPEG preview in thumbs/', () => {
    expect(certThumb({ file: '/certificate/[Google AI] - V9MG55EU17VW.pdf' })).toBe(
      '/certificate/thumbs/[Google AI] - V9MG55EU17VW.jpg'
    );
  });

  it('maps an image certificate to its JPEG preview too', () => {
    expect(certThumb({ file: '/certificate/[Make Change With Public Speaking] - Dandy Rahmat Zain.webp' })).toBe(
      '/certificate/thumbs/[Make Change With Public Speaking] - Dandy Rahmat Zain.jpg'
    );
  });
});
