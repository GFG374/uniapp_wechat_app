<template>
  <view class="foods-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle circle-1"></view>
      <view class="bg-circle circle-2"></view>
    </view>

    <!-- 顶部标题 -->
    <view class="header">
      <view class="title-row">
        <text class="title-icon">🍽️</text>
        <text class="title">菜品库</text>
      </view>
      <text class="subtitle">把喜欢的都收进来吧~</text>
    </view>

    <!-- 内容区域 -->
    <view class="main-content">
      <!-- 左侧分类导航 -->
      <scroll-view class="category-nav" scroll-y>
        <view
          v-for="cat in categoriesWithIcon"
          :key="cat.value"
          class="category-item"
          :class="{ active: currentCategory === cat.value }"
          @tap="switchCategory(cat.value)"
        >
          <text class="category-icon">{{ cat.icon }}</text>
          <text class="category-name">{{ cat.label }}</text>
          <view class="category-count">{{ getCategoryCount(cat.value) }}</view>
        </view>
      </scroll-view>

      <!-- 右侧菜品列表 -->
      <scroll-view class="food-list" scroll-y>
        <view class="list-header">
          <view class="header-info">
            <text class="header-title">{{ currentCategoryLabel }}</text>
            <text class="header-count">共{{ foodsForCurrent.length }} 项</text>
          </view>
        </view>

        <!-- 菜品卡片 -->
        <view v-if="foodsForCurrent.length" class="food-grid">
          <view
            v-for="food in foodsForCurrent"
            :key="food.id"
            class="food-card"
            :class="{ selected: isSelected(food.id) }"
            @tap="toggleSelect(food)"
          >
            <!-- 图片区域 -->
            <view class="food-image" v-if="food.image">
              <image :src="food.image" mode="aspectFill" />
              <view class="image-overlay" v-if="isSelected(food.id)">
                <text class="check-icon">✓</text>
              </view>
            </view>
            <view class="food-placeholder" v-else>
              <text class="placeholder-emoji">{{ getCategoryEmoji(food.category) }}</text>
              <view class="image-overlay" v-if="isSelected(food.id)">
                <text class="check-icon">✓</text>
              </view>
            </view>

            <!-- 信息区域 -->
            <view class="food-info">
              <text class="food-name">{{ food.name }}</text>
              <view class="food-meta">
                <text class="food-region" v-if="food.region">📍 {{ food.region }}</text>
                <text class="food-brand" v-if="food.brand">{{ food.brand }}</text>
              </view>
            </view>

            <!-- 操作按钮 -->
            <view class="food-actions">
              <view class="action-btn edit" @tap.stop="openEditOverlay(food)">
                <text>✏️</text>
              </view>
              <view class="action-btn delete" @tap.stop="confirmDelete(food)">
                <text>🗑️</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 空状态 -->
        <view v-else class="empty-state">
          <text class="empty-icon">🍃</text>
          <text class="empty-text">这里空空的</text>
          <text class="empty-hint">点击下方按钮添加美食吧~</text>
        </view>
      </scroll-view>
    </view>

    <!-- 右侧快捷导航 -->
    <view class="quick-nav">
      <view
        v-for="cat in categoriesWithIcon"
        :key="cat.value + '-quick'"
        class="quick-nav-item"
        :class="{ active: currentCategory === cat.value }"
        @tap="switchCategory(cat.value)"
      >
        {{ cat.icon }}
      </view>
    </view>

    <!-- 添加按钮 -->
    <view class="add-btn" @tap="openAddOverlay">
      <text class="add-icon">+</text>
    </view>

    <!-- 购物车 -->
    <ShoppingCart
      :items="selectedItems"
      @remove="removeFromCart"
      @clear="clearCart"
      @confirm="confirmCart"
    />

    <!-- 添加/编辑弹窗 -->
    <view class="overlay-mask" v-if="showOverlay" @tap="closeOverlay"></view>
    <view class="add-overlay" :class="{ show: showOverlay }">
      <view class="overlay-header">
        <text class="overlay-title">{{ isEditing ? '编辑菜品' : '新增菜品' }}</text>
        <view class="close-btn" @tap="closeOverlay">x</view>
      </view>

      <scroll-view class="overlay-content" scroll-y>
        <!-- 菜品图片 -->
        <view class="form-section">
          <view class="section-label">
            <text class="label-icon">📷</text>
            <text>菜品图片</text>
          </view>
          <view class="image-upload" @tap="chooseImage">
            <image v-if="form.image" :src="form.image" mode="aspectFill" class="preview-image" />
            <view v-else class="upload-placeholder">
              <text class="upload-icon">+</text>
              <text class="upload-text">上传图片</text>
            </view>
            <view v-if="isUploading" class="upload-loading">
              <text>上传中...</text>
            </view>
          </view>
        </view>

        <!-- 菜品名称 -->
        <view class="form-section">
          <view class="section-label">
            <text class="label-icon">📝</text>
            <text>菜品名称</text>
            <text class="required">*</text>
          </view>
          <input
            class="form-input"
            v-model="form.name"
            placeholder="请输入菜品名称"
            maxlength="20"
          />
        </view>

        <!-- 菜品分类 -->
        <view class="form-section">
          <view class="section-label">
            <text class="label-icon">🏷️</text>
            <text>菜品分类</text>
          </view>
          <view class="tag-group">
            <view
              v-for="cat in categoriesWithIcon"
              :key="cat.value"
              class="tag-item"
              :class="{ active: form.category === cat.value }"
              @tap="form.category = cat.value"
            >
              <text class="tag-icon">{{ cat.icon }}</text>
              <text>{{ cat.label }}</text>
            </view>
          </view>
        </view>

        <!-- 所在区域 -->
        <view class="form-section">
          <view class="section-label">
            <text class="label-icon">📍</text>
            <text>所在区域</text>
          </view>
          <view class="tag-group small">
            <view
              v-for="region in regionOptions"
              :key="region"
              class="tag-item"
              :class="{ active: form.region === region }"
              @tap="selectRegion(region)"
            >
              {{ region }}
            </view>
          </view>
          <input
            class="form-input"
            v-model="form.region"
            placeholder="可输入其他区域"
          />
        </view>

        <!-- 奶茶品牌（仅奶茶分类显示） -->
        <view class="form-section" v-if="form.category === 'milk_tea'">
          <view class="section-label">
            <text class="label-icon">🏪</text>
            <text>奶茶品牌</text>
          </view>
          <view class="tag-group small">
            <view
              v-for="brand in brandOptions"
              :key="brand"
              class="tag-item"
              :class="{ active: form.brand === brand }"
              @tap="selectBrand(brand)"
            >
              {{ brand }}
            </view>
          </view>
          <input
            class="form-input"
            v-model="form.brand"
            placeholder="可输入其他品牌"
          />
        </view>
      </scroll-view>

      <view class="overlay-footer">
        <button class="cancel-btn" @tap="closeOverlay">取消</button>
        <button class="save-btn" @tap="handleSave">
          <text>{{ isEditing ? '保存修改' : '添加菜品' }}</text>
        </button>
      </view>
    </view>

    <!-- 底部导航 -->
    <TabBar v-if="!showOverlay" :current="1" />
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import ShoppingCart from '@/components/ShoppingCart.vue';
import TabBar from '@/components/TabBar.vue';
import {
  categories,
  getFoodsByCategory,
  createFood,
  updateFood,
  deleteFood,
  getRegionOptions,
  getBrandOptions,
  createRegionOption,
  createBrandOption,
  type FoodItem
} from '@/services/dataService';

