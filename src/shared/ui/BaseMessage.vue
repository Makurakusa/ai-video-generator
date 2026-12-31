<template>
  <p class="message">
    <InfoFilled class="icon" aria-hidden="true" />
    <span><slot /></span>
  </p>
</template>

<script setup lang="ts">
import { InfoFilled } from '@element-plus/icons-vue';
</script>

<style scoped>
.message {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin: 0 0 var(--space-md);
  padding: var(--message-padding);
  background: var(--message-background);
  color: var(--message-text);
  font: var(--message-font);
  border: var(--input-border-width) solid var(--message-border-color);
  border-radius: var(--message-radius);
}

.icon {
  flex: none;
  width: var(--space-lg);
  height: var(--space-lg);
  color: var(--message-icon);
  /* 日本語の字面は行の中央より上に寄るため、アイコンも 1px 上げる */
  translate: 0 calc(-1 * var(--input-border-width));
}
</style>
