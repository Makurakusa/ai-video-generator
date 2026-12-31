<template>
  <div class="field">
    <label class="label" :for="id">{{ label }}</label>
    <div class="row">
      <SliderRoot v-model="sliderValue" class="slider" :min="min" :max="max" :step="1">
        <SliderTrack class="track">
          <SliderRange class="range" />
        </SliderTrack>
        <SliderThumb class="thumb" :aria-label="label" />
      </SliderRoot>
      <NumberFieldRoot
        :id="id"
        :model-value="model"
        :min="min"
        :max="max"
        :step="1"
        @update:model-value="updateFromNumberField"
      >
        <NumberFieldInput class="number" />
      </NumberFieldRoot>
      <span>{{ unit }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  NumberFieldInput,
  NumberFieldRoot,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from 'reka-ui';
import { computed, useId } from 'vue';

defineProps<{
  /** 入力欄の見出し */
  label: string;
  /** 最小値 */
  min: number;
  /** 最大値 */
  max: number;
  /** 数値の後ろに表示する単位 */
  unit: string;
}>();

/** 選択中の整数値 */
const model = defineModel<number>({ required: true });
const id = useId();

// Reka UI のスライダーは値を配列で扱う
const sliderValue = computed({
  get: () => [model.value],
  set: ([value]) => (model.value = value ?? model.value),
});

function updateFromNumberField(value: number | undefined) {
  // 入力欄が空の間は、直前の値を保つ
  if (value !== undefined && Number.isFinite(value)) model.value = value;
}
</script>

<style scoped>
.field {
  display: grid;
  gap: var(--field-gap);
}

.label {
  color: var(--field-label-text);
  font: var(--field-label-font);
}

.row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.slider {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  height: var(--input-min-height);
  touch-action: none;
  user-select: none;
  cursor: pointer;
}

.track {
  position: relative;
  flex: 1;
  height: var(--slider-track-size);
  background: var(--slider-track-background);
  border-radius: var(--radius-pill);
}

.range {
  position: absolute;
  height: 100%;
  background: var(--control-accent);
  border-radius: var(--radius-pill);
}

.thumb {
  display: block;
  width: var(--control-size);
  height: var(--control-size);
  border-radius: var(--radius-pill);
  cursor: pointer;
}

/* Reka UI は丸の表示サイズからドラッグ位置を計算するため、本体ではなく描画だけを拡大する */
.thumb::before {
  position: absolute;
  inset: 0;
  background: var(--control-background);
  border: var(--space-xxs) solid var(--control-accent);
  border-radius: var(--radius-pill);
  content: '';
  transition:
    scale var(--transition-shape),
    box-shadow var(--transition-feedback);
}

.thumb:hover::before {
  box-shadow: 0 0 0 var(--control-halo-size) var(--control-halo-hover);
}

/* トラックを押した場合も含め、ドラッグ中は影を消して丸だけを拡大する */
.slider:active .thumb::before {
  box-shadow: none;
  scale: var(--control-scale-dragged);
}

.thumb:focus-visible {
  outline: var(--focus-ring);
}

.number {
  width: var(--space-huge);
  min-height: var(--input-min-height);
  padding: var(--input-padding);
  background: var(--input-background);
  color: var(--input-text);
  font: var(--input-font);
  text-align: right;
  border: var(--input-border-width) solid var(--input-border-color);
  border-radius: var(--input-radius);
  transition: border-color var(--transition-feedback);
}

.number:hover {
  border-color: var(--input-border-color-hover);
}

.number:focus {
  border-color: var(--input-border-color-focus);
}
</style>
