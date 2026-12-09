import { useMemo } from 'react'
import { faceParams } from '../../lib/aggregate'
import { formatMoney } from '../../lib/format'
import type { Bucket, FeatureId, Mapping } from '../../lib/types'
import { Face } from '../Face'

export type SortOrder = 'time' | 'most' | 'least'

interface Props {
  buckets: Bucket[]
  mapping: Mapping
  max: Record<string, number>
  sort: SortOrder
  focus: FeatureId | null
  activeKey?: string
  onActivate: (key: string) => void
}

export function Gallery({ buckets, mapping, max, sort, focus, activeKey, onActivate }: Props) {
  const sorted = useMemo(() => {
    if (sort === 'time') return buckets
    const dir = sort === 'most' ? -1 : 1
    return [...buckets].sort((a, b) => dir * (a.total - b.total))
  }, [buckets, sort])
  // Memoised params keep every Face (memo) from re-rendering when only the hovered face changes.
  const params = useMemo(() => new Map(buckets.map((b) => [b.key, faceParams(b, mapping, max)])), [buckets, mapping, max])
  const multiYear = new Set(buckets.map((b) => b.key.slice(0, 4))).size > 1

  return (
    <div className="gallery" data-focus={focus ?? undefined}>
      {sorted.map((bucket) => (
        <button
          key={bucket.key}
          className={`gallery-face ${bucket.key === activeKey ? 'active' : ''}`}
          aria-label={`${bucket.label}: ${formatMoney(bucket.total)}`}
          onPointerEnter={() => onActivate(bucket.key)}
          onFocus={() => onActivate(bucket.key)}
          onClick={() => onActivate(bucket.key)}
        >
          <Face params={params.get(bucket.key) ?? faceParams(bucket, mapping, max)} />
          <span className="gallery-label">{multiYear ? bucket.label : bucket.label.replace(/, \d{4}$/, '')}</span>
        </button>
      ))}
    </div>
  )
}
