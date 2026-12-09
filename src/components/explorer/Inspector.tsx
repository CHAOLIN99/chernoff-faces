import { faceParams } from '../../lib/aggregate'
import { FEATURES } from '../../lib/features'
import { formatMoney } from '../../lib/format'
import { FEATURE_IDS, type Bucket, type Mapping } from '../../lib/types'
import { Face } from '../Face'

interface Props {
  bucket: Bucket
  mapping: Mapping
  max: Record<string, number>
  categories: string[]
}

export function Inspector({ bucket, mapping, max, categories }: Props) {
  const featureOf = (category: string) => FEATURE_IDS.find((f) => mapping[f] === category)
  return (
    <aside className="card inspector" aria-label="Selected period">
      <Face params={faceParams(bucket, mapping, max)} title={`Face for ${bucket.label}`} />
      <h3>{bucket.label}</h3>
      <p className="inspector-total">{formatMoney(bucket.total)}</p>
      <ul className="bars">
        {categories.map((category) => {
          const value = bucket.totals[category] ?? 0
          const feature = featureOf(category)
          return (
            <li key={category}>
              <span>
                {category}
                <small>{feature ? FEATURES[feature].label.toLowerCase() : 'not shown'}</small>
              </span>
              <span className="bar" style={{ '--v': value / (max[category] || 1) } as React.CSSProperties} />
              <span className="num">{formatMoney(value)}</span>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
