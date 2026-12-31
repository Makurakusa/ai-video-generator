<template>
  <TooltipProvider :delay-duration="OPEN_DELAY_MS">
    <TooltipRoot>
      <TooltipTrigger as-child>
        <slot name="trigger" />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="base-popover" side="top" align="start" :side-offset="ARROW_GAP_PX">
          <p class="base-popover-title">{{ title }}</p>
          <slot />
          <TooltipArrow class="base-popover-arrow" />
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<script setup lang="ts">
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui';

const OPEN_DELAY_MS = 100;
const ARROW_GAP_PX = 4;

defineProps<{
  /** 説明の見出し */
  title: string;
}>();
</script>

<!-- body 直下に描画されるため、scoped にしない -->
<style>
.base-popover {
  width: var(--popover-width);
  padding: var(--popover-padding);
  background: var(--popover-background);
  color: var(--popover-text);
  font: var(--popover-font);
  border: var(--input-border-width) solid var(--popover-border-color);
  border-radius: var(--popover-radius);
  box-shadow: var(--popover-shadow);
  animation: base-popover-enter var(--popover-transition);
}

.base-popover-title {
  margin: 0 0 var(--space-xs);
  color: var(--popover-title-text);
  font: var(--popover-title-font);
}

.base-popover-arrow {
  /* 四角の枠線に重ねて、吹き出しをひと続きに見せる */
  margin-top: calc(-1 * var(--input-border-width));
  fill: var(--popover-background);
  stroke: var(--popover-border-color);
}

@keyframes base-popover-enter {
  from {
    opacity: 0;
  }
}
</style>
