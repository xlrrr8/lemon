import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import App from '@/App';

vi.mock('@/lib/sounds', () => ({
  playChessSound: vi.fn(),
  isSoundMuted: () => false,
  toggleSoundMuted: () => false,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

function playFirstMove(level = 6) {
  window.history.replaceState({}, '', `/play?mode=computer&level=${level}`);
  const view = render(<App />);
  const square = (position: string) => view.container.querySelector<HTMLElement>(`[data-position="${position}"]`)!;
  fireEvent.click(square('6,4'));
  fireEvent.click(square('4,4'));
  return { ...view, square };
}

it('plays the Stockfish reply through the real play route', async () => {
  const fetch = vi.fn().mockImplementation(async () => new Response(JSON.stringify({
    success: true, bestmove: 'bestmove e7e5 ponder g1f3', evaluation: 0,
  })));
  vi.stubGlobal('fetch', fetch);
  const { square } = playFirstMove();
  const pieceContainer = (position: string) => square(position).querySelector(':scope > div.relative.w-full.h-full');
  await waitFor(() => expect(pieceContainer('3,4')).not.toBeNull());
  expect(pieceContainer('1,4')).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('cancels a pending bot request when the play route unmounts', async () => {
  const fetch = vi.fn().mockImplementation((_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  }));
  vi.stubGlobal('fetch', fetch);
  const { unmount } = playFirstMove(7);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  unmount();
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
});
