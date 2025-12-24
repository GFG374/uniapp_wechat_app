<template>
  <view class="blindbox-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle circle-1"></view>
      <view class="bg-circle circle-2"></view>
      <view class="bg-circle circle-3"></view>
    </view>

    <!-- 顶部标题 -->
    <view class="header">
      <view class="title-row">
        <text class="title-icon">🎁</text>
        <text class="title">美食盲盒</text>
      </view>
      <text class="subtitle">让噜噜来决定你今天吃什么~</text>
    </view>

    <!-- 盲盒卡片区域（未抽取状态） -->
    <view class="card-section" v-if="!isRevealed && !isFlipping">
      <view class="blindbox-card idle" @tap="startDraw">
        <view class="card-face card-front">
          <view class="mystery-box">
            <image class="box-image" src="/static/eat_lulu.gif" mode="aspectFit" />
            <view class="sparkles">
              <text class="sparkle s1">✨</text>
              <text class="sparkle s2">⭐</text>
              <text class="sparkle s3">✦</text>
              <text class="sparkle s4">💫</text>
            </view>
          </view>
          <text class="front-text">点击抽取</text>
          <text class="front-hint">看看今天吃什么~</text>
        </view>
      </view>

      <!-- 当前筛选提示 -->
      <view class="filter-hint" v-if="hasActiveFilter">
        <text class="hint-icon">🎯</text>
        <text class="hint-text">当前筛选：</text>
        <view class="hint-tags">
          <text v-for="cat in selectedCategories" :key="cat" class="hint-tag">
            {{ categoryLabel(cat) }}
          </text>
          <text v-if="regionInput" class="hint-tag">{{ regionInput }}</text>
          <text v-if="brandInput" class="hint-tag">{{ brandInput }}</text>
        </view>
      </view>
    </view>

    <!-- 翻转动画 -->
    <view class="card-section" v-if="isFlipping">
      <view class="blindbox-card flipping">
        <view class="card-face card-front">
          <view class="mystery-box">
            <image class="box-image" src="/static/eat_lulu.gif" mode="aspectFit" />
          </view>
        </view>
        <view class="card-face card-back">
          <view class="loading-content">
            <text class="loading-icon">🎲</text>
            <text class="loading-text">抽取中...</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 结果展示区域 -->
    <view class="results-section" v-if="isRevealed && drawnItems.length > 0">
      <!-- 关闭按钮 -->
      <view class="close-btn" @tap="closeResults">
        <text class="close-icon">✕</text>
      </view>

      <view class="results-title">
        <text class="results-icon">🎉</text>
        <text class="results-text">今天就吃这{{ drawnItems.length > 1 ? '些' : '个' }}！</text>
      </view>

      <!-- 结果卡片列表 -->
      <scroll-view class="results-list" scroll-y>
        <view
          v-for="(item, index) in drawnItems"
          :key="item.id"
          class="result-card"
          :style="{ animationDelay: `${index * 0.15}s` }"
        >
          <view class="result-emoji">{{ getCategoryEmoji(item.category) }}</view>
          <view class="result-info">
            <text class="result-name">{{ item.name }}</text>
            <view class="result-tags">
              <text class="result-tag">{{ categoryLabel(item.category) }}</text>
              <text class="result-tag" v-if="item.brand">{{ item.brand }}</text>
              <text class="result-tag" v-if="item.region">📍{{ item.region }}</text>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 操作按钮 -->
      <view class="action-section">
        <button class="action-btn accept" @tap="acceptResults">
          <text class="btn-icon">💕</text>
          <text class="btn-text">就它们了！</text>
        </button>
        <button class="action-btn reject" @tap="rejectResults">
          <text class="btn-icon">🔄</text>
          <text class="btn-text">换一批</text>
        </button>
      </view>
    </view>

    <!-- 开始抽取按钮（未抽取时显示） -->
    <view class="start-section" v-if="!isRevealed && !isFlipping">
      <button class="start-btn" @tap="startDraw">
        <text class="start-icon">🎲</text>
        <text class="start-text">开始抽取</text>
      </button>
    </view>

    <!-- 悬浮偏好球 -->
    <FloatingBubble
      v-if="!isRevealed"
      :categories="categoriesWithIcon"
      :regionOptions="regionOptions"
      :brandOptions="brandOptions"
      :initialCategories="selectedCategories"
      :initialRegion="regionInput"
      :initialBrand="brandInput"
      @confirm="onPreferenceConfirm"
    />

    <!-- 底部导航栏 -->
    <TabBar :current="0" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import FloatingBubble from '@/components/FloatingBubble.vue';
