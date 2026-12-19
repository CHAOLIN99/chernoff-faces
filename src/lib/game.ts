import { FEATURE_IDS, type FaceParams, type FeatureId } from './types'
import { NEUTRAL_FACE } from './features'

export type Random = () => number

/** Small seeded PRNG (mulberry32) so rounds are reproducible in tests. */
export function seeded(seed: number): Random {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)] as T

function randomFace(random: Random, spread = 0.5): FaceParams {
  const face = {} as FaceParams
  for (const f of FEATURE_IDS) face[f] = 0.5 + (random() - 0.5) * spread
  return face
}

function jitter(face: FaceParams, random: Random, amount: number): FaceParams {
  const out = { ...face }
  for (const f of FEATURE_IDS) out[f] = clamp(out[f] + (random() - 0.5) * amount)
  return out
}

export const ROUNDS_PER_GAME = 10
export const SECONDS_PER_ROUND = 10

/** The change shrinks every round, so the game gets harder as you go. */
export const oddDelta = (round: number) => Math.max(0.2, 0.5 - round * 0.04)

/**
 * The smaller a feature's drawn range, the bigger its step, so the last rounds stay
 * visible on screen: without this, all nine faces look identical.
 */
const GAIN: Record<FeatureId, number> = {
  faceHeight: 1.5,
  smile: 1.5,
  eyeSize: 2.5,
  browTilt: 1.7,
  mouthWidth: 2.5,
  noseLength: 2,
  hair: 1.5,
  pupilSize: 2.5,
  blush: 2.2,
}
export const featureDelta = (feature: FeatureId, round: number) => Math.min(0.5, oddDelta(round) * GAIN[feature])

export interface OddRound {
  faces: FaceParams[]
  answer: number
  feature: FeatureId
}

/**
 * "Spot the odd face": every face shows nearly the same data point, except one whose
 * single feature differs.
 */
export function oddRound(round: number, random: Random, feature: FeatureId = pick(FEATURE_IDS, random)): OddRound {
  const count = round < 4 ? 6 : 9
  const base = randomFace(random)
  const delta = featureDelta(feature, round)
  const direction = base[feature] > 0.5 ? -1 : 1
  const faces = Array.from({ length: count }, () => jitter(base, random, 0.03))
  const answer = Math.floor(random() * count)
  const odd = faces[answer] as FaceParams
  odd[feature] = clamp(base[feature] + direction * delta)
  return { faces, answer, feature }
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j] as T, out[i] as T]
  }
  return out
}

/**
 * A whole game, with features dealt from a shuffled deck: every feature comes up before
 * any repeats, so questions don't look alike and the results cover all features.
 */
export function oddGame(random: Random): OddRound[] {
  const deck = shuffle(FEATURE_IDS, random)
  return Array.from({ length: ROUNDS_PER_GAME }, (_, round) => oddRound(round, random, deck[round % deck.length]))
}

/** Features used in "read the face", one per category. */
export const READ_FEATURES = ['smile', 'eyeSize', 'faceHeight', 'browTilt'] as const satisfies readonly FeatureId[]
export const READ_CATEGORIES = ['Coffee', 'Groceries', 'Rent', 'Fun'] as const

export interface ReadRound {
  /** Candidate data rows, each value 0..1 in READ_CATEGORIES order. */
  options: number[][]
  answer: number
}

const rowDistance = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - (b[i] ?? 0))))

/** "Read the face": show one face, pick which spending bars it encodes. */
export function readRound(round: number, random: Random): ReadRound {
  const spread = Math.max(0.35, 1 - round * 0.07)
  const target = READ_CATEGORIES.map(() => random())
  const rows = [target]
  while (rows.length < 4) {
    const candidate = target.map((v) => clamp(v + (random() - 0.5) * 2 * spread))
    // Compare with every row, not just the target, so no two options look the same.
    if (rows.every((row) => rowDistance(row, candidate) > 0.25)) rows.push(candidate)
  }
  const options = shuffle(rows, random)
  return { options, answer: options.indexOf(target) }
}

export const readGame = (random: Random): ReadRound[] =>
  Array.from({ length: ROUNDS_PER_GAME }, (_, round) => readRound(round, random))

export function readFace(values: number[]): FaceParams {
  const face: FaceParams = { ...NEUTRAL_FACE }
  READ_FEATURES.forEach((feature, i) => {
    face[feature] = values[i] ?? 0.5
  })
  return face
}

export type FeatureStats = Partial<Record<FeatureId, { seen: number; found: number }>>

export function recordSpot(stats: FeatureStats, feature: FeatureId, found: boolean): FeatureStats {
  const prev = stats[feature] ?? { seen: 0, found: 0 }
  return { ...stats, [feature]: { seen: prev.seen + 1, found: prev.found + (found ? 1 : 0) } }
}
