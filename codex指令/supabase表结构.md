# Supabase 数据库结构文档（Schema）— 当前版本（基于索引截图生成）
Schema: `public`
生成依据：你提供的 `pg_indexes` 查询结果截图（索引/唯一约束可确认；字段结构待补全）

---

## 1. 表一览（已确认存在）
- `users`
- `user_options`
- `food_items`
- `meal_records`
- `blindbox_items`
- `blindbox_history`

---

## 2. 表结构概览（字段待补全）
> 说明：以下“用途/建议字段”用于业务说明；**具体字段名/类型需要通过信息架构导出 SQL 补全**（见第 5 节）。

### 2.1 users
**用途**：用户基础信息表（至少包含 openid；可能还有昵称/头像/创建时间等）。

### 2.2 user_options
**用途**：用户侧“记忆选项”表  
- kind: `region` / `milk_tea_brand`
- value: 选项值（例如 协和、师大、古茗、蜜雪冰城等）

### 2.3 food_items
**用途**：菜品库（主食/奶茶/小吃）  
建议包含：
- openid（所属用户）
- category（main/milk_tea/snack）
- name（菜名）
- region（区域，可选）
- brand（仅奶茶可选）
- enabled（软删除/是否启用）
- created_at

### 2.4 meal_records
**用途**：用餐历史（你 UI 的“历史吃过的”主来源）  
建议包含：
- openid
- food_item_id（可选，关联 food_items）
- name/category/region/brand（冗余一份，避免菜品改名影响历史）
- eaten_at（吃饭日期）
- created_at

### 2.5 blindbox_items
**用途**：盲盒候选池（如果你最终从 food_items 抽，也可以逐步淡化这个表）  
建议包含：
- openid
- name / weight / enabled / created_at 等

### 2.6 blindbox_history
**用途**：盲盒抽取历史  
建议包含：
- openid
- 抽到的结果（name/category/region/brand）
- filters（筛选条件：categories/region/brand）
- created_at

---

## 3. 索引与唯一约束（已确认）
> 下列内容来自你提供的 `pg_indexes` 结果截图。

### 3.1 blindbox_history
- **PK（唯一索引）**：`blindbox_history_pkey`
- **普通索引**：`idx_blindbox_history_openid`（按 openid 查询历史更快）

### 3.2 blindbox_items
- **PK（唯一索引）**：`blindbox_items_pkey`
- **普通索引**：`idx_blindbox_items_openid`（按 openid 查询候选更快）

### 3.3 food_items
- **PK（唯一索引）**：`food_items_pkey`
- **普通索引**：
  - `idx_food_items_openid`
  - `idx_food_items_category`
  - `idx_food_items_region`
  - `idx_food_items_brand`
- **唯一约束（非常关键）**：
  - `uniq_food_items_openid_category_name`
  - 含义：同一个用户（openid）在同一个分类（category）下，菜名（name）不能重复

### 3.4 meal_records
- **PK（唯一索引）**：`meal_records_pkey`
- **普通索引**：`idx_meal_records_openid`（按 openid 查历史更快）

### 3.5 user_options
- **PK（唯一索引）**：`user_options_pkey`
- **普通索引**：`idx_user_options_openid_kind`（按 openid+kind 查选项更快）
- **唯一约束**：
  - `user_options_openid_kind_value_key`
  - 含义：同一个用户、同一类(kind)下，value 不允许重复（避免重复“协和/师大”）

### 3.6 users
- **PK（唯一索引）**：`users_pkey`
- **唯一约束（看命名推断为 openid 唯一）**：
  - `users_openid_key`

---

## 4. 目前从索引能推断出的业务状态（重要）
1) 你的库已经按“用户隔离（openid）”思路建好了（food_items / meal_records / options / blindbox 都有 openid 索引）。
2) 你的 `food_items` 已经防止重复菜名（同分类）✅
3) `user_options` 已经防止重复选项 ✅
4) `meal_records` 具备用餐历史表的独立索引 ✅
5) 盲盒已经有「候选表」+「历史表」两张 ✅

---

## 5. 需要补齐“字段结构”的一条 SQL（请你执行并把结果发我）
> 你要的“每一张表和表结构（字段级）”必须依赖 columns 结果。请执行下面 SQL，把结果复制给我，我会立刻给你生成最终完整版 Schema.md（包含字段/类型/默认值/主键/外键）。

### 5.1 导出所有表字段（columns + PK/FK 标注）
```sql
with cols as (
  select
    c.table_name,
    c.ordinal_position,
    c.column_name,
    c.data_type,
    c.is_nullable,
    c.column_default
  from information_schema.columns c
  where c.table_schema = 'public'
),
pks as (
  select
    tc.table_name,
    kcu.column_name
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on tc.constraint_name = kcu.constraint_name
   and tc.table_schema = kcu.table_schema
  where tc.table_schema = 'public'
    and tc.constraint_type = 'PRIMARY KEY'
),
fks as (
  select
    tc.table_name,
    kcu.column_name,
    ccu.table_name as ref_table,
    ccu.column_name as ref_column
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on tc.constraint_name = kcu.constraint_name
   and tc.table_schema = kcu.table_schema
  join information_schema.constraint_column_usage ccu
    on ccu.constraint_name = tc.constraint_name
   and ccu.table_schema = tc.table_schema
  where tc.table_schema = 'public'
    and tc.constraint_type = 'FOREIGN KEY'
)
select
  cols.table_name,
  cols.ordinal_position,
  cols.column_name,
  cols.data_type,
  cols.is_nullable,
  cols.column_default,
  case when pks.column_name is not null then 'YES' else '' end as is_primary_key,
  case when fks.column_name is not null
       then (fks.ref_table || '(' || fks.ref_column || ')')
       else '' end as foreign_key_ref
from cols
left join pks
  on pks.table_name = cols.table_name
 and pks.column_name = cols.column_name
left join fks
  on fks.table_name = cols.table_name
 and fks.column_name = cols.column_name
order by cols.table_name, cols.ordinal_position;
