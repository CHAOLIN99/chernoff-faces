import { FEATURES } from '../../lib/features'
import { READ_CATEGORIES, READ_FEATURES, readFace, readGame, ROUNDS_PER_GAME } from '../../lib/game'
import { Face } from '../Face'
import { GameButton } from './GameButton'
import { Scoreboard } from './Scoreboard'
import { StartScreen } from './StartScreen'
import { Timer } from './Timer'
import { TIMED_OUT, useRounds } from './useRounds'

export function ReadGame() {
  const game = useRounds(readGame)
  const { options, answer } = game.current

  if (!game.started) return <StartScreen onStart={game.start} />

  if (game.done) {
    return (
      <div className="results">
        <p className="results-score">
          {game.score}/{ROUNDS_PER_GAME}
        </p>
        <h3>{game.score >= 8 ? 'Fluent in face' : 'Practice makes perfect'}</h3>
        <p className="insight">
          Reading exact values off a face is hard: faces are great for spotting <em>which</em> days look unusual, and
          poor for reading <em>how much</em>. That is why the explorer below shows the bars next to each face.
        </p>
        <GameButton onClick={game.restart}>
          Play again
        </GameButton>
      </div>
    )
  }

  return (
    <>
      <Scoreboard round={game.round} score={game.score} streak={game.streak} />
      <Timer key={game.round} running={game.picked === null} onExpire={() => game.answer(TIMED_OUT, false)} />
      <div className="read-layout">
        <figure className="read-target">
          <Face params={readFace(options[answer] ?? [])} title="The face to decode" />
          <figcaption>
            <ul className="legend">
              {READ_FEATURES.map((feature, i) => (
                <li key={feature}>
                  <strong>{READ_CATEGORIES[i]}</strong> → {FEATURES[feature].label.toLowerCase()} (more = {FEATURES[feature].high})
                </li>
              ))}
            </ul>
          </figcaption>
        </figure>
        <div className="read-options">
          {options.map((values, i) => {
            const state = game.picked === null ? '' : i === answer ? 'is-answer' : i === game.picked ? 'is-wrong' : ''
            return (
              <button
                key={`${game.round}-${i}`}
                className={`option ${state}`}
                onClick={() => game.answer(i, i === answer)}
                disabled={game.picked !== null}
                aria-label={`Option ${String.fromCharCode(65 + i)}: ${READ_CATEGORIES.map((c, j) => `${c} ${Math.round((values[j] ?? 0) * 100)}%`).join(', ')}`}
              >
                <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                <ul className="bars compact" aria-hidden>
                  {READ_CATEGORIES.map((c, j) => (
                    <li key={c}>
                      <span>{c}</span>
                      <span className="bar" style={{ '--v': values[j] ?? 0 } as React.CSSProperties} />
                    </li>
                  ))}
                </ul>
              </button>
            )
          })}
        </div>
      </div>
      {game.picked !== null && (
        <div className={`feedback ${game.picked === answer ? 'good' : 'bad'}`} role="status">
          <p>
            {game.picked === answer
              ? 'Spot on!'
              : `${game.picked === TIMED_OUT ? "Time's up: it" : 'It'} was option ${String.fromCharCode(65 + answer)}.`}
          </p>
          <GameButton onClick={game.next} grabFocus={game.picked === TIMED_OUT ? 'in-game' : 'always'}>
            {game.round + 1 < ROUNDS_PER_GAME ? 'Next round' : 'See results'}
          </GameButton>
        </div>
      )}
    </>
  )
}
