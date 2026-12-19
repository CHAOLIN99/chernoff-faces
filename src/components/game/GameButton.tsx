import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  onClick: () => void
  children: ReactNode
  /** Take focus on mount: 'always', or 'in-game' to leave a player who moved elsewhere on the page alone. */
  grabFocus?: 'always' | 'in-game'
}

/** Moves the game on. The button then unmounts, so focus goes to the game card instead of being lost. */
export function GameButton({ onClick, children, grabFocus }: Props) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const button = ref.current
    if (grabFocus === 'always') button?.focus()
    if (grabFocus === 'in-game' && button?.closest('.game')?.contains(document.activeElement)) {
      button.focus({ preventScroll: true })
    }
  }, [grabFocus])

  return (
    <button
      ref={ref}
      className="btn btn-primary"
      onClick={(e) => {
        e.currentTarget.closest<HTMLElement>('.game')?.focus({ preventScroll: true })
        onClick()
      }}
    >
      {children}
    </button>
  )
}
