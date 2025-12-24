<template>
  <view class="home bg-soft-pink">
    <view class="hero card">
      <image class="logo" src="/static/logo.png" mode="aspectFit" />
      <view class="title">今天吃什么？</view>
      <view class="subtitle">先去看看菜品库，或者直接抽个盲盒</view>
      <view class="actions">
        <van-button type="primary" round block @click="goToFoods">去菜品库</van-button>
        <van-button plain round block @click="goToBlindbox">去盲盒</van-button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
const goToFoods = () => {
  uni.navigateTo({ url: '/pages/foods/index' });
};

const goToBlindbox = () => {
  uni.navigateTo({ url: '/pages/blindbox/index' });
};
</script>

<style scoped lang="scss">
.home {
  min-height: 100vh;
  padding: 48rpx 32rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero {
  text-align: center;
  padding: 40rpx 32rpx;
}

.logo {
  width: 200rpx;
  height: 200rpx;
  margin: 0 auto 24rpx;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-main);
}

.subtitle {
  margin: 12rpx 0 24rpx;
  color: var(--text-sub);
  font-size: 28rpx;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
</style>
