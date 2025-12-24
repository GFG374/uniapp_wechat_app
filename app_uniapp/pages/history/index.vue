<template>
  <view class="history-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle circle-1"></view>
      <view class="bg-circle circle-2"></view>
    </view>

    <!-- 顶部标题 -->
    <view class="header">
      <view class="title-row">
        <text class="title-icon">📝</text>
        <text class="title">用餐历史</text>
      </view>
      <text class="subtitle">记录每一次的美食选择~</text>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-section">
      <view class="stat-card">
        <text class="stat-icon">🍚</text>
        <view class="stat-info">
          <text class="stat-value">{{ stats.main }}</text>
          <text class="stat-label">主食</text>
        </view>
      </view>
      <view class="stat-card">
        <text class="stat-icon">🧋</text>
        <view class="stat-info">
          <text class="stat-value">{{ stats.milk_tea }}</text>
          <text class="stat-label">奶茶</text>
        </view>
      </view>
      <view class="stat-card">
        <text class="stat-icon">🍿</text>
        <view class="stat-info">
          <text class="stat-value">{{ stats.snack }}</text>
          <text class="stat-label">小吃</text>
        </view>
      </view>
    </view>

    <!-- 时间线列表 -->
    <scroll-view class="timeline-section" scroll-y>
      <view class="timeline">
        <view
          v-for="(record, index) in records"
          :key="record.id"
          class="timeline-item"
          :class="{ first: index === 0 }"
        >
          <!-- 时间线装饰 -->
          <view class="timeline-dot">
            <view class="dot-inner">{{ getCategoryEmoji(record.category) }}</view>
          </view>
          <view class="timeline-line" v-if="index < records.length - 1"></view>

          <!-- 记录卡片 -->
          <view class="record-card">
            <view class="record-date">
              <text class="date-day">{{ formatDay(record.date) }}</text>
              <text class="date-month">{{ formatMonth(record.date) }}</text>
            </view>

            <view class="record-content">
              <view class="record-header">
                <text class="record-title">{{ record.title }}</text>
                <view class="mood-badge" v-if="record.mood">
                  {{ getMoodEmoji(record.mood) }}
                </view>
              </view>

              <view class="record-meta">
                <text class="meta-item location">📍 {{ record.region }}</text>
                <text class="meta-item brand" v-if="record.brand">{{ record.brand }}</text>
              </view>

              <view class="record-tags">
                <view class="tag" :class="record.category">
                  {{ categoryLabel(record.category) }}
                </view>
              </view>
            </view>

            <!-- 删除按钮 -->
            <view class="record-delete" @tap="confirmDelete(record, index)">
              <text>🗑️</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="records.length === 0" class="empty-state">
        <text class="empty-icon">📭</text>
        <text class="empty-text">还没有记录</text>
        <text class="empty-hint">去盲盒页面抽取美食吧~</text>
        <button class="empty-btn" @tap="goToBlindbox">
          <text>🎁</text>
          <text>去抽盲盒</text>
        </button>
      </view>

      <!-- 底部提示 -->
      <view v-if="records.length > 0" class="bottom-hint">
        <text class="hint-line"></text>
        <text class="hint-text">已经到底啦~</text>
        <text class="hint-line"></text>
      </view>
    </scroll-view>

    <!-- 底部导航栏 -->
    <TabBar :current="2" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import TabBar from '@/components/TabBar.vue';
import { categories, getHistory, deleteHistory, type MealRecord } from '@/services/dataService';

// 使用响应式引用
const records = ref<MealRecord[]>([]);
const isLoading = ref(false);

// 加载历史记录
const loadHistory = async () => {
  isLoading.value = true;
  try {
    records.value = await getHistory();
  } catch (error) {
    console.error('加载历史记录失败:', error);
  } finally {
    isLoading.value = false;
  }
};

// 初始化
onMounted(() => {
  loadHistory();
});

// 统计数据
const stats = computed(() => {
  const result = { main: 0, milk_tea: 0, snack: 0 };
  records.value.forEach(r => {
    if (r.category in result) {
      result[r.category as keyof typeof result]++;
    }
  });
  return result;
});

// 获取类别标签
const categoryLabel = (c: string) => {
  const labels: Record<string, string> = {
    main: '主食',
    milk_tea: '奶茶',
    snack: '小吃'
  };
  return labels[c] || c;
};

// 获取类别emoji
const getCategoryEmoji = (c: string) => {
  const emojis: Record<string, string> = {
    main: '🍚',
    milk_tea: '🧋',
    snack: '🍿'
  };
  return emojis[c] || '🍽️';
};

// 获取心情emoji
const getMoodEmoji = (mood: string) => {
  const moods: Record<string, string> = {
    '开心': '😊',
    '想你': '💕',
    '困困': '😴'
  };
  return moods[mood] || '🙂';
};

// 格式化日期
const formatDay = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.getDate().toString().padStart(2, '0');
};

const formatMonth = (dateStr: string) => {
  const date = new Date(dateStr);
  const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  return months[date.getMonth()];
};

