import { useEffect, useEffectEvent, useState } from 'react'
import { SECONDS_PER_ROUND } from '../../lib/game'

const LIMIT_MS = SECONDS_PER_ROUND * 1000

interface Props {
  running: boolean
  onExpire: () => void
}

/** Countdown for one round. Give it `key={round}` so each round starts with a full clock. */
export function Timer({ running, onExpire }: Props) {
  const [left, setLeft] = useState(LIMIT_MS)
  const expire = useEffectEvent(onExpire)

  useEffect(() => {
    if (!running) return
    // Measure against a deadline: browsers slow intervals down in background tabs.
    const deadline = performance.now() + LIMIT_MS
    const id = setInterval(() => {
      const remaining = Math.max(0, deadline - performance.now())
      setLeft(remaining)
      if (remaining === 0) {
        clearInterval(id)
        expire()
      }
    }, 100)
    return () => clearInterval(id)
  }, [running])

  const seconds = Math.ceil(left / 1000)
  return (
    <div className={seconds <= 3 ? 'timer low' : 'timer'}>
      <span className="bar" style={{ '--v': left / LIMIT_MS } as React.CSSProperties} />
      <span className="timer-seconds" role="timer" aria-label="Seconds left">
        {seconds}s
      </span>
    </div>
  )
}
