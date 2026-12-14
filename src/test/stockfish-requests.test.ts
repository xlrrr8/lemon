import { afterEach, expect, it, vi } from 'vitest';
import { analyzePositionStockfish, getBestMoveStockfish } from '@/lib/engine';

const position = (move: number) =>
    `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 ${move}`;
const response = () => new Response(JSON.stringify({
    success: true, evaluation: 0.25, bestmove: 'bestmove e2e4 ponder e7e5',
}));

afterEach(() => vi.unstubAllGlobals());

it('shares one fetch across bot and evaluation consumers and reuses its result', async () => {
    const fetch = vi.fn().mockResolvedValue(response());
    vi.stubGlobal('fetch', fetch);
    const fen = position(101);
    const [move, analysis] = await Promise.all([
        getBestMoveStockfish(fen, 3),
        analyzePositionStockfish(fen, 8),
    ]);
    expect(move).toEqual({ from: [6, 4], to: [4, 4] });
    expect(analysis?.evaluation).toBe(0.25);
    expect(await analyzePositionStockfish(fen, 8)).toBe(analysis);
    expect(fetch).toHaveBeenCalledTimes(1);
});

it('keeps different depths separate', async () => {
    const fetch = vi.fn().mockImplementation(async () => response());
    vi.stubGlobal('fetch', fetch);
    await Promise.all([8, 10].map(depth => analyzePositionStockfish(position(102), depth)));
    expect(fetch).toHaveBeenCalledTimes(2);
});

it('cancels only the departing consumer while another consumer still needs the fetch', async () => {
    let reply!: (value: Response) => void;
    const fetch = vi.fn().mockImplementation(() => new Promise<Response>(resolve => { reply = resolve; }));
    vi.stubGlobal('fetch', fetch);
    const controller = new AbortController();
    const departed = analyzePositionStockfish(position(103), 8, controller.signal);
    const remains = analyzePositionStockfish(position(103), 8);
    controller.abort();
    expect(await departed).toBeNull();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(false);
    reply(response());
    expect(await remains).not.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
});

it('aborts the underlying fetch when the last consumer leaves and retries cleanly', async () => {
    const fetch = vi.fn()
        .mockImplementationOnce((_url, { signal }) => new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
        }))
        .mockImplementationOnce(async () => response());
    vi.stubGlobal('fetch', fetch);
    const controller = new AbortController();
    const obsolete = analyzePositionStockfish(position(104), 8, controller.signal);
    controller.abort();
    expect(await obsolete).toBeNull();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(await analyzePositionStockfish(position(104), 8)).not.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
});

it('does not cache an HTTP failure', async () => {
    const fetch = vi.fn()
        .mockResolvedValueOnce(new Response(null, { status: 503 }))
        .mockImplementationOnce(async () => response());
    vi.stubGlobal('fetch', fetch);
    expect(await analyzePositionStockfish(position(105), 8)).toBeNull();
    expect(await analyzePositionStockfish(position(105), 8)).not.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
});
