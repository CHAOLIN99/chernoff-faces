import { FEATURES } from '../../lib/features'
import { ROUNDS_PER_GAME, type FeatureStats } from '../../lib/game'
import type { FeatureId } from '../../lib/types'
import { GameButton } from './GameButton'

interface Props {
  score: number
  stats: FeatureStats
  onRestart: () => void
}

const verdict = (score: number) =>
  score >= 9 ? 'Face whisperer' : score >= 7 ? 'Sharp-eyed' : score >= 4 ? 'Getting there' : 'Faces are hard!'

export function SpotResults({ score, stats, onRestart }: Props) {
  const rows = (Object.entries(stats) as [FeatureId, { seen: number; found: number }][]).sort(
    (a, b) => b[1].found / b[1].seen - a[1].found / a[1].seen,
  )
  return (
    <div className="results">
      <p className="results-score">
        {score}/{ROUNDS_PER_GAME}
      </p>
      <h3>{verdict(score)}</h3>
      <p className="muted">How often you caught each feature when it was the one that changed:</p>
      <ul className="bars">
        {rows.map(([feature, { seen, found }]) => (
          <li key={feature}>
            <span>{FEATURES[feature].label}</span>
            <span className="bar" style={{ '--v': found / seen } as React.CSSProperties} />
            <span className="num">
              {found}/{seen}
            </span>
          </li>
        ))}
      </ul>
      <p className="insight">
        <strong>That spread is the point.</strong> Studies of Chernoff faces found that features are not equally
        noticeable. In a real chart, the column you map to a loud feature looks more important than one mapped to a
        quiet feature, even if they matter equally.
      </p>
      <GameButton onClick={onRestart}>
        Play again
      </GameButton>
    </div>
  )
}
