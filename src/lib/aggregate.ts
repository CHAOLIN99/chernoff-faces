import { FEATURE_IDS, type Bucket, type Expense, type FaceParams, type FeatureId, type Grouping, type Mapping } from './types'
import { NEUTRAL_FACE } from './features'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const dayLabel = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[(m ?? 1) - 1]} ${d}, ${y}`
}

/** Monday of the ISO day's week, as an ISO day. */
function weekStart(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
  return date.toISOString().slice(0, 10)
}

function bucketOf(iso: string, grouping: Grouping): { key: string; label: string } {
  if (grouping === 'day') return { key: iso, label: dayLabel(iso) }
  if (grouping === 'week') {
    const start = weekStart(iso)
    return { key: start, label: `Week of ${dayLabel(start)}` }
  }
  const [y, m] = iso.split('-')
  return { key: `${y}-${m}`, label: `${MONTHS[Number(m) - 1]} ${y}` }
}

export function groupExpenses(rows: Expense[], grouping: Grouping): Bucket[] {
  const buckets = new Map<string, Bucket>()
  for (const { date, category, amount } of rows) {
    const { key, label } = bucketOf(date, grouping)
    const bucket = buckets.get(key) ?? { key, label, totals: {}, total: 0 }
    bucket.totals[category] = (bucket.totals[category] ?? 0) + amount
    bucket.total += amount
    buckets.set(key, bucket)
  }
  return [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key))
}

/** Categories ordered by overall spend, biggest first. */
export function rankCategories(rows: Expense[]): string[] {
  const totals = new Map<string, number>()
  for (const { category, amount } of rows) totals.set(category, (totals.get(category) ?? 0) + amount)
  return [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([category]) => category)
}

/** Largest per-bucket amount of each category: the scale a face feature is measured against. */
export function categoryMax(buckets: Bucket[]): Record<string, number> {
  const max: Record<string, number> = {}
  for (const bucket of buckets) {
    for (const [category, value] of Object.entries(bucket.totals)) {
      max[category] = Math.max(max[category] ?? 0, value)
    }
  }
  return max
}

/** Gives the biggest categories the most expressive features first. */
export function defaultMapping(categories: string[]): Mapping {
  const mapping: Mapping = {}
  FEATURE_IDS.forEach((feature, i) => {
    const category = categories[i]
    if (category) mapping[feature] = category
  })
  return mapping
}

export function shuffleMapping(categories: string[], random = Math.random): Mapping {
  const pool = [...categories]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j] as string, pool[i] as string]
  }
  const features = [...FEATURE_IDS]
  for (let i = features.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[features[i], features[j]] = [features[j] as FeatureId, features[i] as FeatureId]
  }
  const mapping: Mapping = {}
  features.forEach((feature, i) => {
    if (pool[i]) mapping[feature] = pool[i]
  })
  return mapping
}

export function faceParams(bucket: Bucket, mapping: Mapping, max: Record<string, number>): FaceParams {
  const params = { ...NEUTRAL_FACE }
  for (const feature of FEATURE_IDS) {
    const category = mapping[feature]
    if (!category) continue
    const scale = max[category] ?? 0
    params[feature] = scale > 0 ? (bucket.totals[category] ?? 0) / scale : 0
  }
  return params
}
