import { describe, expect, it } from 'vitest';
import { bentoShape } from './bento';

const shapes = (count) => Array.from({ length: count }, (_, i) => bentoShape(i, count));

describe('bentoShape', () => {
  it('builds a full block as tall, side, side, wide', () => {
    expect(shapes(4)).toEqual(['tall', 'side', 'side', 'wide']);
  });

  it('repeats the block', () => {
    expect(shapes(8)).toEqual(['tall', 'side', 'side', 'wide', 'tall', 'side', 'side', 'wide']);
  });

  it('fills a short last block without leaving an empty cell', () => {
    expect(shapes(6).slice(4)).toEqual(['short', 'side']);
    expect(shapes(7).slice(4)).toEqual(['tall', 'side', 'side']);
    expect(shapes(5)[4]).toBe('wide');
  });

  it('runs a lone card full width', () => {
    expect(shapes(1)).toEqual(['wide']);
  });
});
