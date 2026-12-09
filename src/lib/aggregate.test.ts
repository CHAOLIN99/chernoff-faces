import { describe, expect, it } from 'vitest'
import { categoryMax, defaultMapping, faceParams, groupExpenses, rankCategories, shuffleMapping } from './aggregate'
import { seeded } from './game'
import type { Expense } from './types'

const rows: Expense[] = [
  { date: '2025-03-03', category: 'Coffee', amount: 4 },
  { date: '2025-03-03', category: 'Rent', amount: 100 },
  { date: '2025-03-04', category: 'Coffee', amount: 8 },
  { date: '2025-04-01', category: 'Coffee', amount: 2 },
]

describe('groupExpenses', () => {
  it('groups by day, week (Monday start) and month in order', () => {
    expect(groupExpenses(rows, 'day').map((b) => b.key)).toEqual(['2025-03-03', '2025-03-04', '2025-04-01'])
    expect(groupExpenses(rows, 'week').map((b) => b.key)).toEqual(['2025-03-03', '2025-03-31'])
    const months = groupExpenses(rows, 'month')
    expect(months.map((b) => [b.label, b.total])).toEqual([['Mar 2025', 112], ['Apr 2025', 2]])
  })
})

describe('mapping and params', () => {
  it('ranks categories by spend and maps the biggest first', () => {
    expect(rankCategories(rows)).toEqual(['Rent', 'Coffee'])
    expect(defaultMapping(['Rent', 'Coffee'])).toEqual({ faceHeight: 'Rent', smile: 'Coffee' })
  })

  it('scales each feature against the category max; unmapped stays neutral', () => {
    const buckets = groupExpenses(rows, 'day')
    const params = faceParams(buckets[0]!, { smile: 'Coffee', faceHeight: 'Rent' }, categoryMax(buckets))
    expect(params.smile).toBe(0.5)
    expect(params.faceHeight).toBe(1)
    expect(params.hair).toBe(0.5)
  })

  it('shuffles every category onto a distinct feature', () => {
    const mapping = shuffleMapping(['A', 'B', 'C'], seeded(7))
    expect(Object.values(mapping).sort()).toEqual(['A', 'B', 'C'])
  })
})
