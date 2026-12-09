import type { FaceParams, FeatureId } from './types'

interface FeatureInfo {
  label: string
  low: string
  high: string
}

export const FEATURES: Record<FeatureId, FeatureInfo> = {
  faceHeight: { label: 'Face length', low: 'round', high: 'long' },
  smile: { label: 'Smile', low: 'frown', high: 'grin' },
  eyeSize: { label: 'Eye size', low: 'squint', high: 'wide' },
  browTilt: { label: 'Eyebrows', low: 'worried', high: 'cross' },
  mouthWidth: { label: 'Mouth width', low: 'narrow', high: 'wide' },
  noseLength: { label: 'Nose', low: 'button', high: 'long' },
  hair: { label: 'Hair', low: 'tidy', high: 'wild' },
  pupilSize: { label: 'Pupils', low: 'pinpoint', high: 'huge' },
  blush: { label: 'Blush', low: 'none', high: 'rosy' },
}

export const NEUTRAL_FACE: FaceParams = {
  faceHeight: 0.5,
  smile: 0.5,
  eyeSize: 0.5,
  browTilt: 0.5,
  mouthWidth: 0.5,
  noseLength: 0.5,
  hair: 0.5,
  pupilSize: 0.5,
  blush: 0.5,
}
