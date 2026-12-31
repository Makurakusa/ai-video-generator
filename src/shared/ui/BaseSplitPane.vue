<template>
  <div class="split">
    <SplitterGroup class="group" direction="horizontal">
      <SplitterPanel class="panel" :default-size="defaultSize" :min-size="minSize">
        <div class="content">
          <slot name="left" />
        </div>
      </SplitterPanel>
      <SplitterResizeHandle class="handle" :aria-label="handleLabel" />
      <SplitterPanel class="panel" :min-size="minSize">
        <div class="content">
          <slot name="right" />
        </div>
      </SplitterPanel>
    </SplitterGroup>
  </div>
</template>

<script setup lang="ts">
import { SplitterGroup, SplitterPanel, SplitterResizeHandle } from 'reka-ui';

defineProps<{
  /** 境界線の読み上げ用の名前 */
  handleLabel: string;
  /** 左側の初期幅（全体に対する %） */
  defaultSize: number;
  /** 左右それぞれの最小幅（全体に対する %） */
  minSize: number;
}>();
</script>

<style scoped>
.split {
  height: 100dvh;
}

.content {
  height: 100%;
  overflow-y: auto;
  padding: var(--split-pane-padding);
}

.handle {
  display: flex;
  justify-content: center;
  width: var(--split-handle-width);
}

.handle::after {
  width: var(--split-line-width);
  background: var(--split-line-color);
  content: '';
}

.handle[data-state='hover']::after,
.handle[data-state='drag']::after,
.handle:focus-visible::after {
  background: var(--split-line-color-active);
}

/* 狭い画面では縦に並べる。Reka UI のインラインスタイルを上書きするため !important が必要 */
@media (max-width: 1023px) {
  .split {
    height: auto;
  }

  .group {
    flex-direction: column !important;
    height: auto !important;
    overflow: visible !important;
  }

  .panel {
    flex: none !important;
    overflow: visible !important;
  }

  .handle {
    display: none;
  }
}
</style>
