<template>
  <view class="records-container bg-soft-pink">
    <view v-if="records.length === 0" class="empty-state">
      <van-empty description="暂无用餐记录" />
    </view>
    <view v-else class="record-list card">
      <van-cell-group>
        <van-cell
          v-for="(item, index) in records"
          :key="index"
          :title="item.title"
          :label="item.shop"
          :value="item.note || '无备注'"
        />
      </van-cell-group>
    </view>

    <view class="fab">
      <van-button type="primary" round icon="plus" @click="goToCreate">新增</van-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';

interface RecordItem {
  title: string;
  shop: string;
  note?: string;
  time?: number;
}

const records = ref<RecordItem[]>([]);

onShow(() => {
  const stored = uni.getStorageSync('records');
  if (stored) {
    records.value = JSON.parse(stored);
  } else {
    records.value = [];
  }
});

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/records/create' });
};
</script>

<style lang="scss" scoped>
.records-container {
  padding: 24rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

.empty-state {
  margin-top: 140rpx;
}

.record-list {
  padding: 12rpx 0;
}

.fab {
  position: fixed;
  right: 24rpx;
  bottom: 48rpx;
}
</style>
