<template>
  <view class="tab-bar-container">
    <view class="tab-bar">
      <view
        v-for="(item, index) in list"
        :key="item.pagePath"
        class="tab-item"
        :class="{ active: currentIndex === index }"
        @tap="switchTab(item, index)"
      >
        <view class="tab-icon">{{ item.icon }}</view>
        <text class="tab-text">{{ item.text }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const props = defineProps<{
  current: number;
}>();

const currentIndex = ref(props.current);

const list = [
  { pagePath: '/pages/blindbox/index', text: '盲盒', icon: '🎁' },
  { pagePath: '/pages/foods/index', text: '菜品', icon: '🍽️' },
  { pagePath: '/pages/history/index', text: '历史', icon: '📝' },
  { pagePath: '/pages/mine/index', text: '我的', icon: '💕' }
];

const switchTab = (item: { pagePath: string }, index: number) => {
  if (currentIndex.value === index) return;
  currentIndex.value = index;
  uni.switchTab({ url: item.pagePath });
};

onMounted(() => {
  currentIndex.value = props.current;
});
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

.tab-bar-container {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  padding: 0 24rpx 30rpx;
  pointer-events: none;
}

.tab-bar {
  height: 120rpx;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 60rpx;
  box-shadow:
    0 -4rpx 20rpx rgba(255, 217, 61, 0.15),
    0 8rpx 32rpx rgba(255, 157, 35, 0.15);
  display: flex;
  align-items: center;
  justify-content: space-around;
  backdrop-filter: blur(20rpx);
  border: 2rpx solid rgba(255, 217, 61, 0.3);
  pointer-events: auto;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  padding: 12rpx 0;
  transition: all 0.3s ease;
}

.tab-icon {
  font-size: 44rpx;
  transition: transform 0.3s ease;
}

.tab-item.active .tab-icon {
  transform: scale(1.2);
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
</style>