// 确认删除
const confirmDelete = async (record: MealRecord, index: number) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除「${record.title}」的记录吗？`,
    confirmColor: '#FF9D23',
    success: async (res) => {
      if (res.confirm) {
        const success = await deleteHistory(record.id);
        if (success) {
          records.value.splice(index, 1);
          uni.showToast({ title: '已删除', icon: 'success' });
        } else {
          uni.showToast({ title: '删除失败', icon: 'none' });
        }
      }
    }
  });
};

// 跳转到盲盒页
const goToBlindbox = () => {
  uni.switchTab({ url: '/pages/blindbox/index' });
};

// 页面显示时刷新数据
onShow(() => {
  // 刷新记录列表
  loadHistory();

  // 更新tabbar
  const tabBar = typeof getTabBar === 'function' ? getTabBar() : null;
  if (tabBar && typeof tabBar.setSelected === 'function') {
    tabBar.setSelected(2);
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

.history-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E6 0%, #FFF5D6 50%, #FFFBF0 100%);
  padding-bottom: 180rpx;
  position: relative;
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
  opacity: 0.3;
}

.circle-1 {
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, $lulu-yellow-light 0%, transparent 70%);
  top: -80rpx;
  left: -60rpx;
}

.circle-2 {
  width: 250rpx;
  height: 250rpx;
  background: radial-gradient(circle, $lulu-yellow 0%, transparent 70%);
  top: 400rpx;
  right: -80rpx;
}

/* 顶部标题 */
.header {
  padding: 40rpx 32rpx 24rpx;
  position: relative;
  z-index: 1;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.title-icon {
  font-size: 40rpx;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6rpx); }
}

.title {
  font-size: 40rpx;
  font-weight: 800;
  color: $text-dark;
  text-shadow: 0 2rpx 4rpx rgba(255, 217, 61, 0.3);
}

.subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: $text-light;
}

/* 统计卡片 */
.stats-section {
  display: flex;
  gap: 20rpx;
  padding: 0 32rpx;
  margin-bottom: 32rpx;
  position: relative;
  z-index: 1;
}

.stat-card {
  flex: 1;
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx 20rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.15);
  border: 1rpx solid rgba(255, 217, 61, 0.2);
}

.stat-icon {
  font-size: 40rpx;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 800;
  color: $lulu-orange;
}

.stat-label {
  font-size: 22rpx;
  color: $text-light;
}

/* 时间线区域 */
.timeline-section {
  height: calc(100vh - 380rpx);
  padding: 0 32rpx;
  position: relative;
  z-index: 1;
}

.timeline {
  position: relative;
  padding-left: 80rpx;
}

.timeline-item {
  position: relative;
  margin-bottom: 32rpx;

  &.first .record-card {
    border: 3rpx solid $lulu-yellow;
    background: linear-gradient(135deg, #fff 0%, #FFF9E6 100%);
    box-shadow: 0 8rpx 20rpx rgba(255, 217, 61, 0.25);
  }
}

/* 时间线装饰 */
.timeline-dot {
  position: absolute;
  left: -80rpx;
  top: 24rpx;
  width: 56rpx;
  height: 56rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(255, 157, 35, 0.3);
  z-index: 2;
  border: 4rpx solid #fff;
}

.dot-inner {
  font-size: 28rpx;
}

.timeline-line {
  position: absolute;
  left: -52rpx;
  top: 80rpx;
  width: 4rpx;
  height: calc(100% + 32rpx);
  background: linear-gradient(180deg, $lulu-yellow-light 0%, #FFF5D6 100%);
  z-index: 1;
}

/* 记录卡片 */
.record-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx;
  display: flex;
  gap: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(255, 217, 61, 0.1);
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.98);
  }
}

.record-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 70rpx;
}

.date-day {
  font-size: 40rpx;
  font-weight: 800;
  color: $lulu-orange;
}

.date-month {
  font-size: 20rpx;
  color: $text-light;
}

.record-content {
  flex: 1;
  min-width: 0;
}

.record-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 10rpx;
}

.record-title {
  font-size: 32rpx;
  font-weight: 700;
  color: $text-dark;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mood-badge {
  font-size: 24rpx;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.meta-item {
  font-size: 24rpx;
  color: $text-light;
}

.record-tags {
  display: flex;
  gap: 8rpx;
}

.tag {
  padding: 6rpx 16rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 500;

  &.main {
    background: #FFF0E8;
    color: #E89B6C;
  }

  &.milk_tea {
    background: #E8F4E8;
    color: #6CB86C;
  }

  &.snack {
    background: #FFF5E8;
    color: #D4A24E;
  }
}

.record-delete {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  font-size: 24rpx;
  opacity: 0.6;
  color: $text-light;

  &:active {
    opacity: 1;
    transform: scale(1.1);
    color: #FF5A5A;
  }
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 32rpx;
  font-weight: 600;
  color: $text-dark;
}

.empty-hint {
  font-size: 26rpx;
  color: $text-light;
  margin-top: 12rpx;
}

.empty-btn {
  margin-top: 40rpx;
  padding: 20rpx 48rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  border: none;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.3);

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.95);
  }
}

/* 底部提示 */
.bottom-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  padding: 40rpx 0;
}

.hint-line {
  width: 60rpx;
  height: 2rpx;
  background: linear-gradient(90deg, transparent 0%, $lulu-yellow-light 50%, transparent 100%);
}

.hint-text {
  font-size: 24rpx;
  color: #C9B8C0;
}
</style>
