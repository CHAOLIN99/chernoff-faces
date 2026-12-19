import { useState } from 'react'
import { FEATURES } from '../../lib/features'
import { oddGame, recordSpot, ROUNDS_PER_GAME, type FeatureStats } from '../../lib/game'
import { Face } from '../Face'
import { GameButton } from './GameButton'
import { Scoreboard } from './Scoreboard'
import { StartScreen } from './StartScreen'
import { Timer } from './Timer'
import { TIMED_OUT, useRounds } from './useRounds'
import { SpotResults } from './SpotResults'

export function SpotGame() {
  const game = useRounds(oddGame)
  const [stats, setStats] = useState<FeatureStats>({})
  const { faces, answer, feature } = game.current

  if (!game.started) return <StartScreen onStart={game.start} />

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
    if (!game.answer(i, i === answer)) return
    setStats((s) => recordSpot(s, feature, i === answer))
  }

  const correct = game.picked === answer
  return (
    <>
      <Scoreboard round={game.round} score={game.score} streak={game.streak} />
      <Timer key={game.round} running={game.picked === null} onExpire={() => pick(TIMED_OUT)} />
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
            {correct ? 'Nice eye!' : `${game.picked === TIMED_OUT ? "Time's up" : 'Not quite'}: it was face ${answer + 1}.`} The odd face had a different{' '}
            <strong>{FEATURES[feature].label.toLowerCase()}</strong>.
          </p>
          <GameButton onClick={game.next} grabFocus={game.picked === TIMED_OUT ? 'in-game' : 'always'}>
            {game.round + 1 < ROUNDS_PER_GAME ? 'Next round' : 'See results'}
          </GameButton>
        </div>
      )}
    </>
  )
}
