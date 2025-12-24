# 给 Codex 的任务：实现 uni-app 登录页（TDesign + 浅粉少女风）并接入后端 /v1/auth/wx-login
> 目标：在 `app_uniapp/` 中把 `pages/login` 做成一个好看的登录界面，并且能在微信开发者工具里点击按钮完成登录。
> 小程序标题：**小敏大人今天吃什么呢~**
> 主题：少女浅粉（不刺眼），可爱但简洁，圆角+阴影，舒适留白。
> 注意：不要把任何 secret 写进前端；前端只调用后端 API (`API_BASE_URL`).

---

## Part 0：前置检查（不要跳过）
1) 确认后端在本地启动：`apps/api` 里 `npm run dev`，且 `/health` OK
2) 确认前端 `app_uniapp/.env` 只有：
   - `API_BASE_URL=http://localhost:3000`
3) 确认你已安装 TDesign uni-app（目录截图显示 `node_modules/tdesign-uniapp` 已存在）

---

## Part 1：设置小程序标题（导航栏标题）
### Step 1.1 修改 pages.json
在 `app_uniapp/pages.json` 中，为 login 页面设置导航栏标题为：
- `navigationBarTitleText: "小敏大人今天吃什么呢~"`

示例（按你的 pages 结构找到 login 那一项，补充 style）：
{
  "path": "pages/login/index",
  "style": {
    "navigationBarTitleText": "小敏大人今天吃什么呢~",
    "navigationBarBackgroundColor": "#FFF5F8",
    "navigationBarTextStyle": "black",
    "backgroundColor": "#FFF5F8"
  }
}

> 注意：你的 login 页面路径如果是 `pages/login/login` 或其他，以你实际 pages 目录为准。

---

## Part 2：创建粉色主题样式（全局 + 登录页）
### Step 2.1 在 uni.scss 增加主题变量（浅粉，不要太粉）
在 `app_uniapp/uni.scss` 末尾追加：

:root, page {
  --pink-50: #FFF5F8;
  --pink-100: #FFE6EF;
  --pink-200: #FFD0E2;
  --pink-500: #FF6FA3;

  --text-main: #2B2B2B;
  --text-sub: #6B6B6B;
  --card-bg: rgba(255, 255, 255, 0.92);
  --shadow: 0 10px 30px rgba(255, 111, 163, 0.15);
  --radius: 22px;
}

---

## Part 3：登录页 UI（TDesign + 可爱卡片布局）
> 目标：进入登录页不再是空白：有标题、有插画感、有按钮、有说明文字。

### Step 3.1 创建/重写 pages/login/index.vue
在 `app_uniapp/pages/login/index.vue` 写一个完整页面（Vue3 + script setup），包含：
- 背景渐变（浅粉到白）
- 中间卡片（白底、圆角、阴影）
- 标题：小敏大人今天吃什么呢~
- 副标题：记录我们吃过的快乐 & 盲盒帮你决定
- 一个主要按钮：微信一键登录（使用 TDesign Button）
- 一个次要文案：登录后数据会同步到云端（不提 Supabase）
- 底部一行：Made with ❤（可选）

要求 UI：
- 不要纯粉，背景浅粉，卡片白
- 按钮圆角大一点
- 整体可爱但干净

页面实现要点：
- Button 使用 tdesign-uniapp 的 `<t-button>`
- loading 状态（登录中按钮 loading）
- 失败 toast（使用 `<t-toast>` 或 uni.showToast）

---

## Part 4：前端请求封装（services/request.ts + services/api.ts）
> 目标：前端不要在页面里直接写大量 fetch；用 api 方法调用后端。

### Step 4.1 新增 services/request.ts（如果没有就创建）
实现一个 `request<T>` 方法：
- baseURL 读取 env：Vite/uni-app 环境可能不同：优先 `process.env` 或直接用常量兜底
- 统一带 token（从 storage 读取 `token`，如果没有就不带）
- 统一错误处理：toast 提示

注意：
- uni-app 里请求用 `uni.request`
- 返回 Promise，解析 data

### Step 4.2 新增 services/api.ts
新增方法：
- `wxLogin(code: string)` -> POST `/v1/auth/wx-login` body: { code }

返回约定：
- { ok: true, token: string, openid: string }

---

## Part 5：实现登录逻辑（wechat code -> 后端 -> token 保存）
### Step 5.1 在登录页实现 handleLogin()
逻辑：
1) setLoading(true)
2) `uni.login({ provider: 'weixin' })` 获取 code
3) 调用 `api.wxLogin(code)`
4) 保存 token：`uni.setStorageSync('token', token)`
5) 跳转到首页（你现在的首页路径如果是 `pages/index/index`，就 navigateTo 或 switchTab）
6) setLoading(false)

失败处理：
- 如果 uni.login 失败：toast “微信登录失败，请重试”
- 如果 api 返回 ok=false：toast 显示 message
- finally 关闭 loading

---

## Part 6：给微信开发者工具可见的“登录成功反馈”
### Step 6.1 登录成功后弹提示
- `uni.showToast({ title: '登录成功', icon: 'success' })`

并跳转到列表页（例如 `pages/records/index` 或你的实际路径）

---

## Part 7：联调说明（如何验证）
1) 后端 `apps/api` 启动：`npm run dev`
2) HBuilderX 运行到微信开发者工具
3) 进入登录页，点击 “微信一键登录”
4) 观察：
   - 按钮 loading
   - 成功 toast
   - 跳转
5) 若失败：
   - 打开微信开发者工具控制台，看 console 输出
   - 记录后端返回的 errcode/errmsg（不要包含 secret）

---

## Part 8：关键注意事项（必须遵守）
- 不要把 `WX_SECRET`、`SUPABASE_SERVICE_ROLE_KEY` 放前端
- 前端只用 `API_BASE_URL`
- 真机可能访问不到 localhost；开发者工具一般可以（如果不行，后面再做内网穿透）
- 如果登录接口还没实现或暂时不测：按钮点击先显示“后端未就绪”也可以，但 UI 必须完成

---

## 输出要求（Codex 必须输出）
- 修改了哪些文件（文件列表）
- login 页完整代码
- services/request.ts 与 services/api.ts 完整代码
- pages.json 中 login 页 style 配置片段
- 如何运行验证（步骤 + 命令）