import TabBar from '@/components/TabBar.vue';
import {
  categories,
  drawBlindbox,
  addToHistory,
  getRegionOptions,
  getBrandOptions,
  type FoodItem
} from '@/services/dataService';

// 添加图标的类别数据
const categoriesWithIcon = [
  { label: '主食', value: 'main', icon: '🍚' },
  { label: '奶茶', value: 'milk_tea', icon: '🧋' },
  { label: '小吃', value: 'snack', icon: '🍿' }
];

// 状态
const selectedCategories = ref<string[]>(categories.map((c) => c.value));
const regionOptions = ref<string[]>([]);
const brandOptions = ref<string[]>([]);
const regionInput = ref('');
const brandInput = ref('');
const drawnItems = ref<FoodItem[]>([]);
const isFlipping = ref(false);
const isRevealed = ref(false);

// 加载选项数据
const loadOptions = async () => {
  const [regions, brands] = await Promise.all([
    getRegionOptions(),
    getBrandOptions()
  ]);
  regionOptions.value = regions;
  brandOptions.value = brands;
};

// 初始化
onMounted(() => {
  loadOptions();
});

// 计算属性
const hasActiveFilter = computed(() => {
  const allSelected = selectedCategories.value.length === categories.length;
  return !allSelected || regionInput.value || brandInput.value;
});

// 获取类别标签
const categoryLabel = (c: string) => {
  const match = categories.find((i) => i.value === c);
  return match ? match.label : c;
};

// 获取类别emoji
const getCategoryEmoji = (c: string) => {
  const emojiMap: Record<string, string> = {
    main: '🍚',
    milk_tea: '🧋',
    snack: '🍿'
  };
  return emojiMap[c] || '🍽️';
};

// 处理偏好确认
const onPreferenceConfirm = (data: { categories: string[]; region: string; brand: string }) => {
  selectedCategories.value = data.categories;
  regionInput.value = data.region;
  brandInput.value = data.brand;
};

// 开始抽取 - 每个选中的类别抽一个
const startDraw = async () => {
  if (isFlipping.value) return;

  isFlipping.value = true;
  const results: FoodItem[] = [];

  // 为每个选中的类别抽取一个
  for (const category of selectedCategories.value) {
    const pick = await drawBlindbox({
      categories: [category] as any,
      region: regionInput.value.trim(),
      brand: brandInput.value.trim()
    });

    if (pick) {
      results.push(pick);
    }
  }

  // 翻转动画
  setTimeout(() => {
    isFlipping.value = false;

    if (results.length > 0) {
      drawnItems.value = results;
      isRevealed.value = true;
      uni.vibrateShort({ type: 'medium' });
    } else {
      uni.showToast({
        title: '没有符合条件的美食，换个筛选试试~',
        icon: 'none',
        duration: 2000
      });
    }
  }, 800);
};

// 关闭结果页面
const closeResults = () => {
  drawnItems.value = [];
  isRevealed.value = false;
};

// 接受结果
const acceptResults = async () => {
  if (drawnItems.value.length === 0) return;

  let successCount = 0;
  for (const item of drawnItems.value) {
    const success = await addToHistory(item.id);
    if (success) successCount++;
  }

  if (successCount > 0) {
    uni.showToast({
      title: `已加入${successCount}条历史记录！`,
      icon: 'success'
    });

    setTimeout(() => {
      drawnItems.value = [];
      isRevealed.value = false;
    }, 1500);
  } else {
    uni.showToast({
      title: '添加历史记录失败',
      icon: 'none'
    });
  }
};

