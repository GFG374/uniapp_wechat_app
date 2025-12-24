type Category = 'main' | 'milk_tea' | 'snack';
type Mood = '开心' | '想你' | '困困';

export interface MealRecord {
  id: string;
  date: string;
  title: string;
  category: Category;
  region: string;
  brand?: string;
  mood?: Mood;
}

export interface FoodItem {
  id: string;
  name: string;
  category: Category;
  region?: string;
  brand?: string;
}

export const categories = [
  { label: '主食', value: 'main' as Category },
  { label: '奶茶', value: 'milk_tea' as Category },
  { label: '小吃', value: 'snack' as Category }
];

export const mealRecords: MealRecord[] = [
  { id: 'rec-1', date: '2025-12-05', title: '鸭鸭奶茶', category: 'milk_tea', region: '天府三街', brand: '喜茶', mood: '开心' },
  { id: 'rec-2', date: '2025-12-04', title: '莓莓多多', category: 'milk_tea', region: '环球中心', brand: '奈雪', mood: '想你' },
  { id: 'rec-3', date: '2025-12-03', title: '番茄牛腩饭', category: 'main', region: '科华北路', mood: '开心' },
  { id: 'rec-4', date: '2025-12-02', title: '日式咖喱饭', category: 'main', region: '金融城', mood: '困困' },
  { id: 'rec-5', date: '2025-12-01', title: '芋圆烧仙草', category: 'snack', region: '天府二街', mood: '开心' },
  { id: 'rec-6', date: '2025-11-30', title: '奥利奥奶昔', category: 'snack', region: '春熙路', mood: '想你' },
  { id: 'rec-7', date: '2025-11-29', title: '牛肉面', category: 'main', region: '协和广场', mood: '开心' }
];

export const foodsByCategory: Record<Category, FoodItem[]> = {
  main: [
    { id: 'main-1', name: '番茄牛腩饭', category: 'main', region: '科华北路' },
    { id: 'main-2', name: '椒麻鸡拌面', category: 'main', region: '春熙路' },
    { id: 'main-3', name: '韩式石锅拌饭', category: 'main', region: '环球中心' },
    { id: 'main-4', name: '咖喱鸡排饭', category: 'main', region: '高新' },
    { id: 'main-5', name: '麻辣烫套餐', category: 'main', region: '天府二街' },
    { id: 'main-6', name: '牛肉粉', category: 'main', region: '协和广场' }
  ],
  milk_tea: [
    { id: 'milk-1', name: '鸭鸭奶茶', category: 'milk_tea', brand: '喜茶', region: '天府三街' },
    { id: 'milk-2', name: '莓莓多多', category: 'milk_tea', brand: '奈雪', region: '环球中心' },
    { id: 'milk-3', name: '超厚芋泥啵啵', category: 'milk_tea', brand: '霸王茶姬', region: '金融城' },
    { id: 'milk-4', name: '玫瑰酪酪', category: 'milk_tea', brand: '乐乐茶', region: '春熙路' },
    { id: 'milk-5', name: '杨枝甘露', category: 'milk_tea', brand: '喜茶', region: '高新' },
    { id: 'milk-6', name: '抹茶拿铁', category: 'milk_tea', brand: 'Seesaw', region: '天府软件园' }
  ],
  snack: [
    { id: 'snack-1', name: '芋圆烧仙草', category: 'snack', region: '环球中心' },
    { id: 'snack-2', name: '手工酸奶捞', category: 'snack', region: '天府二街' },
    { id: 'snack-3', name: '冰粉小碗', category: 'snack', region: '春熙路' },
    { id: 'snack-4', name: '烤冷面', category: 'snack', region: '科华北路' },
    { id: 'snack-5', name: '炸鸡小吃拼盘', category: 'snack', region: '协和广场' },
    { id: 'snack-6', name: '可丽饼', category: 'snack', region: '天府三街' }
  ]
};

export const regionOptions = Array.from(
  new Set([
    ...mealRecords.map((r) => r.region),
    ...Object.values(foodsByCategory).flat().map((f) => f.region || '')
  ])
).filter(Boolean);

export const brandOptions = Array.from(
  new Set(
    foodsByCategory.milk_tea
      .map((f) => f.brand || '')
      .filter(Boolean)
  )
);

export interface DrawParams {
  categories?: Category[];
  region?: string;
  brand?: string;
}

export function drawBlindbox(params: DrawParams) {
  const { categories: cats, region, brand } = params;
  const categoryPool = cats && cats.length ? cats : categories.map((c) => c.value);
  const pool = Object.values(foodsByCategory)
    .flat()
    .filter((item) => categoryPool.includes(item.category))
    .filter((item) => {
      const regionOk = region ? (item.region || '').includes(region) : true;
      const brandOk = brand ? (item.brand || '').includes(brand) : true;
      return regionOk && brandOk;
    });

  if (!pool.length) return null;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return picked;
}
