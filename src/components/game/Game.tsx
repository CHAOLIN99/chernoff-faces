import { useState } from 'react'
import { SpotGame } from './SpotGame'
import { ReadGame } from './ReadGame'

const MODES = {
  spot: { label: 'Spot the odd face', blurb: 'One face hides a different number. Find it before the differences get tiny.' },
  read: { label: 'Read the face', blurb: 'One face, four spending profiles. Which data drew this face?' },
} as const

type Mode = keyof typeof MODES

export function Game() {
  const [mode, setMode] = useState<Mode>('spot')
  return (
    <section id="play" className="section" aria-labelledby="play-title">
      <div className="section-head">
        <p className="eyebrow">Play</p>
        <h2 id="play-title">Train your face-reading brain</h2>
        <p className="lede">{MODES[mode].blurb}</p>
      </div>
      <div className="segmented" role="group" aria-label="Game mode">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {MODES[m].label}
          </button>
        ))}
      </div>
      <div className="card game" tabIndex={-1}>{mode === 'spot' ? <SpotGame key="spot" /> : <ReadGame key="read" />}</div>
    </section>
  )
}
