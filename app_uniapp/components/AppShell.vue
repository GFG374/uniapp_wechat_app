<template>
  <view class="app-shell">
    <view class="bg"></view>
    <view class="content">
      <view class="header" v-if="title || subtitle">
        <view class="title">{{ title }}</view>
        <view class="subtitle" v-if="subtitle">{{ subtitle }}</view>
      </view>
      <view class="body">
        <slot />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  title?: string;
  subtitle?: string;
}>();
</script>

<style lang="scss" scoped>
.app-shell {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff6fa 0%, #ffffff 35%, #fff6fa 100%);
  padding: 48rpx 32rpx 140rpx;
  box-sizing: border-box;
  position: relative;
}

.bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(280rpx 280rpx at 20% 10%, rgba(255, 209, 225, 0.4), transparent),
    radial-gradient(300rpx 300rpx at 80% 20%, rgba(255, 146, 186, 0.25), transparent),
    radial-gradient(320rpx 320rpx at 50% 90%, rgba(255, 209, 225, 0.3), transparent);
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.header .title {
  font-size: 42rpx;
  font-weight: 800;
  color: #2b2b2b;
}

.header .subtitle {
  font-size: 28rpx;
  color: #7a7a7a;
  margin-top: 4rpx;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
</style>
