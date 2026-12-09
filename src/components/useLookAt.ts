import { useEffect, type RefObject } from 'react'

/**
 * Makes the pupils follow the pointer. Writes --look-x/--look-y (-1..1) straight onto
 * the SVG so a gallery of faces never re-renders through React on pointer moves.
 */
export function useLookAt(ref: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    let frame = 0
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const el = ref.current
        if (!el) return
        const box = el.getBoundingClientRect()
        const dx = event.clientX - (box.left + box.width / 2)
        const dy = event.clientY - (box.top + box.height * 0.45)
        const dist = Math.hypot(dx, dy) || 1
        const pull = Math.min(1, dist / 300)
        el.style.setProperty('--look-x', ((dx / dist) * pull).toFixed(3))
        el.style.setProperty('--look-y', ((dy / dist) * pull).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [ref])
}
