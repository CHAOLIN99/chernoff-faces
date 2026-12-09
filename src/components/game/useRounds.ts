import { useState } from 'react'
import { ROUNDS_PER_GAME, type Random } from '../../lib/game'

/** Shared round/score bookkeeping for both game modes. */
export function useRounds<R>(makeRound: (round: number, random: Random) => R) {
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [current, setCurrent] = useState(() => makeRound(0, Math.random))
  const [picked, setPicked] = useState<number | null>(null)

  const answer = (index: number, correct: boolean) => {
    if (picked !== null) return
    setPicked(index)
    setScore((s) => s + (correct ? 1 : 0))
    setStreak((s) => (correct ? s + 1 : 0))
  }

  const next = () => {
    setRound(round + 1)
    setPicked(null)
    if (round + 1 < ROUNDS_PER_GAME) setCurrent(makeRound(round + 1, Math.random))
  }

  const restart = () => {
    setRound(0)
    setScore(0)
    setStreak(0)
    setPicked(null)
    setCurrent(makeRound(0, Math.random))
  }

  return { round, score, streak, current, picked, answer, next, restart, done: round >= ROUNDS_PER_GAME }
}