// 拒绝结果，重新抽取
const rejectResults = () => {
  drawnItems.value = [];
  isRevealed.value = false;

  setTimeout(() => {
    startDraw();
  }, 300);
};

// 页面显示时更新tabbar
onShow(() => {
  const tabBar = typeof getTabBar === 'function' ? getTabBar() : null;
  if (tabBar && typeof tabBar.setSelected === 'function') {
    tabBar.setSelected(0);
  }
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

.blindbox-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E6 0%, #FFF5D6 50%, #FFFBF0 100%);
  padding: calc(40rpx + env(safe-area-inset-top)) 32rpx;
  padding-bottom: 200rpx;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.4;
}

.circle-1 {
  width: 400rpx;
  height: 400rpx;
  background: radial-gradient(circle, $lulu-yellow-light 0%, transparent 70%);
  top: -100rpx;
  right: -100rpx;
}

.circle-2 {
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, $lulu-yellow 0%, transparent 70%);
  bottom: 200rpx;
  left: -80rpx;
}

.circle-3 {
  width: 250rpx;
  height: 250rpx;
  background: radial-gradient(circle, $lulu-blue-light 0%, transparent 70%);
  bottom: -50rpx;
  right: 50rpx;
}

/* 顶部标题 */
.header {
  text-align: center;
  margin-bottom: 48rpx;
  position: relative;
  z-index: 1;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.title-icon {
  font-size: 48rpx;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10rpx); }
}

.title {
  font-size: 48rpx;
  font-weight: 800;
  color: $text-dark;
  text-shadow: 0 2rpx 4rpx rgba(255, 217, 61, 0.3);
}

.subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 28rpx;
  color: $text-light;
}

/* 卡片区域 */
.card-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

/* 盲盒卡片 */
.blindbox-card {
  width: 560rpx;
  height: 400rpx;
  perspective: 1000px;
  position: relative;
  cursor: pointer;
}

.card-face {
  position: absolute;
  inset: 0;
  border-radius: 32rpx;
  backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: transform 0.8s ease;
}

.card-front {
  background: linear-gradient(135deg, #fff 0%, #FFF9E6 100%);
  box-shadow:
    0 16rpx 48rpx rgba(255, 217, 61, 0.25),
    0 8rpx 24rpx rgba(255, 157, 35, 0.15),
    inset 0 2rpx 0 rgba(255, 255, 255, 0.8);
  border: 3rpx solid rgba(255, 217, 61, 0.5);
  transform: rotateY(0deg);
}

.card-back {
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-yellow-dark 50%, $lulu-orange 100%);
  box-shadow:
    0 20rpx 60rpx rgba(255, 217, 61, 0.4),
    0 10rpx 30rpx rgba(255, 157, 35, 0.25);
  transform: rotateY(180deg);
}

/* 翻转动画 */
.blindbox-card.flipping .card-front {
  transform: rotateY(-180deg);
}

.blindbox-card.flipping .card-back {
  transform: rotateY(0deg);
}

/* 闲置状态动画 */
.blindbox-card.idle {
  animation: cardFloat 3s ease-in-out infinite;
}

@keyframes cardFloat {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-12rpx) rotate(1deg); }
}

/* 神秘盒子图标 */
.mystery-box {
  position: relative;
  margin-bottom: 24rpx;
}

.box-image {
  width: 160rpx;
  height: 160rpx;
  animation: boxShake 2s ease-in-out infinite;
}

@keyframes boxShake {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}

.sparkles {
  position: absolute;
  inset: -40rpx;
}

.sparkle {
  position: absolute;
  animation: sparkleFloat 2s ease-in-out infinite;
}

.s1 { top: 0; left: 20%; animation-delay: 0s; font-size: 28rpx; }
.s2 { top: 20%; right: 0; animation-delay: 0.5s; font-size: 24rpx; }
.s3 { bottom: 20%; left: 0; animation-delay: 1s; font-size: 20rpx; }
.s4 { bottom: 0; right: 20%; animation-delay: 1.5s; font-size: 26rpx; }

