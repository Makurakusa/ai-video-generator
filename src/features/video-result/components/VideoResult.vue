<template>
  <section class="result" aria-label="生成結果">
    <video v-if="src" class="video" :src="src" controls />
    <p v-else>生成結果の動画がここに表示されます</p>
  </section>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 生成した動画の URL。未指定の間は案内文を表示する */
    src?: string;
  }>(),
  { src: undefined },
);
</script>

<style scoped>
.result {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--result-background);
  color: var(--result-text);
  border-radius: var(--result-radius);
}

.video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
