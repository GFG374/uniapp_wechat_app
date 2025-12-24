<template>
  <view class="tabbar">
    <view
      v-for="(item, index) in list"
      :key="item.pagePath"
      class="tab-item"
      :class="{ active: selected === index }"
      @tap="switchTab(item, index)"
    >
      <view class="tab-icon">{{ item.icon }}</view>
      <text class="tab-text">{{ item.text }}</text>
      <view class="active-dot" v-if="selected === index"></view>
    </view>
  </view>
</template>

<script lang="ts">
export default {
  data() {
    return {
      selected: 0,
      list: [
        { pagePath: 'pages/blindbox/index', text: '盲盒', icon: '🎁' },
        { pagePath: 'pages/foods/index', text: '菜品', icon: '🍽️' },
        { pagePath: 'pages/history/index', text: '历史', icon: '📝' },
        { pagePath: 'pages/mine/index', text: '我的', icon: '💕' }
      ]
    };
  },
  methods: {
    switchTab(item: { pagePath: string }, index: number) {
      if (this.selected === index) return;
      this.selected = index;
      uni.switchTab({ url: `/${item.pagePath}` });
    },
    setSelected(index: number) {
      this.selected = index;
    }
  }
};
</script>

<style lang="scss" scoped>
// 噜噜黄色系配色
$lulu-yellow: #FFD93D;
$lulu-yellow-light: #FFF3B0;
$lulu-yellow-dark: #F5C623;
$lulu-orange: #FF9D23;
$lulu-blue: #6BCBEF;
$lulu-blue-light: #B8E8FC;
$text-dark: #5A4A3F;
$text-light: #A89485;

.tabbar {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: 30rpx;
  height: 120rpx;
  padding: 0 16rpx;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 60rpx;
  box-shadow:
    0 8rpx 32rpx rgba(255, 217, 61, 0.2),
    0 4rpx 16rpx rgba(255, 157, 35, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-around;
  backdrop-filter: blur(20rpx);
  z-index: 999;
  border: 2rpx solid rgba(255, 217, 61, 0.3);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  position: relative;
  padding: 12rpx 0;
  transition: all 0.3s ease;
}

.tab-icon {
  font-size: 44rpx;
  transition: transform 0.3s ease;
}

.tab-item.active .tab-icon {
  transform: scale(1.15);
}

.tab-text {
  font-size: 22rpx;
  font-weight: 600;
  color: $text-light;
  transition: color 0.3s ease;
}

.tab-item.active .tab-text {
  color: $lulu-orange;
}

.active-dot {
  position: absolute;
  bottom: 4rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  box-shadow: 0 2rpx 8rpx rgba(255, 217, 61, 0.5);
}
</style>
