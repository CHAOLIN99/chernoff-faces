import { useEffect, useState } from 'react'
import { NEUTRAL_FACE } from '../lib/features'
import { FEATURE_IDS, type FaceParams } from '../lib/types'
import { Face } from './Face'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The hero face drifts through moods; it pauses in background tabs and under reduced motion. */
export function Hero() {
  const [mood, setMood] = useState<FaceParams>({ ...NEUTRAL_FACE, smile: 0.85, blush: 0.6 })

  useEffect(() => {
    if (reducedMotion()) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      setMood(Object.fromEntries(FEATURE_IDS.map((f) => [f, 0.15 + Math.random() * 0.7])) as FaceParams)
    }, 2400)
    return () => window.clearInterval(id)
  }, [])

  return (
    <header className="hero">
      <div className="hero-text">
        <p className="eyebrow">A 1973 idea, made playable</p>
        <h1>
          Can you read a face <span className="accent">made of numbers?</span>
        </h1>
        <p className="lede">
          Chernoff faces turn each row of data into a cartoon face: one number sets the smile, another the eyes,
          another the eyebrows. Your brain does the rest. Play the game, build a face by hand, then drop in your own
          spending.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#play">
            Play the game
          </a>
          <a className="btn" href="#explore">
            Visualize your data
          </a>
        </div>
      </div>
      <div className="hero-face" aria-hidden>
        <Face params={mood} className="animated" />
      </div>
    </header>
  )
}
