import { ROUNDS_PER_GAME, SECONDS_PER_ROUND } from '../../lib/game'
import { GameButton } from './GameButton'

/** The clock must not run before the player is looking, so every mode waits here first. */
export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="results">
      <h3>Ready?</h3>
      <p className="muted">
        {ROUNDS_PER_GAME} rounds, {SECONDS_PER_ROUND} seconds each. If time runs out, the round counts as a miss.
      </p>
      <GameButton onClick={onStart}>
        Start game
      </GameButton>
    </div>
  )
}