// 带图标的分类
const categoriesWithIcon = [
  { label: '主食', value: 'main' as const, icon: '🍜' },
  { label: '奶茶', value: 'milk_tea' as const, icon: '🧋' },
  { label: '小吃', value: 'snack' as const, icon: '🍿' }
];
// 状态
const currentCategory = ref<'main' | 'milk_tea' | 'snack'>('main');
const foodMap = reactive<Record<string, FoodItem[]>>({
  main: [],
  milk_tea: [],
  snack: []
});
const regionOptions = ref<string[]>([]);
const brandOptions = ref<string[]>([]);
const isLoading = ref(false);

// 加载数据
const loadFoods = async () => {
  isLoading.value = true;
  try {
    const grouped = await getFoodsByCategory();
    foodMap.main = grouped.main;
    foodMap.milk_tea = grouped.milk_tea;
    foodMap.snack = grouped.snack;
  } catch (error) {
    console.error('加载菜品失败:', error);
  } finally {
    isLoading.value = false;
  }
};

// 加载选项
const loadOptions = async () => {
  const [regions, brands] = await Promise.all([
    getRegionOptions(),
    getBrandOptions()
  ]);
  regionOptions.value = regions;
  brandOptions.value = brands;
};

// 初始
onMounted(async () => {
  await Promise.all([loadFoods(), loadOptions()]);
});

