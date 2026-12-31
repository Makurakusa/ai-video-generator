<template>
  <div class="field">
    <div class="label-row">
      <Label class="label" :for="id">{{ label }}</Label>
      <!-- 見出しの横に補助の操作を置く -->
      <slot name="label-extra" />
    </div>
    <SelectRoot v-model="model" :disabled="disabled">
      <SelectTrigger :id="id" class="trigger">
        <SelectValue />
        <span aria-hidden="true">▾</span>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent class="base-select-content" position="popper">
          <SelectViewport>
            <SelectItem
              v-for="option in options"
              :key="option.value"
              class="base-select-item"
              :value="option.value"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </div>
</template>

<script setup lang="ts">
import {
  Label,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui';
import { useId } from 'vue';
import type { ChoiceOption } from './types';

withDefaults(
  defineProps<{
    /** 入力欄の見出し */
    label: string;
    /** 選択肢 */
    options: ChoiceOption[];
    /** 選べない状態にする */
    disabled?: boolean;
  }>(),
  { disabled: false },
);

/** 選択中の値 */
const model = defineModel<string>({ required: true });
const id = useId();
</script>

<style scoped>
.field {
  display: grid;
  gap: var(--field-gap);
}

.label-row {
  display: flex;
  align-items: center;
}

.label {
  color: var(--field-label-text);
  font: var(--field-label-font);
}

.trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: var(--input-min-height);
  padding: var(--input-padding);
  background: var(--input-background);
  color: var(--input-text);
  font: var(--input-font);
  border: var(--input-border-width) solid var(--input-border-color);
  border-radius: var(--input-radius);
  cursor: pointer;
  transition:
    background-color var(--transition-feedback),
    border-color var(--transition-feedback);
}

.trigger:hover:not(:disabled) {
  background: var(--input-background-hover);
  border-color: var(--input-border-color-hover);
}

.trigger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.trigger:focus-visible {
  outline: var(--focus-ring);
}
</style>

<!-- メニューはコンポーネントの外に描画されるため、scoped にしない -->
<style>
.base-select-content {
  width: var(--reka-select-trigger-width);
  padding: var(--space-xs);
  background: var(--menu-background);
  border: var(--input-border-width) solid var(--menu-border-color);
  border-radius: var(--menu-radius);
  box-shadow: var(--menu-shadow);
}

.base-select-item {
  /* メニューの余白分を引いて、文字の左端を入力欄にそろえる */
  padding: var(--space-sm) calc(var(--space-md) - var(--space-xs));
  border-radius: var(--input-radius);
  cursor: pointer;
}

.base-select-item[data-highlighted] {
  background: var(--menu-item-background-highlighted);
  outline: none;
}
</style>
