<template>
  <section class="card">
    <slot />
  </section>
</template>

<style scoped>
.card {
  display: grid;
  gap: var(--card-gap);
  padding: var(--card-padding);
  background: var(--card-background);
  border: var(--card-border-width) solid var(--card-border-color);
  border-radius: var(--card-radius);
  box-shadow: var(--card-shadow);
}
</style>