// 弹窗状态
const showOverlay = ref(false);
const isEditing = ref(false);
const editingId = ref<string | null>(null);
const isUploading = ref(false);

// 表单数据
const form = reactive({
  name: '',
  category: 'main' as 'main' | 'milk_tea' | 'snack',
  region: '',
  brand: '',
  image: ''
});

// 选中状态（购物车）
const selectedIds = ref<string[]>([]);

// 计算属性
const currentCategoryLabel = computed(() => {
  const cat = categoriesWithIcon.find(c => c.value === currentCategory.value);
  return cat ? cat.label : '';
});

const foodsForCurrent = computed(() => foodMap[currentCategory.value] || []);

const selectedItems = computed(() => {
  const allFoods = Object.values(foodMap).flat();
  return allFoods.filter(f => selectedIds.value.includes(String(f.id)));
});

// 获取分类数量
const getCategoryCount = (category: string) => {
  return foodMap[category]?.length || 0;
};

// 获取类别emoji
const getCategoryEmoji = (category: string) => {
  const cat = categoriesWithIcon.find(c => c.value === category);
  return cat ? cat.icon : '🍽️';
};

// 切换分类
const switchCategory = (category: 'main' | 'milk_tea' | 'snack') => {
  currentCategory.value = category;
};

// 选择区域
const selectRegion = (region: string) => {
  form.region = form.region === region ? '' : region;
};

// 选择品牌
const selectBrand = (brand: string) => {
  form.brand = form.brand === brand ? '' : brand;
};

// 打开添加弹窗
const openAddOverlay = () => {
  isEditing.value = false;
  editingId.value = null;
  form.name = '';
  form.category = currentCategory.value;
  form.region = '';
  form.brand = '';
  form.image = '';
  showOverlay.value = true;
};

// 打开编辑弹窗
const openEditOverlay = (food: FoodItem) => {
  isEditing.value = true;
  editingId.value = String(food.id);
  form.name = food.name;
  form.category = food.category;
  form.region = food.region || '';
  form.brand = food.brand || '';
  form.image = food.image || '';
  showOverlay.value = true;
};

// 关闭弹窗
const closeOverlay = () => {
  showOverlay.value = false;
};

// 选择图片
const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempPath = res.tempFilePaths[0];
      isUploading.value = true;

      uni.saveFile({
        tempFilePath: tempPath,
        success: (saveRes) => {
          form.image = saveRes.savedFilePath;
          uni.showToast({ title: '已选择图片', icon: 'success' });
        },
        fail: () => {
          form.image = tempPath;
          uni.showToast({ title: '已选择图片', icon: 'success' });
        },
        complete: () => {
          isUploading.value = false;
        }
      });
    },
    fail: () => {
      uni.showToast({ title: '已取消选择', icon: 'none' });
    }
  });
};

