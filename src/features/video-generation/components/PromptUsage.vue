<template>
  <span>{{ length.total.toLocaleString('ja-JP') }}文字</span>
  <span class="percent" :class="`percent--${length.level}`">{{ length.percent.toFixed(1) }}%</span>
</template>

<script setup lang="ts">
import type { PromptLength } from '../prompt';

defineProps<{
  /** プロンプトの文字数と使用率 */
  length: PromptLength;
}>();
</script>

<style scoped>
.percent {
  margin-left: var(--space-sm);
}

.percent--normal {
  color: var(--usage-text-normal);
}

.percent--warning {
  color: var(--usage-text-warning);
}

.percent--over {
  color: var(--usage-text-over);
}
</style>
