import { useRef, useState } from 'react'
import { ROUNDS_PER_GAME, type Random } from '../../lib/game'

/** `picked` value when the clock ran out; matches no option. */
export const TIMED_OUT = -1

/** Shared round/score bookkeeping for both game modes. */
export function useRounds<R>(makeGame: (random: Random) => R[]) {
  const [started, setStarted] = useState(false)
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [rounds, setRounds] = useState(() => makeGame(Math.random))
  const [picked, setPicked] = useState<number | null>(null)

  // A ref, because a click and the clock can both land before React re-renders.
  const locked = useRef(false)

  /** Returns false if the round was already answered. */
  const answer = (index: number, correct: boolean) => {
    if (locked.current) return false
    locked.current = true
    setPicked(index)
    setScore((s) => s + (correct ? 1 : 0))
    setStreak((s) => (correct ? s + 1 : 0))
    return true
  }

  const next = () => {
    locked.current = false
    setRound(round + 1)
    setPicked(null)
  }

  const restart = () => {
    locked.current = false
    setRound(0)
    setScore(0)
    setStreak(0)
    setPicked(null)
    setRounds(makeGame(Math.random))
  }

  return {
    started,
    start: () => setStarted(true),
    round,
    score,
    streak,
    current: rounds[Math.min(round, ROUNDS_PER_GAME - 1)] as R,
    picked,
    answer,
    next,
    restart,
    done: round >= ROUNDS_PER_GAME,
  }
}