// 保存
const handleSave = async () => {
  if (!form.name.trim()) {
    uni.showToast({ title: '请输入菜品名称', icon: 'none' });
    return;
  }

  const foodData = {
    name: form.name.trim(),
    category: form.category,
    region: form.region.trim(),
    brand: form.brand.trim(),
    image: form.image
  };

  if (isEditing.value && editingId.value) {
    // 编辑模式
    const success = await updateFood(editingId.value, foodData);
    if (success) {
      uni.showToast({ title: '修改成功', icon: 'success' });
      await loadFoods(); // 重新加载数据
    } else {
      uni.showToast({ title: '修改失败', icon: 'none' });
    }
  } else {
    // 新增模式
    const newFood = await createFood(foodData);
    if (newFood) {
      // 添加新的区域/品牌选项
      if (newFood.region && !regionOptions.value.includes(newFood.region)) {
        await createRegionOption(newFood.region);
        regionOptions.value.unshift(newFood.region);
      }
      if (newFood.brand && form.category === 'milk_tea' && !brandOptions.value.includes(newFood.brand)) {
        await createBrandOption(newFood.brand);
        brandOptions.value.unshift(newFood.brand);
      }

      uni.showToast({ title: '添加成功', icon: 'success' });
      await loadFoods(); // 重新加载数据
    } else {
      uni.showToast({ title: '添加失败', icon: 'none' });
    }
  }

  closeOverlay();
};

// 确认删除
const confirmDelete = async (food: FoodItem) => {
  uni.showModal({
    title: '删除菜品',
    content: `确定要删除「${food.name}」吗？`,
    confirmColor: '#FF9D23',
    success: async (res) => {
      if (res.confirm) {
        const success = await deleteFood(food.id);
        if (success) {
          selectedIds.value = selectedIds.value.filter(id => id !== String(food.id));
          uni.showToast({ title: '已删除', icon: 'success' });
          await loadFoods(); // 重新加载数据
        } else {
          uni.showToast({ title: '删除失败', icon: 'none' });
        }
      }
    }
  });
};

// 选中/取消选中
const isSelected = (id: string | number) => selectedIds.value.includes(String(id));

const toggleSelect = (food: FoodItem) => {
  const foodId = String(food.id);
  if (isSelected(foodId)) {
    selectedIds.value = selectedIds.value.filter(id => id !== foodId);
  } else {
    selectedIds.value = [...selectedIds.value, foodId];
  }
};

// 购物车操作
const removeFromCart = (id: string) => {
  selectedIds.value = selectedIds.value.filter(i => i !== id);
};

const clearCart = () => {
  selectedIds.value = [];
};

const confirmCart = () => {
  if (selectedItems.value.length === 0) return;

  const names = selectedItems.value.map(i => i.name).join('、');
  uni.showModal({
    title: '已选择的菜品',
    content: names,
    showCancel: false,
    confirmText: '好的',
    confirmColor: '#FF9D23'
  });

  // 清空选择
  selectedIds.value = [];
};

// 页面显示时更新tabbar
onShow(() => {
  const tabBar = typeof getTabBar === 'function' ? getTabBar() : null;
  if (tabBar && typeof tabBar.setSelected === 'function') {
    tabBar.setSelected(1);
  }
});
</script>

<style lang="scss" scoped>
// 主题色
$lulu-yellow: #FFD93D;
$lulu-yellow-light: #FFF3B0;
$lulu-yellow-dark: #F5C623;
$lulu-orange: #FF9D23;
$lulu-blue: #6BCBEF;
$lulu-blue-light: #B8E8FC;
$text-dark: #5A4A3F;
$text-light: #A89485;

.foods-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E6 0%, #FFF5D6 50%, #FFFBF0 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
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
  right: -60rpx;
}

