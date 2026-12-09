import { useMemo, useState } from 'react'
import sampleCsv from '../../data/sample-expenses.csv?raw'
import { categoryMax, defaultMapping, groupExpenses, rankCategories } from '../../lib/aggregate'
import { parseExpenses } from '../../lib/parse'
import type { FeatureId, Grouping, Mapping } from '../../lib/types'
import { Dropzone, type Loaded } from './Dropzone'
import { Gallery, type SortOrder } from './Gallery'
import { Inspector } from './Inspector'
import { MappingEditor } from './MappingEditor'

const SAMPLE: Loaded = { name: 'Sample spending (synthetic)', ...parseExpenses(sampleCsv) }

const GROUPINGS: Grouping[] = ['day', 'week', 'month']
const SORTS: Record<SortOrder, string> = { time: 'Date', most: 'Most spent', least: 'Least spent' }

export function Explorer() {
  const [data, setData] = useState<Loaded>(SAMPLE)
  const [grouping, setGrouping] = useState<Grouping>('day')
  const [sort, setSort] = useState<SortOrder>('time')
  const categories = useMemo(() => rankCategories(data.rows), [data])
  const [mapping, setMapping] = useState<Mapping>(() => defaultMapping(categories))
  const [focus, setFocus] = useState<FeatureId | null>(null)
  const [activeKey, setActiveKey] = useState<string | null>(null)

  const buckets = useMemo(() => groupExpenses(data.rows, grouping), [data, grouping])
  const max = useMemo(() => categoryMax(buckets), [buckets])
  const active = buckets.find((b) => b.key === activeKey) ?? buckets[0]

  const load = (next: Loaded) => {
    setData(next)
    setMapping(defaultMapping(rankCategories(next.rows)))
    setActiveKey(null)
  }

  return (
    <section id="explore" className="section" aria-labelledby="explore-title">
      <div className="section-head">
        <p className="eyebrow">Your data</p>
        <h2 id="explore-title">A crowd of days</h2>
        <p className="lede">
          Every face is one period of spending. Hover a face to see its numbers; hover a feature on the left to light
          it up across the crowd.
        </p>
      </div>
      <Dropzone current={data} onLoad={load} onReset={() => load(SAMPLE)} isSample={data === SAMPLE} />
      <div className="explorer">
        <aside className="card controls">
          <div className="control">
            <span className="control-label" id="group-label">
              One face per
            </span>
            <div className="segmented small" role="group" aria-labelledby="group-label">
              {GROUPINGS.map((g) => (
                <button
                  key={g}
                  aria-pressed={grouping === g}
                  onClick={() => {
                    setGrouping(g)
                    setActiveKey(null)
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <label className="control">
            <span className="control-label">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortOrder)}>
              {(Object.keys(SORTS) as SortOrder[]).map((s) => (
                <option key={s} value={s}>
                  {SORTS[s]}
                </option>
              ))}
            </select>
          </label>
          <MappingEditor categories={categories} mapping={mapping} onChange={setMapping} onFocus={setFocus} />
        </aside>
        <Gallery
          buckets={buckets}
          mapping={mapping}
          max={max}
          sort={sort}
          focus={focus}
          activeKey={active?.key}
          onActivate={setActiveKey}
        />
        {active && <Inspector bucket={active} mapping={mapping} max={max} categories={categories} />}
      </div>
    </section>
  )
}
