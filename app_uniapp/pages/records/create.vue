<template>
  <view class="create-container bg-soft-pink">
    <view class="card form-card">
      <van-field v-model="form.title" label="餐名" placeholder="请输入餐名" border="false" />
      <van-field v-model="form.shop" label="店铺" placeholder="请输入店铺名" border="false" />
      <van-field
        v-model="form.note"
        type="textarea"
        autosize
        label="备注"
        placeholder="请输入备注"
        border="false"
      />
      <view class="submit-btn">
        <van-button type="primary" round block @click="submit">保存</van-button>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { reactive } from 'vue';

const form = reactive({
  title: '',
  shop: '',
  note: ''
});

const submit = () => {
  if (!form.title || !form.shop) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' });
    return;
  }

  const record = { ...form, time: Date.now() };
  const records = uni.getStorageSync('records') ? JSON.parse(uni.getStorageSync('records')) : [];
  records.unshift(record);
  uni.setStorageSync('records', JSON.stringify(records));

  uni.showToast({ title: '保存成功' });
  setTimeout(() => {
    uni.navigateBack();
  }, 800);
};
</script>

<style lang="scss" scoped>
.create-container {
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}

.form-card {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.submit-btn {
  margin-top: 24rpx;
}
</style>
