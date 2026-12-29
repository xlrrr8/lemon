import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Crown, Sun, User } from 'lucide-react';
import { PieceArt } from '@/components/PieceArt';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { dayOffset, getDailyPuzzle, getTodaySeed, solvedDates, type PuzzleState } from './dailyPuzzleData';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const mates = ['Mate in one', 'Mate in two', 'Mate in three', 'Mate in four', 'Mate in five'];

function PuzzlePreview({ puzzle }: { puzzle: PuzzleState | null }) {
  const pieces = puzzle?.boardState.board.flat() ?? [];
  if (puzzle?.playerColor === 'black') pieces.reverse();
  return (
    <Link to="/puzzle" aria-label="Open puzzle board" aria-busy={!puzzle}
      className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-[3.5%] ring-1 ring-white/25 transition hover:ring-orange-400">
      {Array.from({ length: 64 }, (_, i) => {
        const piece = pieces[i];
        return (
          <div key={i} className={(i + Math.floor(i / 8)) % 2 ? 'bg-chess-dark' : 'bg-chess-light'}>
            {piece && <PieceArt type={piece.type} color={piece.color} />}
          </div>
        );
      })}
    </Link>
  );
}

function Week({ now, history }: { now: Date; history: Set<number> }) {
  const today = (now.getDay() + 6) % 7;
  return (
    <ol aria-label="Puzzles solved this week" className="my-5 flex justify-between md:my-[8%]">
      {days.map((day, i) => {
        const solved = history.has(getTodaySeed(dayOffset(now, i - today)));
        return (
          <li key={day} aria-current={i === today ? 'date' : undefined}
            className="flex flex-col items-center gap-1 text-xs font-medium md:gap-2 md:text-[clamp(13px,1.35vw,19px)]">
            <span className={`grid size-7 place-items-center rounded-full md:size-[clamp(28px,3.4vw,46px)] ${
              solved ? 'bg-[#ff8000] text-black' : i === today ? 'border-2 border-[#ff8000]' : 'border-2 border-white/35'
            }`}>
              {solved && <Check className="size-3/5" strokeWidth={3} />}
            </span>
            {day}<span className="sr-only">{solved ? ' solved' : ' incomplete'}</span>
          </li>
        );
      })}
    </ol>
  );
}

function GameSetup({ open, onChange }: { open: boolean; onChange: (value: boolean) => void }) {
  const [mode, setMode] = useState('computer');
  const [time, setTime] = useState(0);
  const [level, setLevel] = useState(4);
  const option = (active: boolean) => `rounded-xl border px-1 py-3 text-sm font-semibold transition hover:border-orange-400 ${
    active ? 'border-orange-400 bg-orange-500/10 text-orange-400' : 'border-white/20'
  }`;
  return (
    <Dialog open={open} onOpenChange={onChange}>
      <DialogContent aria-describedby={undefined} className="max-h-[92dvh] w-[94%] overflow-y-auto rounded-2xl">
        <DialogHeader><DialogTitle className="text-2xl">New game</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          {['computer', 'human'].map(m => (
            <button key={m} aria-pressed={mode === m} className={option(mode === m)} onClick={() => setMode(m)}>
              {m === 'computer' ? 'Computer' : 'Pass & play'}
            </button>
          ))}
        </div>
        <fieldset>
          <legend className="mb-2 font-semibold">Time per player</legend>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 3, 10].map(t => (
              <button key={t} aria-pressed={time === t} className={option(time === t)} onClick={() => setTime(t)}>
                {t ? t + ' min' : 'Untimed'}
              </button>
            ))}
          </div>
        </fieldset>
        {mode === 'computer' && (
          <fieldset>
            <legend className="mb-2 font-semibold">Difficulty</legend>
            <div className="grid grid-cols-2 gap-2">
              {['Squire', 'Knight', 'Warlord', 'Grandmaster'].map((name, i) => {
                const value = i * 3 + 1;
                return <button key={name} aria-pressed={level === value} className={option(level === value)}
                  onClick={() => setLevel(value)}>{name}</button>;
              })}
            </div>
          </fieldset>
        )}
        <Link to={`/play?mode=${mode}&time=${time}&level=${level}`}
          className="rounded-full bg-[#ff8000] py-3 text-center font-bold text-black hover:bg-orange-400">Start game</Link>
      </DialogContent>
    </Dialog>
  );
}

