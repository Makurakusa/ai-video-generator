import { KLING_45_PREVIEW } from './kling45Preview';
import type { ModelSpec } from './types';

export type { ImageSpec, ModelSpec, ResolutionSpec } from './types';

/** 選択できるモデル。先頭が初期選択になる */
export const MODEL_SPECS: ModelSpec[] = [KLING_45_PREVIEW];