.circle-2 {
  width: 200rpx;
  height: 200rpx;
  background: radial-gradient(circle, $lulu-yellow 0%, transparent 70%);
  bottom: 200rpx;
  left: -50rpx;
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

/* 内容区域 */
.main-content {
  display: flex;
  height: calc(100vh - 180rpx - 180rpx);
  position: relative;
  z-index: 1;
}

/* 左侧分类导航 */
.category-nav {
  width: 180rpx;
  background: rgba(255, 255, 255, 0.6);
  padding: 16rpx 0;
  backdrop-filter: blur(10rpx);
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 16rpx;
  margin: 8rpx 12rpx;
  border-radius: 20rpx;
  transition: all 0.3s ease;
  position: relative;

  &.active {
    background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
    box-shadow: 0 8rpx 20rpx rgba(255, 217, 61, 0.4);

    .category-name {
      color: #fff;
      font-weight: 700;
    }

    .category-count {
      background: rgba(255, 255, 255, 0.4);
      color: #fff;
    }
  }
}

.category-icon {
  font-size: 36rpx;
  margin-bottom: 8rpx;
}

.category-name {
  font-size: 26rpx;
  font-weight: 600;
  color: $text-dark;
}

.category-count {
  margin-top: 8rpx;
  padding: 4rpx 12rpx;
  background: #FFF3B0;
  color: $text-light;
  font-size: 20rpx;
  border-radius: 10rpx;
}

/* 右侧菜品列表 */
.food-list {
  flex: 1;
  padding: 0 32rpx 32rpx 16rpx;
}

.list-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 0 8rpx;
}

.header-info {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.header-title {
  font-size: 32rpx;
  font-weight: 700;
  color: $text-dark;
}

.header-count {
  font-size: 24rpx;
  color: $text-light;
}

/* 菜品网格 */
.food-grid {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.food-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 20rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(255, 217, 61, 0.15);
  transition: all 0.3s ease;
  position: relative;
  border: 2rpx solid transparent;

  &.selected {
    background: linear-gradient(135deg, #FFF9E6 0%, #FFF3B0 100%);
    border: 2rpx solid $lulu-yellow;
  }

  &:active {
    transform: scale(0.98);
  }
}

.food-image,
.food-placeholder {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
}

.food-image image {
  width: 100%;
  height: 100%;
}

.food-placeholder {
  background: linear-gradient(135deg, #FFF9E6 0%, #FFF3B0 100%);
  display: flex;
  align-items: center;
}

.placeholder-emoji {
  font-size: 48rpx;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 217, 61, 0.8);
  display: flex;
  align-items: center;
}

.check-icon {
  color: #fff;
  font-size: 40rpx;
  font-weight: 700;
}

.food-info {
  flex: 1;
  min-width: 0;
}

.food-name {
  font-size: 30rpx;
  font-weight: 700;
  color: $text-dark;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.food-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 10rpx;
}

.food-region,
.food-brand {
  font-size: 24rpx;
  color: $text-light;
  background: #FFF9E6;
  padding: 2rpx 10rpx;
  border-radius: 8rpx;
}

.food-actions {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  align-items: center;
  flex-shrink: 0;
}

.action-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;

  &.edit {
    background: #FFF9E6;
    color: $text-dark;
  }

  &.delete {
    background: #FFF0F0;
    color: #FF5A5A;
  }

  &:active {
    transform: scale(0.9);
  }
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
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

/* 右侧快捷导航 */
.quick-nav {
  position: fixed;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  z-index: 10;
}

.quick-nav-item {
  width: 60rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  box-shadow: 0 4rpx 12rpx rgba(255, 157, 35, 0.2);
  transition: all 0.3s ease;

  &.active {
    background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
    box-shadow: 0 8rpx 20rpx rgba(255, 217, 61, 0.4);
  }
}

/* 添加按钮 */
.add-btn {
  position: fixed;
  right: 32rpx;
  bottom: 320rpx;
  width: 110rpx;
  height: 110rpx;
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  border-radius: 55rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 12rpx 32rpx rgba(255, 217, 61, 0.4),
    0 6rpx 16rpx rgba(255, 157, 35, 0.2);
  z-index: 100;
  animation: pulse 2s ease-in-out infinite;

  &:active {
    transform: scale(0.95);
    animation: none;
  }
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 12rpx 32rpx rgba(255, 217, 61, 0.4), 0 6rpx 16rpx rgba(255, 157, 35, 0.2);
  }
  50% {
    box-shadow: 0 16rpx 40rpx rgba(255, 217, 61, 0.5), 0 8rpx 20rpx rgba(255, 157, 35, 0.3);
  }
}

.add-icon {
  font-size: 56rpx;
  color: #fff;
  font-weight: 300;
  line-height: 1;
  display: block;
}

/* 遮罩层 */
.overlay-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 添加/编辑弹窗 */
.add-overlay {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  z-index: 1001;
  transform: translateY(100%);
  transition: transform 0.3s ease;
  max-height: 85vh;
  display: flex;
  flex-direction: column;

  &.show {
    transform: translateY(0);
  }
}

.overlay-header {
  display: flex;
  align-items: center;
  padding: 32rpx;
  border-bottom: 2rpx solid #FFF3B0;
}

.overlay-title {
  font-size: 36rpx;
  font-weight: 700;
  color: $text-dark;
}

.close-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  font-size: 32rpx;
  color: $text-light;
}

