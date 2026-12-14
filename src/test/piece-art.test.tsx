import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { createInitialBoard } from '@/lib/chess';
import { PieceArt } from '@/components/PieceArt';
import ChessSquare from '@/components/ChessSquare';

it('renders all 12 piece and color combinations as scalable artwork', () => {
  const pieces = createInitialBoard().flat().filter(piece => piece !== null);
  const { getAllByRole } = render(
    <div>{pieces.map(p => <PieceArt key={p.id} type={p.type} color={p.color} />)}</div>
  );
  const icons = getAllByRole('img');
  expect(icons).toHaveLength(32);
  expect(new Set(icons.map(icon => icon.getAttribute('aria-label'))).size).toBe(12);
  icons.forEach(icon => expect(icon).toHaveAttribute('viewBox', '0 0 160 160'));
});

it('selects a draggable pawn only once per tap', () => {
  const select = vi.fn();
  const { getByRole } = render(
    <ChessSquare piece={{ id: 'wp', type: 'pawn', color: 'white' }} position={[6, 4]}
      isLight isSelected={false} isValidMove={false} isLastMove={false}
      isKingInCheck={false} currentTurn="white" canDragPiece onClick={select} />
  );
  const pawn = getByRole('img', { name: 'white pawn' });
  fireEvent(pawn, new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
  fireEvent.pointerUp(pawn);
  fireEvent.click(pawn);
  expect(select).toHaveBeenCalledTimes(1);
});
