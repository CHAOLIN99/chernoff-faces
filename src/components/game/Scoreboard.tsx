import { ROUNDS_PER_GAME } from '../../lib/game'

export function Scoreboard({ round, score, streak }: { round: number; score: number; streak: number }) {
  return (
    <div className="scoreboard" aria-live="polite">
      <span>
        Round <strong>{Math.min(round + 1, ROUNDS_PER_GAME)}</strong>/{ROUNDS_PER_GAME}
      </span>
      <span>
        Score <strong>{score}</strong>
      </span>
      <span className={streak >= 3 ? 'streak hot' : 'streak'}>
        Streak <strong>{streak}</strong>
        {streak >= 3 ? ' 🔥' : ''}
      </span>
    </div>
  )
}
