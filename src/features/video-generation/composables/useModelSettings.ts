import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { AUTO_ASPECT_RATIO } from '../aspectRatio';
import type { ModelSpec } from '../models';

/**
 * 選択中のモデルと、モデルによって範囲が変わる設定値を管理する。
 *
 * @param models 選択できるモデル。1件以上で、先頭が初期選択になる
 * @returns 選択中のモデルの定義と、設定値
 */
export function useModelSettings(models: MaybeRefOrGetter<ModelSpec[]>) {
  const selectedModelId = ref(toValue(models)[0].id);
  const spec = computed(
    () => toValue(models).find(({ id }) => id === selectedModelId.value) ?? toValue(models)[0],
  );
  const resolution = ref(spec.value.defaultResolution);
  const durationSeconds = ref(spec.value.duration.default);
  const aspectRatio = ref(AUTO_ASPECT_RATIO);

  // 新しいモデルで指定できない値だけを初期値に戻す
  watch(
    spec,
    ({ resolutions, defaultResolution, duration, aspectRatios }) => {
      if (!resolutions.some(({ value }) => value === resolution.value)) {
        resolution.value = defaultResolution;
      }
      if (durationSeconds.value < duration.min || durationSeconds.value > duration.max) {
        durationSeconds.value = duration.default;
      }
      if (!aspectRatios.includes(aspectRatio.value)) aspectRatio.value = AUTO_ASPECT_RATIO;
    },
    { flush: 'sync' },
  );

  return { selectedModelId, spec, resolution, durationSeconds, aspectRatio };
}
