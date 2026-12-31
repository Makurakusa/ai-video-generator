<template>
  <TabsRoot v-model="model">
    <TabsList class="list" :aria-label="label">
      <TabsTrigger v-for="tab in tabs" :key="tab.value" class="trigger" :value="tab.value">
        {{ tab.label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent v-for="tab in tabs" :key="tab.value" class="content" :value="tab.value">
      <slot :name="tab.value" />
    </TabsContent>
  </TabsRoot>
</template>

<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import type { ChoiceOption } from './types';

defineProps<{
  /** 読み上げ用の名前 */
  label: string;
  /** タブ。各タブの中身は value と同じ名前のスロットに入れる */
  tabs: ChoiceOption[];
}>();

/** 選択中のタブの value */
const model = defineModel<string>({ required: true });
</script>

<style scoped>
.list {
  display: flex;
  border-bottom: var(--input-border-width) solid var(--tabs-border-color);
}

.trigger {
  min-height: var(--button-min-height);
  padding: var(--button-padding);
  background: none;
  color: var(--tabs-text);
  font: var(--field-label-font);
  border: 0;
  border-bottom: var(--space-xxs) solid transparent;
  border-radius: var(--radius-xs) var(--radius-xs) 0 0;
  cursor: pointer;
  transition: background-color var(--transition-feedback);
}

.trigger:hover {
  background: var(--quiet-background-hover);
}

.trigger:active {
  background: var(--quiet-background-pressed);
}

.trigger[data-state='active'] {
  color: var(--tabs-text-active);
  border-bottom-color: var(--tabs-indicator-color);
}

.trigger:focus-visible {
  outline: var(--focus-ring);
}

.content {
  padding-top: var(--space-md);
}
</style>
