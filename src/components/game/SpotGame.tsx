import { useState } from 'react'
import { FEATURES } from '../../lib/features'
import { oddRound, recordSpot, ROUNDS_PER_GAME, type FeatureStats } from '../../lib/game'
import { Face } from '../Face'
import { Scoreboard } from './Scoreboard'
import { useRounds } from './useRounds'
import { SpotResults } from './SpotResults'

export function SpotGame() {
  const game = useRounds(oddRound)
  const [stats, setStats] = useState<FeatureStats>({})
  const { faces, answer, feature } = game.current

  if (game.done) {
    return (
      <SpotResults
        score={game.score}
        stats={stats}
        onRestart={() => {
          setStats({})
          game.restart()
        }}
      />
    )
  }

  const pick = (i: number) => {
    if (game.picked !== null) return
    game.answer(i, i === answer)
    setStats((s) => recordSpot(s, feature, i === answer))
  }

  const correct = game.picked === answer
  return (
    <>
      <Scoreboard round={game.round} score={game.score} streak={game.streak} />
      <div className={`face-grid count-${faces.length}`} data-focus={game.picked !== null ? feature : undefined}>
        {faces.map((face, i) => {
          const state = game.picked === null ? '' : i === answer ? 'is-answer' : i === game.picked ? 'is-wrong' : ''
          return (
            <button
              key={`${game.round}-${i}`}
              className={`face-button ${state}`}
              onClick={() => pick(i)}
              disabled={game.picked !== null}
              aria-label={`Face ${i + 1}${state === 'is-answer' ? ', the odd one' : state === 'is-wrong' ? ', your pick' : ''}`}
            >
              <Face params={face} />
            </button>
          )
        })}
      </div>
      {game.picked !== null && (
        <div className={`feedback ${correct ? 'good' : 'bad'}`} role="status">
          <p>
            {correct ? 'Nice eye!' : `Not quite: it was face ${answer + 1}.`} The odd face had a different{' '}
            <strong>{FEATURES[feature].label.toLowerCase()}</strong>.
          </p>
          <button className="btn btn-primary" onClick={game.next} autoFocus>
            {game.round + 1 < ROUNDS_PER_GAME ? 'Next round' : 'See results'}
          </button>
        </div>
      )}
    </>
  )
}
