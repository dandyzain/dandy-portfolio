/**
 * Shape of an archive card on lg+ (a 12-column grid). Cards come in blocks of
 * four: a tall 7-column card spanning two rows, two 5-column cards beside it,
 * then a full-width card. A short last block still fills its rows: two cards
 * share one row (7 + 5), and a lone card runs full width.
 *
 * Positions are counted across the whole list, so a card's shape does not
 * change with what sits above it when the list grows.
 */
export function bentoShape(index, count) {
  const pos = index % 4;
  const blockSize = Math.min(4, count - (index - pos));
  if (blockSize === 1) return 'wide';
  if (pos === 0) return blockSize === 2 ? 'short' : 'tall';
  if (pos === 3) return 'wide';
  return 'side';
}
