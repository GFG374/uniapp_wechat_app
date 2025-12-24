<template>
  <view class="shopping-cart-wrapper">
    <!-- 遮罩层 - 覆盖整个页面包括底部导航栏 -->
    <view v-if="isExpanded" class="overlay" @tap="toggleExpand"></view>

    <!-- 迷你购物车按钮 -->
    <view
      class="mini-cart"
      :class="{ active: items.length > 0, expanded: isExpanded }"
      @tap="toggleExpand"
      v-if="items.length > 0"
    >
      <view class="cart-icon-wrapper">
        <text class="cart-icon">🛒</text>
        <view class="cart-badge" v-if="totalCount > 0">{{ totalCount }}</view>
      </view>
      <view class="cart-info">
        <text class="cart-count">已选 {{ totalCount }} 项</text>
        <text class="cart-hint">{{ isExpanded ? '点击收起' : '点击查看' }}</text>
      </view>
      <view class="expand-icon">{{ isExpanded ? '▼' : '▲' }}</view>
    </view>

    <!-- 展开的购物车面板 -->
    <view class="cart-panel" :class="{ show: isExpanded }" v-if="isExpanded">
      <view class="panel-header">
        <view class="header-left">
          <text class="header-icon">🛒</text>
          <text class="header-title">已选菜品</text>
        </view>
        <view class="header-right">
          <button class="clear-btn" @tap.stop="clearAll">
            <text>🗑️</text>
            <text>清空</text>
          </button>
        </view>
      </view>

      <scroll-view class="panel-content" scroll-y>
        <view
          v-for="item in cartItems"
          :key="item.id"
          class="cart-item"
        >
          <view class="item-image" v-if="item.image">
            <image :src="item.image" mode="aspectFill" />
          </view>
          <view class="item-placeholder" v-else>
            <text>{{ getCategoryEmoji(item.category) }}</text>
          </view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <view class="item-tags">
              <text class="item-tag">{{ getCategoryLabel(item.category) }}</text>
              <text class="item-tag" v-if="item.brand">{{ item.brand }}</text>
            </view>
          </view>
          <!-- 数量控制 -->
          <view class="quantity-control">
            <view class="qty-btn minus" @tap.stop="decreaseQty(item.id)">
              <text>−</text>
            </view>
            <text class="qty-value">{{ item.quantity }}</text>
            <view class="qty-btn plus" @tap.stop="increaseQty(item.id)">
              <text>+</text>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="panel-footer">
        <button class="confirm-btn" @tap.stop="confirmSelection">
          <text class="btn-icon">✨</text>
          <text class="btn-text">确认选择 ({{ totalCount }})</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

interface CartItem {
  id: string;
  name: string;
  category: string;
  brand?: string;
  region?: string;
  image?: string;
}

interface CartItemWithQty extends CartItem {
  quantity: number;
}

const props = defineProps<{
  items: CartItem[];
}>();

const emit = defineEmits<{
  (e: 'remove', id: string): void;
  (e: 'clear'): void;
  (e: 'confirm'): void;
  (e: 'update:quantity', id: string, quantity: number): void;
}>();

const isExpanded = ref(false);

// 购物车商品（带数量）
const cartItems = ref<CartItemWithQty[]>([]);

// 监听 items 变化，初始化数量
watch(() => props.items, (newItems) => {
  // 保留已有商品的数量，新商品默认数量为1
  const existingMap = new Map(cartItems.value.map(item => [item.id, item.quantity]));
  cartItems.value = newItems.map(item => ({
    ...item,
    quantity: existingMap.get(item.id) || 1
  }));
}, { immediate: true, deep: true });

// 计算总数量
const totalCount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
});

// 切换展开状态
const toggleExpand = () => {
  if (props.items.length === 0) return;
  isExpanded.value = !isExpanded.value;
};

// 增加数量
const increaseQty = (id: string) => {
  const item = cartItems.value.find(i => i.id === id);
  if (item) {
    item.quantity++;
    emit('update:quantity', id, item.quantity);
  }
};

// 减少数量
const decreaseQty = (id: string) => {
  const item = cartItems.value.find(i => i.id === id);
  if (item) {
    if (item.quantity > 1) {
      item.quantity--;
      emit('update:quantity', id, item.quantity);
    } else {
      // 数量为1时，再减就移除
      emit('remove', id);
      if (cartItems.value.length <= 1) {
        isExpanded.value = false;
      }
    }
  }
};

// 清空全部
const clearAll = () => {
  emit('clear');
  isExpanded.value = false;
};

// 确认选择
const confirmSelection = () => {
  emit('confirm');
  isExpanded.value = false;
};

