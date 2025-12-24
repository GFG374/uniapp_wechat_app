<template>
  <view class="login-page">
    <!-- 装饰背景元素 -->
    <view class="bg-decoration">
      <view class="floating-star star-1">✨</view>
      <view class="floating-star star-2">⭐</view>
      <view class="floating-star star-3">✦</view>
      <view class="cloud cloud-1"></view>
      <view class="cloud cloud-2"></view>
    </view>

    <!-- 顶部波浪装饰 -->
    <view class="wave-top"></view>

    <!-- 主卡片 -->
    <view class="card">
      <!-- 可爱的标签 -->
      <view class="cute-badge">
        <text class="badge-icon">🌟</text>
        <text>噜噜来啦</text>
      </view>

      <!-- GIF图片区域 - 噜噜 -->
      <view class="hero-wrapper">
        <view class="hero-glow"></view>
        <image class="hero" src="/static/login_lulu.gif" mode="aspectFit" />
        <view class="hero-sparkle sparkle-1">✦</view>
        <view class="hero-sparkle sparkle-2">✦</view>
      </view>

      <!-- 标题区域 -->
      <view class="title-area">
        <view class="title">小敏大人今天吃什么呀~</view>
        <view class="subtitle">宝宝快来看看今天吃什么！</view>
      </view>

      <!-- 可爱的分割线 -->
      <view class="cute-divider">
        <view class="divider-line"></view>
        <view class="divider-icon">🍳</view>
        <view class="divider-line"></view>
      </view>

      <!-- 登录按钮 -->
      <view class="login-btn-wrapper">
        <button
          class="login-btn"
          :class="{ loading: loading }"
          @tap="handleLogin"
          :disabled="loading"
        >
          <view class="btn-content">
            <text v-if="!loading" class="btn-icon">🎉</text>
            <text v-if="loading" class="loading-spinner">⏳</text>
            <text class="btn-text">{{ loading ? '登录中...' : '微信一键登录' }}</text>
          </view>
        </button>
        <view class="btn-shadow"></view>
      </view>
    </view>

    <!-- 底部波浪装饰 -->
    <view class="wave-bottom"></view>
  </view>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { api } from '@/services/api';

const loading = ref(false);

type WxProfile = {
  nickname: string;
  avatarUrl: string;
};

const getWxProfile = () =>
  new Promise<WxProfile>((resolve, reject) => {
    uni.getUserProfile({
      desc: '用于同步微信头像和昵称',
      success: (res: UniNamespace.GetUserProfileSuccess) => {
        const nickname = res?.userInfo?.nickName;
        const avatarUrl = res?.userInfo?.avatarUrl;
        if (!nickname || !avatarUrl) {
          reject({ code: 'PROFILE_INVALID' });
          return;
        }
        resolve({ nickname, avatarUrl });
      },
      fail: (err) => reject({ code: 'PROFILE_DENIED', error: err })
    });
  });

const getWxCode = () =>
  new Promise<UniNamespace.LoginRes>((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: resolve,
      fail: reject
    });
  });

const handleLogin = async () => {
  if (loading.value) return;
  loading.value = true;
  uni.showLoading({ title: '登录中...', mask: true });

  try {
    const profile = await getWxProfile();
    const loginRes = await getWxCode();
    if (!loginRes.code) {
      uni.showToast({ title: '无法获取登录凭证，请重试', icon: 'none' });
      return;
    }

    const res: any = await api.wxLogin(loginRes.code, profile);

    if (res?.ok && res.token) {
      uni.setStorageSync('token', res.token);
      uni.setStorageSync('profile', {
        nickname: res?.nickname || profile.nickname,
        avatarUrl: res?.avatarUrl || profile.avatarUrl
      });
      uni.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        uni.switchTab({ url: '/pages/blindbox/index' });
      }, 800);
    } else {
      uni.showToast({ title: res?.message || '登录失败，请稍后重试', icon: 'none' });
    }
  } catch (err: any) {
    if (err?.code === 'PROFILE_DENIED') {
      uni.showToast({ title: '需要授权头像和昵称才能登录', icon: 'none' });
      return;
    }
    if (err?.code === 'PROFILE_INVALID') {
      uni.showToast({ title: '未获取到有效的头像或昵称', icon: 'none' });
      return;
    }
    console.error('wechat login error:', err);
    uni.showToast({ title: '微信登录失败，请检查网络后重试', icon: 'none' });
  } finally {
    uni.hideLoading();
    loading.value = false;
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

.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E6 0%, #FFF5D6 30%, #FFFBF0 60%, #FFFEFA 100%);
  padding: 40rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* 背景装饰容器 */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

/* 漂浮的星星 */
.floating-star {
  position: absolute;
  font-size: 32rpx;
  animation: twinkleStar 2s ease-in-out infinite;
}

.star-1 {
  top: 12%;
  left: 10%;
  animation-delay: 0s;
  font-size: 36rpx;
}

.star-2 {
  top: 20%;
  right: 15%;
  animation-delay: 0.7s;
  font-size: 28rpx;
}

.star-3 {
  bottom: 25%;
  left: 8%;
  animation-delay: 1.4s;
  font-size: 24rpx;
}

@keyframes twinkleStar {
  0%, 100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.3);
  }
}

/* 云朵装饰 */
.cloud {
  position: absolute;
  width: 180rpx;
  height: 70rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 100rpx;
  animation: floatCloud 8s ease-in-out infinite;

  &::before,
  &::after {
    content: '';
    position: absolute;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 50%;
  }

  &::before {
    width: 90rpx;
    height: 90rpx;
    top: -35rpx;
    left: 25rpx;
  }

  &::after {
    width: 70rpx;
    height: 70rpx;
    top: -25rpx;
    right: 35rpx;
  }
}

