import { shuffleMapping } from '../../lib/aggregate'
import { FEATURES } from '../../lib/features'
import { FEATURE_IDS, type FeatureId, type Mapping } from '../../lib/types'

interface Props {
  categories: string[]
  mapping: Mapping
  onChange: (mapping: Mapping) => void
  onFocus: (feature: FeatureId | null) => void
}

export function MappingEditor({ categories, mapping, onChange, onFocus }: Props) {
  return (
    <fieldset className="mapping">
      <legend className="control-label">Which category drives which feature</legend>
      {FEATURE_IDS.map((feature) => (
        <label
          key={feature}
          className="mapping-row"
          onPointerEnter={() => onFocus(feature)}
          onPointerLeave={() => onFocus(null)}
          onFocus={() => onFocus(feature)}
          onBlur={() => onFocus(null)}
        >
          <span>{FEATURES[feature].label}</span>
          <select
            value={mapping[feature] ?? ''}
            onChange={(e) => onChange({ ...mapping, [feature]: e.target.value || undefined })}
          >
            <option value="">(nothing)</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button className="btn" type="button" onClick={() => onChange(shuffleMapping(categories))}>
        <span aria-hidden>🎲</span> Shuffle mapping
      </button>
    </fieldset>
  )
}
