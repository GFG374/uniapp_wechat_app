<template>
  <view :class="['pill', type, { hollow }]">
    <slot />
  </view>
</template>

<script setup lang="ts">
defineProps<{
  type?: 'pink' | 'gray' | 'cream';
  hollow?: boolean;
}>();
</script>

<style lang="scss" scoped>
.pill {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 600;
  line-height: 1;
  color: #ff6fa3;
  background: #ffe6ef;
}

.gray {
  background: #f0f0f0;
  color: #7a7a7a;
}

.cream {
  background: #fff4e6;
  color: #c17a4d;
}

.hollow {
  background: transparent;
  border: 2rpx solid currentColor;
}
</style>