export default function Index() {
  const [setup, setSetup] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [puzzle, setPuzzle] = useState<PuzzleState | null>(null);
  const history = solvedDates();
  const solved = history.has(getTodaySeed(now));

  useEffect(() => {
    let active = true;
    getDailyPuzzle().then(data => { if (active) setPuzzle(data); });
    const midnight = window.setTimeout(() => setNow(new Date()), dayOffset(now, 1).getTime() - Date.now() + 50);
    return () => { active = false; window.clearTimeout(midnight); };
  }, [now]);

  const mate = puzzle?.themes.find(t => /^mateIn[1-5]$/.test(t));
  const title = mate ? mates[Number(mate.slice(-1)) - 1] : 'Best move';
  return (
    <div className="min-h-dvh bg-background font-display text-[#faf8f4]">
      <div className="mx-auto w-[92%] max-w-[1320px]">
        <header className="flex h-[clamp(66px,8vw,104px)] items-center justify-between border-b border-white/25">
          <Link to="/" className="flex items-center gap-1.5 text-[clamp(24px,3.65vw,48px)] font-bold tracking-[-0.06em] md:gap-3">
            <Crown className="size-[1.1em] text-[#ff8000]" /><span>Orange<span className="text-[#ff8000]">.</span></span>
          </Link>
          <nav className="flex items-center gap-2 text-sm font-semibold min-[480px]:gap-5 md:gap-8 md:text-[clamp(16px,1.55vw,22px)]">
            <button className="hidden hover:text-orange-400 min-[480px]:block" onClick={() => setSetup(true)}>Play</button>
            <Link className="hidden hover:text-orange-400 min-[580px]:block" to="/puzzle">Puzzles</Link>
            <div className="relative grid size-10 place-items-center [&_button]:absolute [&_button]:inset-0 [&_button]:opacity-0 focus-within:ring-2">
              <Sun className="pointer-events-none size-6 text-[#ff8000] md:size-8" />
              <ThemeSwitcher />
            </div>
            {signedIn && <Link to="/profile" aria-label="Profile"><User /></Link>}
            <button onClick={() => setSignedIn(!signedIn)} className="rounded-xl border border-white/70 px-3 py-2 hover:border-orange-400 md:px-5">
              {signedIn ? 'Sign out' : 'Sign in'}
            </button>
          </nav>
        </header>

        <main className="mx-auto grid max-w-[490px] items-center gap-5 py-5 md:min-h-[calc(100svh-clamp(66px,8vw,104px))] md:max-w-[min(100%,max(740px,155svh))] md:grid-cols-2 md:gap-[3.5%] md:py-9">
          <PuzzlePreview puzzle={puzzle} />
          <div>
            <section className="rounded-[24px] border border-white/20 bg-card p-[6%] md:rounded-[clamp(20px,2.6vw,38px)] md:p-[7%]">
              <div className="flex items-center gap-3 text-lg font-bold md:text-[clamp(20px,2.5vw,34px)]">
                <Sun className="size-[1.45em] text-[#ff8000]" strokeWidth={1.7} />
                {puzzle?.rating === null ? 'Practice puzzle' : 'Daily puzzle'}
              </div>
              <div aria-live="polite">
                <h1 className="mb-1 mt-[6%] text-[clamp(34px,10vw,50px)] leading-[1.06] tracking-[-0.05em] md:text-[clamp(38px,5.2vw,74px)]">{title}</h1>
                <p className="text-lg font-medium leading-tight text-white/70 md:mt-3 md:text-[clamp(19px,2.5vw,34px)]">
                  {puzzle ? puzzle.playerColor === 'white' ? 'White to move' : 'Black to move' : 'Loading puzzle…'}
                </p>
              </div>
              <Week now={now} history={history} />
              <Link to="/puzzle" className="flex items-center justify-center gap-2 rounded-full bg-[#ff8000] py-[3.25%] text-xl font-bold leading-tight text-black hover:bg-orange-400 md:gap-4 md:text-[clamp(23px,2.65vw,36px)]">
                {solved ? 'Replay puzzle' : 'Solve puzzle'} <ArrowUpRight className="size-[1em]" strokeWidth={2.5} />
              </Link>
            </section>
            <button onClick={() => setSetup(true)} className="ml-[6%] mt-[5%] flex items-center gap-2 border-b-2 border-current pb-1 text-lg font-bold leading-tight hover:text-orange-400 md:text-[clamp(20px,2.35vw,32px)]">
              Play a game <ArrowRight className="size-[1em]" />
            </button>
          </div>
        </main>
      </div>
      <GameSetup open={setup} onChange={setSetup} />
    </div>
  );
}
