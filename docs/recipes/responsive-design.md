# 响应式设计方案

## Tailwind CSS v4 断点系统

| 断点 | 最小宽度 | 适用设备 |
|------|----------|----------|
| `sm` | 640px | 平板竖屏 |
| `md` | 768px | 平板横屏 |
| `lg` | 1024px | 笔记本 |
| `xl` | 1280px | 桌面显示器 |
| `2xl` | 1536px | 大屏显示器 |

## 移动优先策略

Tailwind 采用移动优先设计，基础样式为移动端，然后逐步添加更大屏幕的样式：

```svelte
<!-- 基础（移动端）→ 平板 → 桌面 -->
<div class="px-4 sm:px-6 lg:px-8">
  <div class="text-sm sm:text-base lg:text-lg">
    响应式文字大小
  </div>
</div>
```

## 响应式布局模式

### 1. 响应式网格

```svelte
<script lang="ts">
  import * as Card from '$lib/components/ui/card/index.js';

  interface Item {
    id: number;
    title: string;
    description: string;
  }

  let { items }: { items: Item[] } = $props();
</script>

<!-- 移动端1列 → 平板2列 → 桌面3列 → 大屏4列 -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
  {#each items as item}
    <Card.Root>
      <Card.Header>
        <Card.Title>{item.title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <p>{item.description}</p>
      </Card.Content>
    </Card.Root>
  {/each}
</div>
```

### 2. 响应式导航

```svelte
<script lang="ts">
  import { Button } from '$lib/components/ui/button';

  let menuOpen = $state(false);
</script>

<nav class="border-b">
  <div class="container mx-auto px-4">
    <div class="flex items-center justify-between h-16">
      <!-- Logo -->
      <a href="/" class="font-bold text-xl">Logo</a>

      <!-- 桌面导航 -->
      <div class="hidden md:flex items-center gap-6">
        <a href="/about" class="hover:text-primary">关于</a>
        <a href="/products" class="hover:text-primary">产品</a>
        <a href="/contact" class="hover:text-primary">联系</a>
        <Button>登录</Button>
      </div>

      <!-- 移动端菜单按钮 -->
      <button
        class="md:hidden p-2"
        onclick={() => menuOpen = !menuOpen}
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>
    </div>

    <!-- 移动端导航菜单 -->
    {#if menuOpen}
      <div class="md:hidden py-4 border-t">
        <div class="flex flex-col gap-4">
          <a href="/about" class="hover:text-primary">关于</a>
          <a href="/products" class="hover:text-primary">产品</a>
          <a href="/contact" class="hover:text-primary">联系</a>
          <Button class="w-full">登录</Button>
        </div>
      </div>
    {/if}
  </div>
</nav>
```

### 3. 响应式侧边栏布局

```svelte
<script lang="ts">
  let sidebarOpen = $state(false);
</script>

<div class="min-h-screen">
  <!-- 移动端侧边栏遮罩 -->
  {#if sidebarOpen}
    <div
      class="fixed inset-0 bg-black/50 z-40 lg:hidden"
      onclick={() => sidebarOpen = false}
    ></div>
  {/if}

  <!-- 侧边栏 -->
  <aside class={`
    fixed top-0 left-0 z-50 h-full w-64 bg-background border-r
    transform transition-transform duration-200 ease-in-out
    lg:translate-x-0 lg:static lg:z-auto
    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
  `}>
    <div class="p-4">
      <h2 class="font-bold text-lg mb-4">菜单</h2>
      <nav class="space-y-2">
        <a href="/dashboard" class="block p-2 rounded hover:bg-muted">仪表盘</a>
        <a href="/users" class="block p-2 rounded hover:bg-muted">用户管理</a>
        <a href="/settings" class="block p-2 rounded hover:bg-muted">设置</a>
      </nav>
    </div>
  </aside>

  <!-- 主内容区 -->
  <div class="lg:ml-64">
    <!-- 移动端顶栏 -->
    <header class="lg:hidden flex items-center p-4 border-b">
      <button onclick={() => sidebarOpen = true} class="p-2">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <span class="ml-4 font-bold">应用名称</span>
    </header>

    <!-- 页面内容 -->
    <main class="p-4 lg:p-8">
      <slot />
    </main>
  </div>
</div>
```

