<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="base-dialog-overlay" />
      <DialogContent class="base-dialog" :aria-describedby="undefined">
        <header class="base-dialog-header">
          <DialogTitle class="base-dialog-title">{{ title }}</DialogTitle>
          <DialogClose class="base-dialog-close" aria-label="閉じる">
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 2l6 6M8 2L2 8" />
            </svg>
          </DialogClose>
        </header>
        <slot />
        <footer class="base-dialog-footer">
          <slot name="footer" />
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';

defineProps<{
  /** ダイアログの見出し */
  title: string;
}>();

/** 開いているかどうか。背景の押下と Esc キーでも閉じる */
const open = defineModel<boolean>('open', { required: true });
</script>

<!-- body 直下に描画されるため、scoped にしない -->
<style>
.base-dialog-overlay {
  position: fixed;
  inset: 0;
  background: var(--dialog-scrim-color);
  opacity: var(--dialog-scrim-opacity);
}

.base-dialog {
  position: fixed;
  top: 15vh;
  left: 50%;
  display: grid;
  gap: var(--space-lg);
  width: clamp(var(--dialog-min-width), 50%, 100% - 2 * var(--space-lg));
  max-height: 70vh;
  overflow-y: auto;
  padding: var(--dialog-padding);
  background: var(--dialog-background);
  border-radius: var(--dialog-radius);
  box-shadow: var(--dialog-shadow);
  translate: -50% 0;
}

.base-dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.base-dialog-title {
  margin: 0;
  font: var(--dialog-title-font);
}

.base-dialog-close {
  display: grid;
  place-items: center;
  width: var(--button-min-height);
  height: var(--button-min-height);
  padding: 0;
  background: none;
  color: var(--field-hint-text);
  border: 0;
  border-radius: var(--radius-pill);
  cursor: pointer;
}

.base-dialog-close:hover {
  background: var(--quiet-background-hover);
}

.base-dialog-close:focus-visible {
  outline: var(--focus-ring);
}

.base-dialog-close:active {
  background: var(--quiet-background-pressed);
}

.base-dialog-close svg {
  width: var(--space-md);
  height: var(--space-md);
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linecap: round;
}

.base-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-md);
}

.base-dialog-overlay[data-state='open'] {
  animation: base-dialog-fade var(--dialog-transition);
}

.base-dialog-overlay[data-state='closed'] {
  animation: base-dialog-fade var(--dialog-transition) reverse forwards;
}

.base-dialog[data-state='open'] {
  animation: base-dialog-enter var(--dialog-transition);
}

.base-dialog[data-state='closed'] {
  animation: base-dialog-enter var(--dialog-transition) reverse forwards;
}

@keyframes base-dialog-fade {
  from {
    opacity: 0;
  }
}

@keyframes base-dialog-enter {
  from {
    opacity: 0;
    translate: -50% calc(-1 * var(--space-xl));
  }
}
</style>