.overlay-content {
  flex: 1;
  padding: 24rpx 32rpx;
  overflow-y: auto;
}

.form-section {
  margin-bottom: 32rpx;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: $text-dark;
  margin-bottom: 16rpx;

  .label-icon {
    font-size: 28rpx;
  }

  .required {
    color: #FF5A5A;
  }
}

/* 图片上传 */
.image-upload {
  width: 200rpx;
  height: 200rpx;
  border-radius: 20rpx;
  overflow: hidden;
  position: relative;
  border: 3rpx dashed $lulu-yellow;
}

.preview-image {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  background: #FFF9E6;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.upload-icon {
  font-size: 48rpx;
  color: $lulu-yellow;
}

.upload-text {
  font-size: 24rpx;
  color: $text-light;
}

.upload-loading {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  color: $lulu-orange;
  font-size: 26rpx;
}

/* 表单输入 */
.form-input {
  width: 100%;
  height: 88rpx;
  background: #FFF9E6;
  border: 2rpx solid #FFF3B0;
  border-radius: 20rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: $text-dark;
  box-sizing: border-box;

  &::placeholder {
    color: #D4C5B0;
  }

  &:focus {
    border-color: $lulu-yellow;
    background: #fff;
  }
}

/* 标签组 */
.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 16rpx;

  &.small .tag-item {
    padding: 12rpx 20rpx;
    font-size: 24rpx;
  }
}

.tag-item {
  padding: 16rpx 24rpx;
  border-radius: 30rpx;
  background: #FFF9E6;
  color: $text-light;
  font-size: 26rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8rpx;
  transition: all 0.2s ease;

  &.active {
    background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
    color: #fff;
    box-shadow: 0 6rpx 16rpx rgba(255, 217, 61, 0.3);
  }

  .tag-icon {
    font-size: 24rpx;
  }
}

/* 底部按钮 */
.overlay-footer {
  display: flex;
  gap: 20rpx;
  padding: 24rpx 32rpx calc(48rpx + env(safe-area-inset-bottom));
  border-top: 2rpx solid #FFF3B0;
}

.cancel-btn,
.save-btn {
  flex: 1;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 30rpx;
  font-weight: 700;
  border: none;

  &::after {
    border: none;
  }
}

.cancel-btn {
  background: #FFF9E6;
  color: $text-light;
}

.save-btn {
  background: linear-gradient(135deg, $lulu-yellow 0%, $lulu-orange 100%);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(255, 217, 61, 0.3);
}
</style>
