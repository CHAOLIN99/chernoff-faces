import { describe, expect, it } from 'vitest'
import { FEATURE_IDS, type FeatureId } from './types'
import { featureDelta, oddGame, oddRound, readRound, recordSpot, seeded } from './game'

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

describe('oddGame', () => {
  it('asks about every feature before repeating one, never twice in a row', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const features = oddGame(seeded(seed)).map((r) => r.feature)
      expect(features).toHaveLength(10)
      expect(new Set(features.slice(0, 9)).size).toBe(9)
      expect(features[9]).not.toBe(features[8])
    }
  })

  it('keeps the odd face far outside the noise between the other faces', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const { faces, answer, feature } of oddGame(seeded(seed))) {
        const gaps = faces.filter((_, i) => i !== answer).map((f) => Math.abs(f[feature] - faces[answer]![feature]))
        expect(Math.min(...gaps)).toBeGreaterThan(0.25)
      }
    }
  })
})

describe('readRound', () => {
  it('returns four distinct options with a valid answer', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { options, answer } = readRound(seed % 10, seeded(seed))
      expect(options).toHaveLength(4)
      expect(new Set(options.map(String)).size).toBe(4)
      expect(options[answer]).toBeDefined()
      for (const a of options) {
        for (const b of options.filter((o) => o !== a)) {
          expect(Math.max(...a.map((v, i) => Math.abs(v - b[i]!)))).toBeGreaterThan(0.25)
        }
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
