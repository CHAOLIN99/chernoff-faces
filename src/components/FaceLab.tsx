import { useState } from 'react'
import { FEATURES, NEUTRAL_FACE } from '../lib/features'
import { FEATURE_IDS, type FeatureId } from '../lib/types'
import { Face } from './Face'

export function FaceLab() {
  const [params, setParams] = useState(NEUTRAL_FACE)
  const [focus, setFocus] = useState<FeatureId | null>(null)
  const set = (feature: FeatureId, value: number) => setParams((p) => ({ ...p, [feature]: value }))

  return (
    <section id="lab" className="section" aria-labelledby="lab-title">
      <div className="section-head">
        <p className="eyebrow">Face lab</p>
        <h2 id="lab-title">Nine numbers, one face</h2>
        <p className="lede">
          Each slider is one dimension of a data point. Drag them and watch which changes jump out at you and which
          you barely notice.
        </p>
      </div>
      <div className="card lab">
        <div className="lab-face" data-focus={focus ?? undefined}>
          <Face params={params} title="Face built from the sliders" />
        </div>
        <div className="lab-sliders">
          {FEATURE_IDS.map((feature) => (
            <label
              key={feature}
              className="slider"
              onPointerEnter={() => setFocus(feature)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(feature)}
              onBlur={() => setFocus(null)}
            >
              <span className="slider-label">{FEATURES[feature].label}</span>
              <span className="slider-ends">
                <span>{FEATURES[feature].low}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={params[feature]}
                  onChange={(e) => set(feature, Number(e.target.value))}
                />
                <span>{FEATURES[feature].high}</span>
              </span>
            </label>
          ))}
          <div className="lab-actions">
            <button
              className="btn"
              onClick={() =>
                setParams(Object.fromEntries(FEATURE_IDS.map((f) => [f, Math.random()])) as typeof params)
              }
            >
              <span aria-hidden>🎲</span> Random face
            </button>
            <button className="btn btn-ghost" onClick={() => setParams(NEUTRAL_FACE)}>
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
