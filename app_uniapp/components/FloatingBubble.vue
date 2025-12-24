<template>
  <view class="floating-bubble-wrapper">
    <!-- 悬浮球 -->
    <view
      class="floating-bubble"
      :class="{ expanded: isExpanded, dragging: isDragging }"
      :style="bubbleStyle"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @tap="toggleExpand"
    >
      <view class="bubble-inner">
        <text class="bubble-icon">{{ isExpanded ? '✕' : '🎯' }}</text>
        <text v-if="!isExpanded" class="bubble-text">偏好</text>
      </view>
      <view class="bubble-pulse"></view>
    </view>

    <!-- 展开的偏好面板 -->
    <view v-if="isExpanded" class="preference-panel" :style="panelStyle">
      <view class="panel-header">
        <text class="panel-title">🎀 选择偏好</text>
        <text class="panel-subtitle">筛选你想要的美食类型</text>
      </view>

      <!-- 类别选择 -->
      <view class="section">
        <view class="section-label">
          <text class="label-icon">🍽️</text>
          <text>类别（可多选）</text>
        </view>
        <view class="tag-group">
          <view
            v-for="cat in categories"
            :key="cat.value"
            class="tag-item"
            :class="{ active: selectedCategories.includes(cat.value) }"
            @tap.stop="toggleCategory(cat.value)"
          >
            <text class="tag-icon">{{ cat.icon }}</text>
            <text>{{ cat.label }}</text>
          </view>
        </view>
      </view>

      <!-- 区域选择 -->
      <view class="section">
        <view class="section-label">
          <text class="label-icon">📍</text>
          <text>常用区域</text>
        </view>
        <view class="tag-group">
          <view
            v-for="region in regionOptions"
            :key="region"
            class="tag-item small"
            :class="{ active: selectedRegion === region }"
            @tap.stop="selectRegion(region)"
          >
            {{ region }}
          </view>
        </view>
        <input
          class="custom-input"
          v-model="customRegion"
          placeholder="或输入其他区域..."
          @input="onCustomRegionInput"
          @tap.stop
        />
      </view>

      <!-- 品牌选择（仅奶茶类别时显示） -->
      <view class="section" v-if="selectedCategories.includes('milk_tea')">
        <view class="section-label">
          <text class="label-icon">🏪</text>
          <text>奶茶品牌</text>
        </view>
        <view class="tag-group">
          <view
            v-for="brand in brandOptions"
            :key="brand"
            class="tag-item small"
            :class="{ active: selectedBrand === brand }"
            @tap.stop="selectBrand(brand)"
          >
            {{ brand }}
          </view>
        </view>
        <input
          class="custom-input"
          v-model="customBrand"
          placeholder="或输入其他品牌..."
          @input="onCustomBrandInput"
          @tap.stop
        />
      </view>

      <!-- 确认按钮 -->
      <view class="panel-footer">
        <button class="reset-btn" @tap.stop="resetPreferences">
          <text>🔄</text>
          <text>重置</text>
        </button>
        <button class="confirm-btn" @tap.stop="confirmPreferences">
          <text>✨</text>
          <text>确认偏好</text>
        </button>
      </view>
    </view>

    <!-- 遮罩层 -->
    <view v-if="isExpanded" class="overlay" @tap="toggleExpand"></view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

interface Category {
  label: string;
  value: string;
  icon: string;
}

const props = defineProps<{
  categories: Category[];
  regionOptions: string[];
  brandOptions: string[];
  initialCategories?: string[];
  initialRegion?: string;
  initialBrand?: string;
}>();

const emit = defineEmits<{
  (e: 'confirm', data: { categories: string[]; region: string; brand: string }): void;
}>();

// 状态
const isExpanded = ref(false);
const isDragging = ref(false);
const position = ref({ x: 20, y: 300 });
const startPos = ref({ x: 0, y: 0 });
const startTouch = ref({ x: 0, y: 0 });
const moveThreshold = 10;
const hasMoved = ref(false);

