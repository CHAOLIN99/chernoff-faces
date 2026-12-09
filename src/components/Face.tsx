import { memo, useRef } from 'react'
import type { FaceParams, FeatureId } from '../lib/types'
import { useLookAt } from './useLookAt'

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))

interface FaceProps {
  params: FaceParams
  /** Accessible description; omit when the face is decorative or labelled by its parent. */
  title?: string
  className?: string
}

const part = (feature: FeatureId) => `part part-${feature}`

/** A cartoon Chernoff face: every shape is a pure function of `params` (0..1 each). */
export const Face = memo(function Face({ params: p, title, className }: FaceProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref)

  const cx = 100
  const cy = 122
  const ry = lerp(54, 80, p.faceHeight)
  const rx = 64
  const eyeY = cy - ry * 0.22
  const eyeRx = lerp(7, 15, p.eyeSize)
  const eyeRy = lerp(5, 12, p.eyeSize)
  const pupil = Math.min(lerp(2.2, 6.5, p.pupilSize), eyeRy - 1)
  const lookRange = Math.max(0, Math.min(eyeRx, eyeRy) - pupil - 0.5)
  const browY = eyeY - eyeRy - 8
  const tilt = lerp(-6, 6, p.browTilt)
  const noseTop = eyeY + 6
  const noseLen = lerp(8, 26, p.noseLength)
  const mouthY = cy + ry * 0.5
  const mouthHalf = lerp(12, 30, p.mouthWidth)
  const curve = lerp(-16, 18, p.smile)
  const hairR = lerp(9, 22, p.hair)
  const tufts = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1]

  return (
    <svg
      ref={ref}
      className={`face ${className ?? ''}`}
      viewBox="0 0 200 220"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ '--look-r': lookRange } as React.CSSProperties}
    >
      <g className={part('hair')}>
        {tufts.map((t) => {
          const angle = Math.PI * (1.5 + t * 0.38)
          return (
            <circle
              key={t}
              className="face-hair"
              cx={cx + Math.cos(angle) * rx * 0.92}
              cy={cy + Math.sin(angle) * ry * 0.92}
              r={hairR}
            />
          )
        })}
      </g>
      <ellipse className={`face-skin ${part('faceHeight')}`} cx={cx} cy={cy} rx={rx} ry={ry} />
      <g className={part('blush')} opacity={lerp(0, 0.75, p.blush)}>
        <ellipse className="face-blush" cx={cx - 38} cy={mouthY - 12} rx={11} ry={6} />
        <ellipse className="face-blush" cx={cx + 38} cy={mouthY - 12} rx={11} ry={6} />
      </g>
      <g className={part('browTilt')}>
        <path className="face-line" d={`M${cx - 36} ${browY - tilt} L${cx - 12} ${browY + tilt}`} />
        <path className="face-line" d={`M${cx + 12} ${browY + tilt} L${cx + 36} ${browY - tilt}`} />
      </g>
      {[-1, 1].map((side) => (
        <g key={side}>
          <ellipse className={`face-eye ${part('eyeSize')}`} cx={cx + side * 24} cy={eyeY} rx={eyeRx} ry={eyeRy} />
          <circle className={`face-pupil ${part('pupilSize')}`} cx={cx + side * 24} cy={eyeY} r={pupil} />
        </g>
      ))}
      <path
        className={`face-line ${part('noseLength')}`}
        d={`M${cx} ${noseTop} Q${cx + 9} ${noseTop + noseLen} ${cx - 3} ${noseTop + noseLen}`}
      />
      <path
        className={`face-line face-mouth ${part('smile')} ${part('mouthWidth')}`}
        d={`M${cx - mouthHalf} ${mouthY} Q${cx} ${mouthY + curve} ${cx + mouthHalf} ${mouthY}`}
      />
    </svg>
  )
})
