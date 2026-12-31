import type { ModelSpec } from './types';

/** 値の出典は docs/api-specs.md */
export const KLING_45_PREVIEW: ModelSpec = {
  id: 'kling-4.5-preview',
  label: 'Kling 4.5 Preview',
  resolutions: [
    { value: '480p', label: '480p（ドラフト）', unitsPerSecond: 0.42 },
    { value: '1080p', label: '1080p', unitsPerSecond: 1.57 },
  ],
  defaultResolution: '480p',
  // API の既定値は 30 秒。意図しない課金を避けるため短くする
  duration: { min: 3, max: 45, default: 5 },
  aspectRatios: ['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16'],
  fallbackAspectRatio: '16:9',
  prompt: { maxEnglish: 52_000, maxOther: 22_000 },
  image: {
    formatLabel: 'jpg / png',
    extensions: ['.jpg', '.jpeg', '.png'],
    mimeTypes: ['image/jpeg', 'image/png'],
    maxBytes: 30 * 1024 * 1024,
    maxReferences: 9,
  },
  rules: { framesWithReferences: false, aspectRatioWithFrames: false },
  draft: { finalResolution: '1080p' },
};