### 4. 响应式表单布局

```svelte
<!-- 移动端单列，桌面端双列 -->
<form class="space-y-4">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div>
      <label class="block text-sm font-medium mb-1">姓名</label>
      <input type="text" class="w-full px-3 py-2 border rounded-md" />
    </div>
    <div>
      <label class="block text-sm font-medium mb-1">邮箱</label>
      <input type="email" class="w-full px-3 py-2 border rounded-md" />
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div>
      <label class="block text-sm font-medium mb-1">城市</label>
      <input type="text" class="w-full px-3 py-2 border rounded-md" />
    </div>
    <div>
      <label class="block text-sm font-medium mb-1">省份</label>
      <input type="text" class="w-full px-3 py-2 border rounded-md" />
    </div>
    <div>
      <label class="block text-sm font-medium mb-1">邮编</label>
      <input type="text" class="w-full px-3 py-2 border rounded-md" />
    </div>
  </div>

  <div>
    <label class="block text-sm font-medium mb-1">详细地址</label>
    <textarea class="w-full px-3 py-2 border rounded-md" rows="3"></textarea>
  </div>
</form>
```

## 隐藏/显示元素

```svelte
<!-- 仅桌面显示 -->
<div class="hidden lg:block">
  桌面端内容
</div>

<!-- 仅移动端显示 -->
<div class="lg:hidden">
  移动端内容
</div>

<!-- 平板及以上显示 -->
<div class="hidden md:flex">
  平板及桌面内容
</div>
```

## 响应式间距

```svelte
<!-- 响应式内边距 -->
<div class="p-4 sm:p-6 lg:p-8">

<!-- 响应式外边距 -->
<div class="mt-4 sm:mt-6 lg:mt-8">

<!-- 响应式间隙 -->
<div class="gap-2 sm:gap-4 lg:gap-6">
```

## 响应式容器

```svelte
<!-- 居中容器，带响应式内边距 -->
<div class="container mx-auto px-4 sm:px-6 lg:px-8">
  内容
</div>

<!-- 最大宽度限制 -->
<div class="max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl mx-auto">
  居中内容
</div>
```

## Tailwind 原生类 vs 任意值

::: tip 推荐
优先使用 Tailwind 原生类，避免任意值。
:::

```svelte
<!-- ✅ 推荐 - 使用原生类 -->
<div class="w-45">  <!-- 180px -->
<div class="w-60">  <!-- 240px -->
<div class="p-4">   <!-- 16px -->

<!-- ❌ 避免 - 任意值 -->
<div class="w-[180px]">
<div class="w-[240px]">
<div class="p-[16px]">
```

### 宽度换算表

| 类名 | 像素值 | 类名 | 像素值 |
|------|--------|------|--------|
| w-40 | 160px | w-64 | 256px |
| w-44 | 176px | w-72 | 288px |
| w-45 | 180px | w-80 | 320px |
| w-48 | 192px | w-96 | 384px |
| w-52 | 208px | w-full | 100% |
| w-56 | 224px | w-screen | 100vw |
| w-60 | 240px | | |

## 完整示例：响应式卡片页面

```svelte
<script lang="ts">
  import * as Card from '$lib/components/ui/card/index.js';
  import { Button } from '$lib/components/ui/button';

  interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
  }

  let { products }: { products: Product[] } = $props();
</script>

<div class="container mx-auto px-4 py-8">
  <!-- 页面标题 -->
  <div class="mb-8">
    <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold">产品列表</h1>
    <p class="mt-2 text-muted-foreground text-sm sm:text-base">
      浏览我们的全部产品
    </p>
  </div>

  <!-- 产品网格 -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
    {#each products as product}
      <Card.Root class="overflow-hidden">
        <div class="aspect-square bg-muted">
          <img
            src={product.image}
            alt={product.name}
            class="w-full h-full object-cover"
          />
        </div>
        <Card.Header>
          <Card.Title class="text-base sm:text-lg">{product.name}</Card.Title>
        </Card.Header>
        <Card.Content>
          <p class="text-lg sm:text-xl font-bold">¥{product.price}</p>
        </Card.Content>
        <Card.Footer>
          <Button class="w-full">加入购物车</Button>
        </Card.Footer>
      </Card.Root>
    {/each}
  </div>
</div>
```