// 偏好选择
const selectedCategories = ref<string[]>(props.initialCategories || props.categories.map(c => c.value));
const selectedRegion = ref(props.initialRegion || '');
const selectedBrand = ref(props.initialBrand || '');
const customRegion = ref('');
const customBrand = ref('');

// 计算样式
const bubbleStyle = computed(() => ({
  right: `${position.value.x}rpx`,
  top: `${position.value.y}rpx`
}));

const panelStyle = computed(() => {
  // 面板始终居中显示
  return {};
});

// 拖动处理
const onTouchStart = (e: TouchEvent) => {
  if (isExpanded.value) return;

  const touch = e.touches[0];
  startTouch.value = { x: touch.clientX, y: touch.clientY };
  startPos.value = { ...position.value };
  hasMoved.value = false;
};

const onTouchMove = (e: TouchEvent) => {
  if (isExpanded.value) return;

  const touch = e.touches[0];
  const deltaX = startTouch.value.x - touch.clientX;
  const deltaY = touch.clientY - startTouch.value.y;

  if (Math.abs(deltaX) > moveThreshold || Math.abs(deltaY) > moveThreshold) {
    hasMoved.value = true;
    isDragging.value = true;
  }

  if (isDragging.value) {
    // 计算新位置（使用rpx单位，需要转换）
    const ratio = 750 / uni.getSystemInfoSync().windowWidth;
    position.value = {
      x: Math.max(20, Math.min(600, startPos.value.x + deltaX * ratio)),
      y: Math.max(100, Math.min(1200, startPos.value.y + deltaY * ratio))
    };
  }
};

const onTouchEnd = () => {
  isDragging.value = false;

  // 自动吸附到边缘
  const screenWidth = 750; // rpx
  if (position.value.x < screenWidth / 2 - 50) {
    position.value.x = screenWidth - 120;
  } else {
    position.value.x = 20;
  }
};

// 展开/收起
const toggleExpand = () => {
  if (hasMoved.value) {
    hasMoved.value = false;
    return;
  }
  isExpanded.value = !isExpanded.value;
};

// 类别选择
const toggleCategory = (value: string) => {
  const index = selectedCategories.value.indexOf(value);
  if (index > -1) {
    if (selectedCategories.value.length > 1) {
      selectedCategories.value = selectedCategories.value.filter(v => v !== value);
    }
  } else {
    selectedCategories.value = [...selectedCategories.value, value];
  }
};

// 区域选择
const selectRegion = (region: string) => {
  selectedRegion.value = selectedRegion.value === region ? '' : region;
  if (selectedRegion.value) {
    customRegion.value = '';
  }
};

const onCustomRegionInput = () => {
  if (customRegion.value) {
    selectedRegion.value = '';
  }
};

// 品牌选择
const selectBrand = (brand: string) => {
  selectedBrand.value = selectedBrand.value === brand ? '' : brand;
  if (selectedBrand.value) {
    customBrand.value = '';
  }
};

const onCustomBrandInput = () => {
  if (customBrand.value) {
    selectedBrand.value = '';
  }
};

// 重置偏好
const resetPreferences = () => {
  selectedCategories.value = props.categories.map(c => c.value);
  selectedRegion.value = '';
  selectedBrand.value = '';
  customRegion.value = '';
  customBrand.value = '';
};

// 确认偏好
const confirmPreferences = () => {
  const region = customRegion.value.trim() || selectedRegion.value;
  const brand = customBrand.value.trim() || selectedBrand.value;

  emit('confirm', {
    categories: selectedCategories.value,
    region,
    brand
  });

  isExpanded.value = false;
  uni.showToast({ title: '偏好已更新', icon: 'success' });
};

// 监听初始值变化
watch(() => props.initialCategories, (val) => {
  if (val) selectedCategories.value = val;
});

watch(() => props.initialRegion, (val) => {
  if (val) selectedRegion.value = val;
});

