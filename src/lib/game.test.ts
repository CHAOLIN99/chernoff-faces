import { describe, expect, it } from 'vitest'
import { FEATURE_IDS, type FeatureId } from './types'
import { featureDelta, oddRound, readRound, recordSpot, seeded } from './game'

describe('oddRound', () => {
  it('changes exactly the chosen feature by the round delta on the odd face', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const round = seed % 10
      const { faces, answer, feature } = oddRound(round, seeded(seed))
      const odd = faces[answer]!
      const others = faces.filter((_, i) => i !== answer)
      const mean = (f: FeatureId) => others.reduce((s, face) => s + face[f], 0) / others.length
      expect(Math.abs(odd[feature] - mean(feature))).toBeGreaterThan(featureDelta(feature, round) - 0.05)
      for (const f of FEATURE_IDS) {
        if (f !== feature) expect(Math.abs(odd[f] - mean(f))).toBeLessThan(0.05)
      }
    }
  })

  it('uses more faces later in the game', () => {
    expect(oddRound(0, seeded(1)).faces).toHaveLength(6)
    expect(oddRound(9, seeded(1)).faces).toHaveLength(9)
  })
})

describe('readRound', () => {
  it('returns four distinct options with a valid answer', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { options, answer } = readRound(seed % 10, seeded(seed))
      expect(options).toHaveLength(4)
      expect(new Set(options.map(String)).size).toBe(4)
      const target = options[answer]!
      for (const option of options.filter((o) => o !== target)) {
        expect(Math.max(...option.map((v, i) => Math.abs(v - target[i]!)))).toBeGreaterThan(0.25)
      }
    }
  })
})

describe('recordSpot', () => {
  it('counts per feature without mutating', () => {
    const before = {}
    const after = recordSpot(recordSpot(before, 'smile', true), 'smile', false)
    expect(after.smile).toEqual({ seen: 2, found: 1 })
    expect(before).toEqual({})
  })
})
