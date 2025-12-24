// 数据服务层 - 统一管理所有数据请求
import { api } from './api';

type Category = 'main' | 'milk_tea' | 'snack';

export interface FoodItem {
  id: string | number;
  name: string;
  category: Category;
  region?: string;
  brand?: string;
  image?: string;
}

export interface MealRecord {
  id: string | number;
  date: string;
  title: string;
  category: Category;
  region: string;
  brand?: string;
  mood?: string;
  food_id?: string | number;
}

export const categories = [
  { label: '主食', value: 'main' as Category },
  { label: '奶茶', value: 'milk_tea' as Category },
  { label: '小吃', value: 'snack' as Category }
];

// ============ 菜品相关 ============

/**
 * 获取所有菜品
 */
export async function getAllFoods(): Promise<FoodItem[]> {
  try {
    const response: any = await api.listFoods();
    return response.data || [];
  } catch (error) {
    console.error('获取菜品列表失败:', error);
    return [];
  }
}

/**
 * 按分类获取菜品
 */
export async function getFoodsByCategory(category?: Category): Promise<Record<Category, FoodItem[]>> {
  try {
    const response: any = await api.listFoods(category ? { category } : {});
    const foods: FoodItem[] = response.data || [];

    // 按类别分组
    const grouped: Record<Category, FoodItem[]> = {
      main: [],
      milk_tea: [],
      snack: []
    };

    foods.forEach(food => {
      if (food.category in grouped) {
        grouped[food.category].push(food);
      }
    });

    return grouped;
  } catch (error) {
    console.error('获取菜品列表失败:', error);
    return { main: [], milk_tea: [], snack: [] };
  }
}

/**
 * 创建菜品
 */
export async function createFood(food: Omit<FoodItem, 'id'>): Promise<FoodItem | null> {
  try {
    const response: any = await api.createFood(food);
    return response.data;
  } catch (error) {
    console.error('创建菜品失败:', error);
    return null;
  }
}

/**
 * 更新菜品
 */
export async function updateFood(id: string | number, food: Partial<FoodItem>): Promise<boolean> {
  try {
    await api.patchFood(id, food);
    return true;
  } catch (error) {
    console.error('更新菜品失败:', error);
    return false;
  }
}

/**
 * 删除菜品
 */
export async function deleteFood(id: string | number): Promise<boolean> {
  try {
    await api.deleteFood(id);
    return true;
  } catch (error) {
    console.error('删除菜品失败:', error);
    return false;
  }
}

// ============ 盲盒相关 ============

/**
 * 抽取盲盒
 */
export async function drawBlindbox(params: {
  categories?: Category[];
  region?: string;
  brand?: string;
}): Promise<FoodItem | null> {
  try {
    const response: any = await api.drawBlindbox(params);
    return response.data;
  } catch (error) {
    console.error('抽取盲盒失败:', error);
    return null;
  }
}

/**
 * 添加到历史记录
 */
export async function addToHistory(foodId: string | number, mood?: string): Promise<boolean> {
  try {
    // 保持原始类型，不强制转换为 String
    await api.addToHistory({ food_id: foodId, mood });
    return true;
  } catch (error) {
    console.error('添加历史记录失败:', error);
    return false;
  }
}

// ============ 历史记录相关 ============

/**
 * 获取历史记录
 */
export async function getHistory(): Promise<MealRecord[]> {
  try {
    const response: any = await api.listBlindboxHistory();
    return response.data || [];
  } catch (error) {
    console.error('获取历史记录失败:', error);
    return [];
  }
}

/**
 * 删除历史记录
 */
export async function deleteHistory(id: string | number): Promise<boolean> {
  try {
    await api.deleteHistory(id);
    return true;
  } catch (error) {
    console.error('删除历史记录失败:', error);
    return false;
  }
}

// ============ 选项相关 ============

/**
 * 获取区域选项
 */
export async function getRegionOptions(): Promise<string[]> {
  try {
    const response: any = await api.getOptions('region');
    return response.data || [];
  } catch (error) {
    console.error('获取区域选项失败:', error);
    return [];
  }
}

/**
 * 获取品牌选项
 */
export async function getBrandOptions(): Promise<string[]> {
  try {
    const response: any = await api.getOptions('milk_tea_brand');
    return response.data || [];
  } catch (error) {
    console.error('获取品牌选项失败:', error);
    return [];
  }
}

/**
 * 创建区域选项
 */
export async function createRegionOption(value: string): Promise<boolean> {
  try {
    await api.createOption({ kind: 'region', value });
    return true;
  } catch (error) {
    console.error('创建区域选项失败:', error);
    return false;
  }
}

/**
 * 创建品牌选项
 */
export async function createBrandOption(value: string): Promise<boolean> {
  try {
    await api.createOption({ kind: 'milk_tea_brand', value });
    return true;
  } catch (error) {
    console.error('创建品牌选项失败:', error);
    return false;
  }
}
