<script setup lang="ts">
// Vue: inspect embedded TypeScript alongside template tags and CSS.
interface PreviewItem {
  label: string;
  count: number;
}

const item: PreviewItem = { label: 'Zunda Dark', count: 3 };
const heading = (value: PreviewItem): string => `${value.label} (${value.count})`;
</script>

<template>
  <section class="preview" :data-count="item.count">
    <h1>{{ heading(item) }}</h1>
    <p v-if="item.count > 0">確認するのだ</p>
  </section>
</template>

<style scoped>
.preview { color: #dfe7d7; background: #191f1a; }
</style>
