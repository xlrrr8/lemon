import { Chess } from 'chess.js';
import { fenToBoard } from '@/lib/engine';

export function getTodaySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function dayOffset(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function solvedDates() {
  const history = localStorage.getItem('puzzle_dates') || '';
  const last = localStorage.getItem('puzzle_solved_date');
  return new Set([...history.split(','), last].map(Number).filter(Boolean));
}

export function recordSolve(today: number) {
  const dates = solvedDates();
  dates.add(today);
  localStorage.setItem('puzzle_dates', [...dates].sort((a,b) => a-b).slice(-14).join(','));
  localStorage.setItem('puzzle_solved_date', String(today));
}

interface Puzzle {
  fen: string;
  solution: string[];
  themes: string[];
  rating: number | null;
}

// A playable back-rank tactic when the daily service is unavailable.
const practice: Puzzle = {
  fen: 'r6k/5ppp/8/8/8/8/4R3/4R1K1 w - - 0 1',
  solution: ['e2e8', 'a8e8', 'e1e8'],
  themes: ['mateIn2', 'backRankMate'],
  rating: null,
};

async function fetchPuzzle(): Promise<Puzzle> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch('https://lichess.org/api/puzzle/daily', {
      signal: controller.signal, headers: { Accept: 'application/json' },
    });
    if (!response.ok) return practice;
    const { game, puzzle } = await response.json();
    const chess = new Chess();
    chess.loadPgn(game.pgn);
    const fen = chess.fen();
    if (!puzzle.solution?.length || !Array.isArray(puzzle.themes)) return practice;
    for (const move of puzzle.solution) chess.move(move);
    return { fen, solution: puzzle.solution, themes: puzzle.themes, rating: puzzle.rating };
  } catch {
    return practice;
  } finally {
    clearTimeout(timeout);
  }
}

function position(puzzle: Puzzle) {
  const boardState = fenToBoard(puzzle.fen);
  return { ...puzzle, boardState, playerColor: boardState.currentTurn };
}

export type PuzzleState = ReturnType<typeof position>;

// Share one request and position across the homepage, solve page and retries.
let cached: { date: number; task: Promise<Puzzle> } | undefined;
export async function getDailyPuzzle() {
  const date = getTodaySeed();
  if (cached?.date !== date) cached = { date, task: fetchPuzzle() };
  return position(await cached.task);
}
