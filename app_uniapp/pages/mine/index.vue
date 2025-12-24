<template>
  <view class="mine-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle circle-1"></view>
      <view class="bg-circle circle-2"></view>
    </view>

    <!-- 顶部个人信息卡片 -->
    <view class="profile-section">
      <view class="profile-card">
        <view class="avatar-wrapper">
          <view class="avatar">
            <image v-if="profile.avatarUrl" class="avatar-image" :src="profile.avatarUrl" mode="aspectFill" />
            <text v-else class="avatar-text">{{ avatarText }}</text>
          </view>
          <view class="avatar-badge">💕</view>
        </view>
        <view class="profile-info">
          <text class="nickname">{{ profile.nickname || '微信用户' }}</text>
          <text class="slogan">今天也要吃得开心~</text>
        </view>
      </view>
    </view>

    <!-- 统计数据 -->
    <view class="stats-section">
      <view class="stat-item">
        <text class="stat-icon">🍽️</text>
        <text class="stat-value">{{ stats.foods }}</text>
        <text class="stat-label">菜品收藏</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-icon">📝</text>
        <text class="stat-value">{{ stats.records }}</text>
        <text class="stat-label">用餐记录</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-icon">🎯</text>
        <text class="stat-value">{{ stats.tags }}</text>
        <text class="stat-label">偏好标签</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-title">
        <text class="title-icon">✨</text>
        <text>快捷入口</text>
      </view>

      <view class="menu-grid">
        <view class="menu-card" @tap="goTo('blindbox')">
          <view class="menu-icon">🎁</view>
          <text class="menu-text">抽盲盒</text>
          <text class="menu-desc">随机选择美食</text>
        </view>
        <view class="menu-card" @tap="goTo('foods')">
          <view class="menu-icon">📒</view>
          <text class="menu-text">菜品库</text>
          <text class="menu-desc">管理收藏菜品</text>
        </view>
        <view class="menu-card" @tap="goTo('history')">
          <view class="menu-icon">🕐</view>
          <text class="menu-text">历史记录</text>
          <text class="menu-desc">查看用餐历史</text>
        </view>
        <view class="menu-card" @tap="showAbout">
          <view class="menu-icon">💌</view>
          <text class="menu-text">关于</text>
          <text class="menu-desc">专属小助手</text>
        </view>
      </view>
    </view>

    <!-- 底部装饰 -->
    <view class="footer-decoration">
      <text class="footer-heart">💕</text>
      <text class="footer-text">专属于小敏大人的美食小助手</text>
    </view>

    <!-- 底部导航栏 -->
    <TabBar :current="3" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import TabBar from '@/components/TabBar.vue';
import { api } from '@/services/api';
import { getAllFoods, getHistory } from '@/services/dataService';

// 统计数据
const stats = ref({
  foods: 0,
  records: 0,
  tags: 3
});

const profile = ref<{ nickname: string; avatarUrl: string }>({
  nickname: '微信用户',
  avatarUrl: ''
});

const avatarText = computed(() => {
  const name = profile.value.nickname?.trim();
  return name ? name.slice(0, 1) : '你';
});

const loadCachedProfile = () => {
  const cached = uni.getStorageSync('profile');
  if (cached && typeof cached === 'object') {
    profile.value = {
      nickname: cached.nickname || profile.value.nickname,
      avatarUrl: cached.avatarUrl || profile.value.avatarUrl
    };
  }
};

const updateProfile = async () => {
  loadCachedProfile();
  const token = uni.getStorageSync('token');
  if (!token) return;

  try {
    const res: any = await api.getProfile();
    if (res?.ok) {
      const nickname = res.nickname || profile.value.nickname;
      const avatarUrl = res.avatarUrl || profile.value.avatarUrl;
      profile.value = { nickname, avatarUrl };
      uni.setStorageSync('profile', { nickname, avatarUrl });
    }
  } catch (error) {
    console.error('更新用户信息失败:', error);
  }
};

// 计算统计数据
const updateStats = async () => {
  try {
    const [foods, history] = await Promise.all([
      getAllFoods(),
      getHistory()
    ]);
    stats.value.foods = foods.length;
    stats.value.records = history.length;
  } catch (error) {
    console.error('更新统计数据失败:', error);
  }
};

