<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 4v6h6" />
    <path d="M9 3.5A8.5 8.5 0 1 1 3.5 9" />
    <path d="M12 7v5l3 2" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  active?: boolean;
  size?: number;
}>();

const color = computed(() => (props.active ? '#FF6FA3' : '#C7A6B4'));
const size = computed(() => props.size || 26);
</script>
