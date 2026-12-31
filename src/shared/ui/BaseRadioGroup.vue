<template>
  <div class="field">
    <span :id="id" class="label">{{ label }}</span>
    <RadioGroupRoot v-model="model" class="group" :aria-labelledby="id">
      <!-- ラベルで包み、余白を押しても選択できるようにする -->
      <Label
        v-for="option in options"
        :key="option.value"
        class="option"
        :class="{ 'is-popping': poppingValue === option.value }"
        :for="`${id}-${option.value}`"
        @pointerdown="poppingValue = option.value"
        @animationend="poppingValue = null"
      >
        <RadioGroupItem :id="`${id}-${option.value}`" class="radio" :value="option.value">
          <RadioGroupIndicator class="indicator" />
        </RadioGroupItem>
        {{ option.label }}
      </Label>
    </RadioGroupRoot>
  </div>
</template>

<script setup lang="ts">
import { Label, RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { ref, useId } from 'vue';
import type { ChoiceOption } from './types';

defineProps<{
  /** 選択肢全体の見出し */
  label: string;
  /** 選択肢 */
  options: ChoiceOption[];
}>();

/** 選択中の値 */
const model = defineModel<string>({ required: true });
const id = useId();
// :active だと短いクリックで拡大が途切れるため、押した選択肢を覚えて最後まで再生する
const poppingValue = ref<string | null>(null);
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

.group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  /* 選択肢の余白分を戻して、他の欄と左端と間隔をそろえる */
  margin: calc(-1 * var(--space-sm)) 0 calc(-1 * var(--space-sm)) calc(-1 * var(--space-sm));
}

.option {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  min-height: var(--button-min-height);
  padding: 0 var(--space-md) 0 var(--space-sm);
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: background-color var(--transition-feedback);
}

.option:hover {
  background: var(--control-halo-hover);
}

.option:active {
  background: var(--control-halo-pressed);
}

.radio {
  display: grid;
  place-items: center;
  width: var(--control-size);
  height: var(--control-size);
  padding: 0;
  background: var(--control-background);
  border: var(--input-border-width) solid var(--control-border-color);
  border-radius: var(--radius-pill);
  cursor: pointer;
}

.is-popping .radio {
  animation: pop var(--transition-shape);
}

@keyframes pop {
  50% {
    scale: var(--control-scale-pop);
  }
}

.radio[data-state='checked'] {
  border-color: var(--control-accent);
}

.radio:focus-visible {
  outline: var(--focus-ring);
}

.indicator {
  width: var(--space-sm);
  height: var(--space-sm);
  background: var(--control-accent);
  border-radius: var(--radius-pill);
}
</style>