@keyframes sparkleFloat {
  0%, 100% { opacity: 0.4; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.3); }
}

.front-text {
  font-size: 36rpx;
  font-weight: 700;
  color: $text-dark;
}

.front-hint {
  font-size: 24rpx;
  color: $text-light;
  margin-top: 8rpx;
}

/* 加载内容 */
.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.loading-icon {
  font-size: 80rpx;
  animation: diceRoll 0.5s ease-in-out infinite;
}

.loading-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #fff;
}

/* 筛选提示 */
.filter-hint {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 24rpx;
  padding: 16rpx 24rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20rpx;
  max-width: 560rpx;
  box-shadow: 0 4rpx 12rpx rgba(255, 217, 61, 0.15);
}

.hint-icon {
  font-size: 24rpx;
}

.hint-text {
  font-size: 24rpx;
  color: $text-light;
}

.hint-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.hint-tag {
  padding: 6rpx 14rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 500;
}

/* 结果展示区域 */
.results-section {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 关闭按钮 */
.close-btn {
  position: absolute;
  top: -20rpx;
  right: 0;
  width: 60rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.close-icon {
  font-size: 28rpx;
  color: $text-light;
  font-weight: bold;
}

.results-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.results-icon {
  font-size: 40rpx;
}

.results-text {
  font-size: 36rpx;
  font-weight: 700;
  color: $text-dark;
}

/* 结果列表 */
.results-list {
  width: 100%;
  max-height: 500rpx;
}

.result-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx;
  background: linear-gradient(135deg, #fff 0%, #FFF9E6 100%);
  border-radius: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.2);
  animation: cardSlideIn 0.5s ease-out forwards;
  opacity: 0;
  transform: translateY(20rpx);
}

@keyframes cardSlideIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-emoji {
  font-size: 60rpx;
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, $lulu-yellow-light 0%, $lulu-yellow 100%);
  border-radius: 20rpx;
}

.result-info {
  flex: 1;
}

.result-name {
  font-size: 32rpx;
  font-weight: 700;
  color: $text-dark;
  display: block;
  margin-bottom: 8rpx;
}

.result-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.result-tag {
  padding: 6rpx 14rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 500;
}

/* 操作按钮区域 */
.action-section {
  display: flex;
  gap: 24rpx;
  margin-top: 32rpx;
  width: 100%;
}

.action-btn {
  flex: 1;
  height: 100rpx;
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  font-weight: 700;
  border: none;
  transition: all 0.3s ease;
  flex-wrap: nowrap;

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.95);
  }
}

.action-btn.accept {
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.4);
}

.action-btn.reject {
  background: #fff;
  color: $text-light;
  border: 3rpx solid $lulu-yellow;
}

.btn-icon {
  font-size: 32rpx;
}

.btn-text {
  font-size: 30rpx;
  white-space: nowrap;
}

/* 开始抽取按钮 */
.start-section {
  display: flex;
  justify-content: center;
  margin-top: 48rpx;
  position: relative;
  z-index: 1;
}

.start-btn {
  width: 400rpx;
  height: 110rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-yellow-dark 50%, $lulu-orange 100%);
  border-radius: 55rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  border: none;
  box-shadow:
    0 12rpx 32rpx rgba(255, 217, 61, 0.4),
    0 6rpx 16rpx rgba(255, 157, 35, 0.25);
  animation: btnPulse 2s ease-in-out infinite;

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.95);
    animation: none;
  }
}

@keyframes btnPulse {
  0%, 100% { box-shadow: 0 12rpx 32rpx rgba(255, 217, 61, 0.4), 0 6rpx 16rpx rgba(255, 157, 35, 0.25); }
  50% { box-shadow: 0 16rpx 40rpx rgba(255, 217, 61, 0.5), 0 8rpx 20rpx rgba(255, 157, 35, 0.35); }
}

.start-icon {
  font-size: 40rpx;
  animation: diceRoll 1s ease-in-out infinite;
}

@keyframes diceRoll {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(15deg); }
  75% { transform: rotate(-15deg); }
}

.start-text {
  font-size: 34rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2rpx;
}
</style>
