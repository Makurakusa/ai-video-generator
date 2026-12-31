<template>
  <main>
    <BaseSplitPane handle-label="左右の幅を調整" :default-size="40" :min-size="30">
      <template #left>
        <div class="side">
          <header class="header">
            <h1 class="title">AI Video Generator</h1>
            <BaseButton variant="subtle">過去の動画</BaseButton>
          </header>
          <GenerateForm />
        </div>
      </template>
      <template #right>
        <VideoResult />
      </template>
    </BaseSplitPane>
  </main>
</template>

<script setup lang="ts">
import { GenerateForm } from '@/features/video-generation';
import { VideoResult } from '@/features/video-result';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseSplitPane from '@/shared/ui/BaseSplitPane.vue';
</script>

<style scoped>
.side {
  display: grid;
  gap: var(--space-lg);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
}

.title {
  margin: 0;
  font: var(--type-heading-lg);
  letter-spacing: var(--tracking-heading-lg);
}
</style>
