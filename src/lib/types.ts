/** One spending row after parsing. `date` is an ISO day (YYYY-MM-DD). */
export interface Expense {
  date: string
  category: string
  amount: number
}

export type Grouping = 'day' | 'week' | 'month'

/** All spending in one period: one face is drawn per bucket. */
export interface Bucket {
  key: string
  label: string
  totals: Record<string, number>
  total: number
}

export const FEATURE_IDS = [
  'faceHeight',
  'smile',
  'eyeSize',
  'browTilt',
  'mouthWidth',
  'noseLength',
  'hair',
  'pupilSize',
  'blush',
] as const

export type FeatureId = (typeof FEATURE_IDS)[number]

/** Every feature value is normalised to 0..1; 0.5 is neutral. */
export type FaceParams = Record<FeatureId, number>

/** Which spending category drives each facial feature (unmapped = neutral). */
export type Mapping = Partial<Record<FeatureId, string>>