.cloud-1 {
  top: 10%;
  left: -30rpx;
  opacity: 0.7;
}

.cloud-2 {
  bottom: 18%;
  right: -50rpx;
  opacity: 0.6;
  animation-delay: 3s;
  transform: scale(0.75);
}

@keyframes floatCloud {
  0%, 100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(25rpx);
  }
}

/* 波浪装饰 */
.wave-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 200rpx;
  background: linear-gradient(135deg, $lulu-yellow-light 0%, $lulu-yellow 50%, $lulu-orange 100%);
  clip-path: ellipse(70% 100% at 50% 0%);
  opacity: 0.4;
}

.wave-bottom {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 180rpx;
  background: linear-gradient(135deg, $lulu-blue-light 0%, $lulu-blue 100%);
  clip-path: ellipse(80% 100% at 50% 100%);
  opacity: 0.3;
}

/* 主卡片 */
.card {
  width: 100%;
  max-width: 650rpx;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 40rpx;
  box-shadow:
    0 20rpx 60rpx rgba(255, 217, 61, 0.25),
    0 8rpx 20rpx rgba(255, 157, 35, 0.15),
    inset 0 2rpx 0 rgba(255, 255, 255, 0.8);
  padding: 56rpx 40rpx 48rpx;
  text-align: center;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28rpx;
  backdrop-filter: blur(20rpx);
  border: 2rpx solid rgba(255, 217, 61, 0.4);
}

/* 可爱的标签 */
.cute-badge {
  position: absolute;
  top: -20rpx;
  right: 40rpx;
  padding: 16rpx 28rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  border-radius: 30rpx;
  font-size: 24rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 217, 61, 0.5);
  animation: badgePop 0.5s ease-out;

  .badge-icon {
    font-size: 28rpx;
  }
}

@keyframes badgePop {
  0% {
    transform: scale(0) rotate(-10deg);
  }
  70% {
    transform: scale(1.1) rotate(3deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
  }
}

/* GIF图片区域 - 噜噜 */
.hero-wrapper {
  position: relative;
  margin-top: 16rpx;
}

.hero-glow {
  position: absolute;
  inset: -30rpx;
  background: radial-gradient(circle, rgba(255, 217, 61, 0.4) 0%, transparent 70%);
  border-radius: 50%;
  animation: glowPulse 3s ease-in-out infinite;
}

@keyframes glowPulse {
  0%, 100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.08);
  }
}

.hero {
  width: 320rpx;
  height: 320rpx;
  border-radius: 50%;
  object-fit: cover;
  box-shadow:
    0 16rpx 40rpx rgba(255, 217, 61, 0.35),
    0 4rpx 12rpx rgba(255, 157, 35, 0.25);
  background: linear-gradient(135deg, #FFF9E6 0%, #FFF5D6 100%);
  border: 6rpx solid rgba(255, 217, 61, 0.6);
  position: relative;
  z-index: 1;
}

.hero-sparkle {
  position: absolute;
  font-size: 32rpx;
  color: $lulu-yellow;
  animation: sparkle 1.5s ease-in-out infinite;
  z-index: 2;
}

.sparkle-1 {
  top: 10rpx;
  right: 10rpx;
  animation-delay: 0s;
}

.sparkle-2 {
  bottom: 20rpx;
  left: 10rpx;
  animation-delay: 0.7s;
}

@keyframes sparkle {
  0%, 100% {
    opacity: 0.3;
    transform: scale(0.8) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.3) rotate(180deg);
  }
}

/* 标题区域 */
.title-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.title {
  font-size: 40rpx;
  font-weight: 800;
  color: $text-dark;
  text-align: center;
  text-shadow: 0 2rpx 4rpx rgba(255, 217, 61, 0.3);
}

.subtitle {
  font-size: 26rpx;
  color: $text-light;
  line-height: 1.6;
  text-align: center;
  letter-spacing: 1rpx;
}

/* 可爱的分割线 */
.cute-divider {
  display: flex;
  align-items: center;
  gap: 16rpx;
  width: 80%;
  margin: 8rpx 0;
}

.divider-line {
  flex: 1;
  height: 2rpx;
  background: linear-gradient(90deg, transparent 0%, $lulu-yellow 50%, transparent 100%);
}

.divider-icon {
  font-size: 32rpx;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8rpx);
  }
}

/* 登录按钮区域 */
.login-btn-wrapper {
  position: relative;
  width: 85%;
  margin-top: 8rpx;
}

.login-btn {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-yellow-dark 50%, $lulu-orange 100%);
  border: none;
  border-radius: 50rpx;
  position: relative;
  z-index: 1;
  transition: all 0.3s ease;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.5);

  &::after {
    border: none;
  }

  &:active {
    transform: translateY(4rpx);
    box-shadow: 0 4rpx 12rpx rgba(255, 217, 61, 0.4);
  }

  &.loading {
    background: linear-gradient(135deg, $lulu-yellow-light 0%, $lulu-yellow 100%);
  }

  &[disabled] {
    opacity: 0.8;
  }
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  height: 100%;
}

.btn-icon {
  font-size: 36rpx;
  animation: bounce 1.5s ease-in-out infinite;
}

.loading-spinner {
  font-size: 32rpx;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.btn-text {
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2rpx;
  text-shadow: 0 2rpx 4rpx rgba(200, 150, 50, 0.4);
}

.btn-shadow {
  position: absolute;
  bottom: -8rpx;
  left: 10%;
  right: 10%;
  height: 20rpx;
  background: radial-gradient(ellipse at center, rgba(255, 217, 61, 0.4) 0%, transparent 70%);
  border-radius: 50%;
  z-index: 0;
}
</style>
