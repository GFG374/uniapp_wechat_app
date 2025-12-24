<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 10.5 12 4l8 6.5" />
    <path d="M6.5 9.5V19a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9.5" />
    <path d="M10 19v-5a2 2 0 0 1 4 0v5" />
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
