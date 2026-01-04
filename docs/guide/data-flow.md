# 数据流向

## SSR 数据加载流程

```
请求到达
    │
    ▼
┌─────────────────────────────────────────┐
│  hooks.server.ts                        │
│  - 读取 Cookie 中的 Token               │
│  - 验证 Token 有效性                    │
│  - 设置 event.locals.user               │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  +layout.server.ts                      │
│  - 访问 locals.user                     │
│  - 返回 { user }                        │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  +page.server.ts (可选)                 │
│  - 加载页面特定数据                     │
│  - 返回 { items, ... }                  │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  组件渲染                               │
│  - let { data } = $props()              │
│  - 使用 data.user, data.items           │
└─────────────────────────────────────────┘
```

## 客户端数据同步

### 问题：SSR 数据在客户端导航时不自动更新

```svelte
<script lang="ts">
  let { data } = $props();

  // ❌ 错误：只在首次渲染时赋值
  let items = data.items;
</script>
```

### 解决：使用 $effect 同步数据

```svelte
<script lang="ts">
  let { data } = $props();

  // ✅ 正确：初始化 + 导航时同步
  let items = $state(data.items);

  $effect(() => {
    items = data.items;  // 当 data.items 变化时更新
  });
</script>
```

## API 调用流程

### 客户端调用（浏览器）

```
浏览器
    │
    │  api.login(email, password)
    ▼
┌─────────────────────────────────────────┐
│  lib/api.ts                             │
│  - fetch('/api/auth/login', ...)        │
│  - credentials: 'include' (携带 Cookie) │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  routes/api/[...path]/+server.ts        │
│  - 代理请求到后端                       │
│  - 转发 Cookie                          │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  FastAPI Backend                        │
│  - 处理请求                             │
│  - 返回响应                             │
└─────────────────────────────────────────┘
```

### 服务端调用（SSR/hooks）

```
SvelteKit Server
    │
    │  serverApi.getMe(token)
    ▼
┌─────────────────────────────────────────┐
│  lib/server/api.ts                      │
│  - 直接调用后端 URL                     │
│  - 传递 Authorization 头                │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  FastAPI Backend                        │
│  - 验证 Token                           │
│  - 返回用户信息                         │
└─────────────────────────────────────────┘
```

## 认证状态更新

### 登录后刷新页面状态

```typescript
// 登录流程
async function handleLogin() {
  // 1. 调用登录 API
  await api.login(email, password);

  // 2. 刷新所有 load 函数
  await invalidateAll();

  // 3. 导航到目标页面
  goto('/');
}
```

::: warning 重要
必须调用 `invalidateAll()` 后再导航，否则页面数据不会更新！
:::

### 认证检查

```svelte
<script lang="ts">
  let { data } = $props();

  // ✅ 正确：从 SSR 数据派生
  const isAuthenticated = $derived(!!data.user);
</script>

{#if isAuthenticated}
  <p>欢迎，{data.user.username}！</p>
{:else}
  <a href="/login">登录</a>
{/if}
```

::: danger 错误示例
```svelte
<!-- ❌ 不要使用客户端 store 判断 SSR 渲染 -->
{#if $authStore.isAuthenticated}
  <!-- 这在 SSR 时不会渲染 -->
{/if}
```
:::

## $effect 中的 Browser 检查

### 问题：依赖访问必须在 browser 检查之前

```svelte
<script lang="ts">
  import { browser } from '$app/environment';

  // ❌ 错误：依赖在 browser 检查之后
  $effect(() => {
    if (!browser) return;
    const value = someReactiveValue;  // 依赖未被追踪
    fetchData(value);
  });

  // ✅ 正确：先访问依赖，再检查 browser
  $effect(() => {
    const value = someReactiveValue;  // 先访问依赖
    if (!browser) return;              // 再检查环境
    fetchData(value);                  // 执行副作用
  });
</script>
```

## 数据流总结

| 场景 | 数据来源 | 更新方式 |
|------|---------|---------|
| 首次加载 | +layout/page.server.ts | SSR |
| 客户端导航 | load 函数重新执行 | $effect 同步 |
| 表单提交 | API 调用 | invalidateAll() |
| 实时更新 | API 轮询/WebSocket | $effect + $state |
