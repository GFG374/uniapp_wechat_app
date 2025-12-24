<template>
  <view class="cute-card">
    <view class="card-header" v-if="$slots.header">
      <slot name="header" />
    </view>
    <slot />
  </view>
</template>

<style lang="scss" scoped>
.cute-card {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 22rpx;
  box-shadow: 0 12rpx 28rpx rgba(255, 111, 163, 0.14);
  padding: 26rpx 24rpx;
  backdrop-filter: blur(6rpx);
}

.card-header {
  font-size: 32rpx;
  font-weight: 700;
  color: #2b2b2b;
  margin-bottom: 12rpx;
}
</style>