// 跳转页面
const goTo = (page: 'blindbox' | 'foods' | 'history') => {
  const routes: Record<string, string> = {
    blindbox: '/pages/blindbox/index',
    foods: '/pages/foods/index',
    history: '/pages/history/index'
  };
  uni.switchTab({ url: routes[page] });
};

// 显示关于信息
const showAbout = () => {
  uni.showModal({
    title: '💕 关于小助手',
    content: '这是专属于小敏大人的美食选择助手，帮小敏大人解决“今天吃什么”的世纪难题！\n\n用爱制作 💕',
    showCancel: false,
    confirmText: '知道啦',
    confirmColor: '#FF9D23'
  });
};

onMounted(() => {
  updateStats();
  updateProfile();
});

onShow(() => {
  updateStats();
  updateProfile();

  // 更新 tabBar 选中状态
  const tabBar = typeof getTabBar === 'function' ? getTabBar() : null;
  if (tabBar && typeof tabBar.setSelected === 'function') {
    tabBar.setSelected(3);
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

.mine-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E6 0%, #FFF5D6 50%, #FFFBF0 100%);
  padding: 40rpx 32rpx;
  padding-bottom: 200rpx;
  position: relative;
  overflow: hidden;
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
  top: -60rpx;
  right: -80rpx;
}

.circle-2 {
  width: 250rpx;
  height: 250rpx;
  background: radial-gradient(circle, $lulu-yellow 0%, transparent 70%);
  bottom: 300rpx;
  left: -60rpx;
}

/* 个人信息区域 */
.profile-section {
  position: relative;
  z-index: 1;
  margin-bottom: 32rpx;
}

.profile-card {
  background: #fff;
  border-radius: 32rpx;
  padding: 40rpx;
  display: flex;
  align-items: center;
  gap: 28rpx;
  box-shadow: 0 8rpx 32rpx rgba(255, 217, 61, 0.2);
  border: 2rpx solid rgba(255, 217, 61, 0.2);
}

.avatar-wrapper {
  position: relative;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.4);
  border: 4rpx solid #fff;
}

.avatar-image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.avatar-text {
  font-size: 48rpx;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.avatar-badge {
  position: absolute;
  bottom: -4rpx;
  right: -4rpx;
  font-size: 32rpx;
  filter: drop-shadow(0 2rpx 4rpx rgba(0, 0, 0, 0.1));
}

.profile-info {
  flex: 1;
}

.nickname {
  font-size: 40rpx;
  font-weight: 800;
  color: $text-dark;
  display: block;
}

.slogan {
  font-size: 26rpx;
  color: $text-light;
  margin-top: 8rpx;
  display: block;
}

/* 统计数据区域 */
.stats-section {
  background: #fff;
  border-radius: 28rpx;
  padding: 32rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-bottom: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(255, 217, 61, 0.15);
  position: relative;
  z-index: 1;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-icon {
  font-size: 36rpx;
}

.stat-value {
  font-size: 40rpx;
  font-weight: 800;
  color: $lulu-orange;
}

.stat-label {
  font-size: 22rpx;
  color: $text-light;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: linear-gradient(180deg, transparent 0%, $lulu-yellow-light 50%, transparent 100%);
}

/* 功能菜单区域 */
.menu-section {
  position: relative;
  z-index: 1;
}

.menu-title {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: $text-dark;
  margin-bottom: 20rpx;
  padding-left: 8rpx;

  .title-icon {
    font-size: 28rpx;
  }
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.menu-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 4rpx 16rpx rgba(255, 217, 61, 0.15);
  transition: all 0.3s ease;
  border: 1rpx solid transparent;

  &:active {
    transform: scale(0.95);
    box-shadow: 0 2rpx 8rpx rgba(255, 217, 61, 0.1);
    border-color: $lulu-yellow;
  }
}

.menu-icon {
  font-size: 48rpx;
  filter: drop-shadow(0 4rpx 8rpx rgba(255, 217, 61, 0.3));
}

.menu-text {
  font-size: 28rpx;
  font-weight: 700;
  color: $text-dark;
}

.menu-desc {
  font-size: 22rpx;
  color: $text-light;
}

/* 底部装饰 */
.footer-decoration {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  margin-top: 48rpx;
  position: relative;
  z-index: 1;
}

.footer-heart {
  font-size: 32rpx;
  animation: heartbeat 1.5s ease-in-out infinite;
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.footer-text {
  font-size: 24rpx;
  color: #D4C5B0;
}
</style>
