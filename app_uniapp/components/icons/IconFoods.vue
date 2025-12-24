<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 11h16" />
    <path d="M6 6h12" />
    <path d="M6 15c0 2.761 2.686 5 6 5s6-2.239 6-5" />
    <path d="M9 11c0-2 1-5 3-5s3 3 3 5" />
    <path d="M4 11c0 5 3 8 8 8" />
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
