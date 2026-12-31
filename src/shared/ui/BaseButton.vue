<template>
  <button class="button" :class="`button--${variant}`" type="button">
    <slot />
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 見た目。subtle は目立たせない操作に使う */
    variant?: 'primary' | 'subtle';
  }>(),
  { variant: 'primary' },
);
</script>

<style scoped>
.button {
  justify-self: start;
  min-height: var(--button-min-height);
  padding: var(--button-padding);
  font: var(--button-font);
  border: 0;
  border-radius: var(--button-radius);
  cursor: pointer;
  transition:
    background-color var(--transition-feedback),
    box-shadow var(--transition-feedback),
    border-radius var(--transition-shape);
}

/* 押している間は角ばった形に変わる */
.button:active:not(:disabled) {
  border-radius: var(--button-radius-pressed);
}

.button--primary {
  background: var(--button-background);
  color: var(--button-text);
}

.button--primary:hover:not(:disabled) {
  background: var(--button-background-hover);
  box-shadow: var(--button-shadow-hover);
}

.button--primary:active:not(:disabled) {
  background: var(--button-background-pressed);
  box-shadow: none;
}

.button--subtle {
  background: var(--button-subtle-background);
  color: var(--button-subtle-text);
  border: var(--input-border-width) solid var(--button-subtle-border-color);
}

.button--subtle:hover:not(:disabled) {
  background: var(--button-subtle-background-hover);
}

.button--subtle:active:not(:disabled) {
  background: var(--button-subtle-background-pressed);
}

.button:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--space-xxs);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
