<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5 19c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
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
