<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 7h16v3H4z" />
    <path d="M6 10v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7" />
    <path d="M12 10v9" />
    <path d="M9 7c-.5-1.5.5-3 2-3s2.5 1.5 2 3" />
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
