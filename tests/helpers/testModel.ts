import { KLING_45_PREVIEW } from '@/features/video-generation/models/kling45Preview';
import type { ModelSpec } from '@/features/video-generation/models';

/** 4.5 Preview と値もルールも違う、切り替えの確認用の架空モデル */
export const TEST_MODEL: ModelSpec = {
  id: 'test-model',
  label: 'テスト用モデル',
  resolutions: [
    { value: '720p', label: '720p', unitsPerSecond: 1 },
    { value: '1080p', label: '1080p', unitsPerSecond: 2 },
  ],
  defaultResolution: '720p',
  duration: { min: 3, max: 30, default: 10 },
  aspectRatios: ['adaptive', '16:9'],
  fallbackAspectRatio: '16:9',
  prompt: { maxEnglish: 100, maxOther: 40 },
  image: { ...KLING_45_PREVIEW.image, maxReferences: 2 },
  rules: { framesWithReferences: true, aspectRatioWithFrames: true },
  draft: null,
};