// 获取类别标签
const getCategoryLabel = (category: string) => {
  const labels: Record<string, string> = {
    main: '主食',
    milk_tea: '奶茶',
    snack: '小吃'
  };
  return labels[category] || category;
};

// 获取类别emoji
const getCategoryEmoji = (category: string) => {
  const emojis: Record<string, string> = {
    main: '🍚',
    milk_tea: '🧋',
    snack: '🍿'
  };
  return emojis[category] || '🍽️';
};
</script>

<style lang="scss" scoped>
.shopping-cart-wrapper {
  position: fixed;
  bottom: 180rpx;
  left: 0;
  right: 0;
  z-index: 1000;
  pointer-events: none;
}

/* 遮罩层 - 覆盖整个屏幕包括底部导航栏 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  pointer-events: auto;
  z-index: 999;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 迷你购物车 */
.mini-cart {
  position: absolute;
  bottom: 0;
  left: 32rpx;
  right: 32rpx;
  height: 110rpx;
  background: linear-gradient(135deg, #FFB8D6 0%, #FF8FB8 100%);
  border-radius: 55rpx;
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  box-shadow:
    0 8rpx 24rpx rgba(255, 143, 184, 0.4),
    0 4rpx 12rpx rgba(255, 111, 163, 0.2);
  pointer-events: auto;
  transition: all 0.3s ease;
  z-index: 1001;

  &.expanded {
    border-radius: 0 0 32rpx 32rpx;
    background: #fff;
    box-shadow: none;
  }
}

.cart-icon-wrapper {
  position: relative;
  margin-right: 16rpx;
}

.cart-icon {
  font-size: 44rpx;
}

.cart-badge {
  position: absolute;
  top: -8rpx;
  right: -12rpx;
  min-width: 36rpx;
  height: 36rpx;
  background: #FF5A5A;
  color: #fff;
  font-size: 22rpx;
  font-weight: 700;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.cart-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.cart-count {
  font-size: 30rpx;
  font-weight: 700;
  color: #fff;

  .mini-cart.expanded & {
    color: #4A3B45;
  }
}

.cart-hint {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.8);

  .mini-cart.expanded & {
    color: #9B8A94;
  }
}

.expand-icon {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);

  .mini-cart.expanded & {
    color: #9B8A94;
  }
}

/* 购物车面板 */
.cart-panel {
  position: absolute;
  bottom: 110rpx;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.1);
  pointer-events: auto;
  transform: translateY(100%);
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 1001;

  &.show {
    transform: translateY(0);
    opacity: 1;
  }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;
  border-bottom: 2rpx solid #FFE4EC;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.header-icon {
  font-size: 32rpx;
}

.header-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #4A3B45;
}

.clear-btn {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 12rpx 20rpx;
  background: #FFF5F8;
  border: none;
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #9B8A94;

  &::after {
    border: none;
  }
}

.panel-content {
  max-height: 400rpx;
  padding: 16rpx 32rpx;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #FFE4EC;

  &:last-child {
    border-bottom: none;
  }
}

.item-image,
.item-placeholder {
  width: 90rpx;
  height: 90rpx;
  border-radius: 16rpx;
  overflow: hidden;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.item-image image {
  width: 100%;
  height: 100%;
}

.item-placeholder {
  background: linear-gradient(135deg, #FFF5F8 0%, #FFE4EC 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #4A3B45;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-tags {
  display: flex;
  gap: 8rpx;
  margin-top: 8rpx;
}

.item-tag {
  padding: 4rpx 12rpx;
  background: #FFF5F8;
  color: #9B8A94;
  font-size: 20rpx;
  border-radius: 10rpx;
}

/* 数量控制 */
.quantity-control {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-shrink: 0;
}

.qty-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 500;

  &.minus {
    background: #FFF5F8;
    color: #9B8A94;

    &:active {
      background: #FFE4EC;
    }
  }

  &.plus {
    background: linear-gradient(135deg, #FFB8D6 0%, #FF8FB8 100%);
    color: #fff;

    &:active {
      transform: scale(0.95);
    }
  }
}

.qty-value {
  min-width: 40rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: 700;
  color: #4A3B45;
}

.panel-footer {
  padding: 20rpx 32rpx 32rpx;
  border-top: 2rpx solid #FFE4EC;
}

.confirm-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #FFB8D6 0%, #FF8FB8 100%);
  border: none;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  box-shadow: 0 8rpx 24rpx rgba(255, 143, 184, 0.3);

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.98);
  }
}

.btn-icon {
  font-size: 32rpx;
}

.btn-text {
  font-size: 30rpx;
  font-weight: 700;
  color: #fff;
}
</style>