watch(() => props.initialBrand, (val) => {
  if (val) selectedBrand.value = val;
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

.floating-bubble-wrapper {
  position: fixed;
  z-index: 999;
  pointer-events: none;
}

/* 遮罩层 */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  pointer-events: auto;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 悬浮球 */
.floating-bubble {
  position: fixed;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  box-shadow:
    0 8rpx 24rpx rgba(255, 217, 61, 0.4),
    0 4rpx 12rpx rgba(255, 157, 35, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  z-index: 1001;
  border: 4rpx solid #fff;

  &:active:not(.expanded) {
    transform: scale(0.95);
  }

  &.dragging {
    transform: scale(1.1);
    box-shadow:
      0 12rpx 32rpx rgba(255, 217, 61, 0.5),
      0 6rpx 16rpx rgba(255, 157, 35, 0.3);
  }

  &.expanded {
    width: 80rpx;
    height: 80rpx;
    background: linear-gradient(135deg, $lulu-yellow-light 0%, $lulu-yellow 100%);
  }
}

.bubble-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}

.bubble-icon {
  font-size: 32rpx;
}

.bubble-text {
  font-size: 20rpx;
  color: #fff;
  font-weight: 700;
  text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.1);
}

.bubble-pulse {
  position: absolute;
  inset: -4rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 217, 61, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.15);
    opacity: 0;
  }
}

/* 偏好面板 */
.preference-panel {
  position: fixed;
  left: 32rpx;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.98);
  border-radius: 32rpx;
  padding: 40rpx 32rpx;
  box-shadow:
    0 20rpx 60rpx rgba(255, 157, 35, 0.15),
    0 0 0 2rpx rgba(255, 217, 61, 0.3);
  pointer-events: auto;
  max-height: 80vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
  z-index: 1000;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(-45%);
  }
  to {
    opacity: 1;
    transform: translateY(-50%);
  }
}

.panel-header {
  text-align: center;
  margin-bottom: 32rpx;
}

.panel-title {
  font-size: 36rpx;
  font-weight: 800;
  color: $text-dark;
  display: block;
}

.panel-subtitle {
  font-size: 24rpx;
  color: $text-light;
  margin-top: 8rpx;
  display: block;
}

/* 分区 */
.section {
  margin-bottom: 28rpx;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  font-weight: 700;
  color: $text-dark;
  margin-bottom: 16rpx;

  .label-icon {
    font-size: 28rpx;
  }
}

/* 标签组 */
.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tag-item {
  padding: 16rpx 28rpx;
  border-radius: 40rpx;
  background: #FFF9E6;
  color: $text-light;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8rpx;
  transition: all 0.2s ease;
  border: 2rpx solid transparent;

  &.active {
    background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
    color: #fff;
    box-shadow: 0 6rpx 16rpx rgba(255, 217, 61, 0.3);
  }

  &.small {
    padding: 12rpx 20rpx;
    font-size: 24rpx;
  }

  .tag-icon {
    font-size: 24rpx;
  }
}

/* 自定义输入 */
.custom-input {
  width: 100%;
  height: 80rpx;
  background: #FFF9E6;
  border: 2rpx solid $lulu-yellow-light;
  border-radius: 20rpx;
  padding: 0 24rpx;
  font-size: 26rpx;
  color: $text-dark;
  margin-top: 16rpx;
  box-sizing: border-box;

  &::placeholder {
    color: #D4C5B0;
  }

  &:focus {
    border-color: $lulu-yellow;
    background: #fff;
  }
}

/* 底部按钮 */
.panel-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 32rpx;
  padding-top: 24rpx;
  border-top: 2rpx solid $lulu-yellow-light;
}

.reset-btn,
.confirm-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 28rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  border: none;

  &::after {
    border: none;
  }
}

.reset-btn {
  background: #FFF9E6;
  color: $text-light;
}

.confirm-btn {
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  box-shadow: 0 8rpx 20rpx rgba(255, 217, 61, 0.3);
}
</style>
