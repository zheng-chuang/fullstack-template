# 数据表格方案

## 基础表格

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import { Button } from '$lib/components/ui/button';

  interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive';
    createdAt: string;
  }

  let { data } = $props();

  // SSR 数据同步
  let users = $state<User[]>(data.users);
  $effect(() => {
    users = data.users;
  });

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('zh-CN');
  }
</script>

<Table.Root>
  <Table.Header>
    <Table.Row>
      <Table.Head class="w-16">ID</Table.Head>
      <Table.Head>姓名</Table.Head>
      <Table.Head>邮箱</Table.Head>
      <Table.Head class="w-24">状态</Table.Head>
      <Table.Head class="w-32">创建时间</Table.Head>
      <Table.Head class="w-24">操作</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {#each users as user}
      <Table.Row>
        <Table.Cell>{user.id}</Table.Cell>
        <Table.Cell class="font-medium">{user.name}</Table.Cell>
        <Table.Cell>{user.email}</Table.Cell>
        <Table.Cell>
          <span class={`px-2 py-1 rounded-full text-xs ${
            user.status === 'active'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {user.status === 'active' ? '活跃' : '停用'}
          </span>
        </Table.Cell>
        <Table.Cell>{formatDate(user.createdAt)}</Table.Cell>
        <Table.Cell>
          <Button size="sm" variant="ghost">编辑</Button>
        </Table.Cell>
      </Table.Row>
    {:else}
      <Table.Row>
        <Table.Cell colspan={6} class="text-center text-muted-foreground py-8">
          暂无数据
        </Table.Cell>
      </Table.Row>
    {/each}
  </Table.Body>
</Table.Root>
```

## 服务端分页

### 后端 API

```python
# app/routers/users.py
from fastapi import APIRouter, Depends, Query
from sqlmodel import Session, select, func
from app.database import get_session
from app.models.user import User, UserResponse

router = APIRouter()

@router.get("/users")
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    session: Session = Depends(get_session)
):
    # 计算偏移量
    offset = (page - 1) * page_size

    # 查询数据
    statement = select(User).offset(offset).limit(page_size)
    users = session.exec(statement).all()

    # 查询总数
    count_statement = select(func.count()).select_from(User)
    total = session.exec(count_statement).one()

    return {
        "items": users,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size
    }
```

### 前端分页组件

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import { Button } from '$lib/components/ui/button';
  import { api } from '$lib/api';

  interface User {
    id: number;
    name: string;
    email: string;
  }

  interface PageData {
    items: User[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  }

  let { data } = $props();

  let users = $state<User[]>(data.users.items);
  let currentPage = $state(data.users.page);
  let totalPages = $state(data.users.total_pages);
  let total = $state(data.users.total);
  let loading = $state(false);

  async function loadPage(page: number) {
    if (page < 1 || page > totalPages || loading) return;

    loading = true;
    try {
      const response = await api.fetch<PageData>(`/users?page=${page}`);
      users = response.items;
      currentPage = response.page;
      totalPages = response.total_pages;
      total = response.total;
    } finally {
      loading = false;
    }
  }

  // 生成页码数组
  function getPageNumbers() {
    const pages: (number | 'ellipsis')[] = [];
    const delta = 2;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== 'ellipsis') {
        pages.push('ellipsis');
      }
    }

    return pages;
  }
</script>

<div class="space-y-4">
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>ID</Table.Head>
        <Table.Head>姓名</Table.Head>
        <Table.Head>邮箱</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body class={loading ? 'opacity-50' : ''}>
      {#each users as user}
        <Table.Row>
          <Table.Cell>{user.id}</Table.Cell>
          <Table.Cell>{user.name}</Table.Cell>
          <Table.Cell>{user.email}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>

  <!-- 分页控件 -->
  <div class="flex items-center justify-between">
    <span class="text-sm text-muted-foreground">
      共 {total} 条，第 {currentPage} / {totalPages} 页
    </span>

    <div class="flex items-center gap-1">
      <Button
        size="sm"
        variant="outline"
        disabled={currentPage === 1 || loading}
        onclick={() => loadPage(currentPage - 1)}
      >
        上一页
      </Button>

      {#each getPageNumbers() as page}
        {#if page === 'ellipsis'}
          <span class="px-2">...</span>
        {:else}
          <Button
            size="sm"
            variant={page === currentPage ? 'default' : 'outline'}
            onclick={() => loadPage(page)}
            disabled={loading}
          >
            {page}
          </Button>
        {/if}
      {/each}

      <Button
        size="sm"
        variant="outline"
        disabled={currentPage === totalPages || loading}
        onclick={() => loadPage(currentPage + 1)}
      >
        下一页
      </Button>
    </div>
  </div>
</div>
```

## 排序功能

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import { api } from '$lib/api';

  interface User {
    id: number;
    name: string;
    email: string;
    createdAt: string;
  }

  let { data } = $props();

  let users = $state<User[]>(data.users);
  let sortField = $state<string>('id');
  let sortOrder = $state<'asc' | 'desc'>('asc');
  let loading = $state(false);

  async function toggleSort(field: string) {
    if (sortField === field) {
      sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortOrder = 'asc';
    }

    await loadData();
  }

  async function loadData() {
    loading = true;
    try {
      const response = await api.fetch<User[]>(
        `/users?sort=${sortField}&order=${sortOrder}`
      );
      users = response;
    } finally {
      loading = false;
    }
  }

  function SortIcon(field: string) {
    if (sortField !== field) return '';
    return sortOrder === 'asc' ? ' ↑' : ' ↓';
  }
</script>

<Table.Root>
  <Table.Header>
    <Table.Row>
      <Table.Head
        class="cursor-pointer hover:bg-muted"
        onclick={() => toggleSort('id')}
      >
        ID{SortIcon('id')}
      </Table.Head>
      <Table.Head
        class="cursor-pointer hover:bg-muted"
        onclick={() => toggleSort('name')}
      >
        姓名{SortIcon('name')}
      </Table.Head>
      <Table.Head
        class="cursor-pointer hover:bg-muted"
        onclick={() => toggleSort('email')}
      >
        邮箱{SortIcon('email')}
      </Table.Head>
      <Table.Head
        class="cursor-pointer hover:bg-muted"
        onclick={() => toggleSort('createdAt')}
      >
        创建时间{SortIcon('createdAt')}
      </Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {#each users as user}
      <Table.Row>
        <Table.Cell>{user.id}</Table.Cell>
        <Table.Cell>{user.name}</Table.Cell>
        <Table.Cell>{user.email}</Table.Cell>
        <Table.Cell>{user.createdAt}</Table.Cell>
      </Table.Row>
    {/each}
  </Table.Body>
</Table.Root>
```

## 筛选功能

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import * as Select from '$lib/components/ui/select/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { api } from '$lib/api';

  interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive';
  }

  let { data } = $props();

  let users = $state<User[]>(data.users);
  let searchQuery = $state('');
  let statusFilter = $state('');
  let loading = $state(false);

  // 防抖搜索
  let searchTimeout: ReturnType<typeof setTimeout>;

  $effect(() => {
    // 追踪依赖
    const query = searchQuery;
    const status = statusFilter;

    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadData(query, status);
    }, 300);
  });

  async function loadData(search: string, status: string) {
    loading = true;
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);

      const response = await api.fetch<User[]>(`/users?${params}`);
      users = response;
    } finally {
      loading = false;
    }
  }

  function clearFilters() {
    searchQuery = '';
    statusFilter = '';
  }
</script>

<div class="space-y-4">
  <!-- 筛选栏 -->
  <div class="flex flex-col sm:flex-row gap-4">
    <Input
      placeholder="搜索姓名或邮箱..."
      bind:value={searchQuery}
      class="sm:w-64"
    />

    <Select.Root bind:value={statusFilter}>
      <Select.Trigger class="w-full sm:w-40">
        <Select.Value placeholder="状态筛选" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="">全部</Select.Item>
        <Select.Item value="active">活跃</Select.Item>
        <Select.Item value="inactive">停用</Select.Item>
      </Select.Content>
    </Select.Root>

    {#if searchQuery || statusFilter}
      <Button variant="ghost" onclick={clearFilters}>
        清除筛选
      </Button>
    {/if}
  </div>

  <!-- 表格 -->
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>ID</Table.Head>
        <Table.Head>姓名</Table.Head>
        <Table.Head>邮箱</Table.Head>
        <Table.Head>状态</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body class={loading ? 'opacity-50' : ''}>
      {#each users as user}
        <Table.Row>
          <Table.Cell>{user.id}</Table.Cell>
          <Table.Cell>{user.name}</Table.Cell>
          <Table.Cell>{user.email}</Table.Cell>
          <Table.Cell>
            <span class={user.status === 'active' ? 'text-green-600' : 'text-gray-500'}>
              {user.status === 'active' ? '活跃' : '停用'}
            </span>
          </Table.Cell>
        </Table.Row>
      {:else}
        <Table.Row>
          <Table.Cell colspan={4} class="text-center py-8 text-muted-foreground">
            {loading ? '加载中...' : '没有找到匹配的数据'}
          </Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</div>
```

## 响应式表格

### 方案 1：横向滚动

```svelte
<div class="overflow-x-auto">
  <Table.Root class="min-w-[600px]">
    <!-- 表格内容 -->
  </Table.Root>
</div>
```

### 方案 2：移动端卡片视图

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import * as Card from '$lib/components/ui/card/index.js';

  interface User {
    id: number;
    name: string;
    email: string;
    status: string;
  }

  let { users }: { users: User[] } = $props();
</script>

<!-- 桌面端：表格 -->
<div class="hidden md:block">
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>ID</Table.Head>
        <Table.Head>姓名</Table.Head>
        <Table.Head>邮箱</Table.Head>
        <Table.Head>状态</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each users as user}
        <Table.Row>
          <Table.Cell>{user.id}</Table.Cell>
          <Table.Cell>{user.name}</Table.Cell>
          <Table.Cell>{user.email}</Table.Cell>
          <Table.Cell>{user.status}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</div>

<!-- 移动端：卡片列表 -->
<div class="md:hidden space-y-4">
  {#each users as user}
    <Card.Root>
      <Card.Header class="pb-2">
        <div class="flex justify-between items-start">
          <Card.Title class="text-base">{user.name}</Card.Title>
          <span class="text-xs text-muted-foreground">#{user.id}</span>
        </div>
      </Card.Header>
      <Card.Content class="space-y-1 text-sm">
        <p class="text-muted-foreground">{user.email}</p>
        <p>状态：{user.status}</p>
      </Card.Content>
    </Card.Root>
  {/each}
</div>
```

## 完整示例：分页排序筛选表格

```svelte
<script lang="ts">
  import * as Table from '$lib/components/ui/table/index.js';
  import * as Select from '$lib/components/ui/select/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { api } from '$lib/api';

  interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive';
    createdAt: string;
  }

  interface PageData {
    items: User[];
    total: number;
    page: number;
    total_pages: number;
  }

  let { data } = $props();

  // 数据状态
  let users = $state<User[]>(data.users.items);
  let currentPage = $state(1);
  let totalPages = $state(data.users.total_pages);
  let total = $state(data.users.total);

  // 筛选状态
  let searchQuery = $state('');
  let statusFilter = $state('');
  let sortField = $state('id');
  let sortOrder = $state<'asc' | 'desc'>('desc');

  // 加载状态
  let loading = $state(false);

  // 防抖
  let searchTimeout: ReturnType<typeof setTimeout>;

  // 监听筛选变化
  $effect(() => {
    const query = searchQuery;
    const status = statusFilter;
    const sort = sortField;
    const order = sortOrder;

    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadData(1);
    }, 300);
  });

  async function loadData(page: number) {
    loading = true;
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      if (searchQuery) params.set('search', searchQuery);
      if (statusFilter) params.set('status', statusFilter);
      params.set('sort', sortField);
      params.set('order', sortOrder);

      const response = await api.fetch<PageData>(`/users?${params}`);
      users = response.items;
      currentPage = response.page;
      totalPages = response.total_pages;
      total = response.total;
    } finally {
      loading = false;
    }
  }

  function toggleSort(field: string) {
    if (sortField === field) {
      sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortOrder = 'asc';
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('zh-CN');
  }
</script>

<div class="space-y-4">
  <!-- 工具栏 -->
  <div class="flex flex-col sm:flex-row gap-4 justify-between">
    <div class="flex flex-col sm:flex-row gap-4">
      <Input
        placeholder="搜索..."
        bind:value={searchQuery}
        class="sm:w-64"
      />
      <Select.Root bind:value={statusFilter}>
        <Select.Trigger class="w-full sm:w-32">
          <Select.Value placeholder="状态" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="">全部</Select.Item>
          <Select.Item value="active">活跃</Select.Item>
          <Select.Item value="inactive">停用</Select.Item>
        </Select.Content>
      </Select.Root>
    </div>

    <Button>新建用户</Button>
  </div>

  <!-- 表格 -->
  <div class="border rounded-lg overflow-hidden">
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.Head
            class="cursor-pointer hover:bg-muted"
            onclick={() => toggleSort('id')}
          >
            ID {sortField === 'id' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
          </Table.Head>
          <Table.Head
            class="cursor-pointer hover:bg-muted"
            onclick={() => toggleSort('name')}
          >
            姓名 {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
          </Table.Head>
          <Table.Head>邮箱</Table.Head>
          <Table.Head>状态</Table.Head>
          <Table.Head
            class="cursor-pointer hover:bg-muted"
            onclick={() => toggleSort('createdAt')}
          >
            创建时间 {sortField === 'createdAt' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
          </Table.Head>
          <Table.Head class="w-24">操作</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body class={loading ? 'opacity-50' : ''}>
        {#each users as user}
          <Table.Row>
            <Table.Cell>{user.id}</Table.Cell>
            <Table.Cell class="font-medium">{user.name}</Table.Cell>
            <Table.Cell>{user.email}</Table.Cell>
            <Table.Cell>
              <span class={`px-2 py-1 rounded-full text-xs ${
                user.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {user.status === 'active' ? '活跃' : '停用'}
              </span>
            </Table.Cell>
            <Table.Cell>{formatDate(user.createdAt)}</Table.Cell>
            <Table.Cell>
              <Button size="sm" variant="ghost">编辑</Button>
            </Table.Cell>
          </Table.Row>
        {:else}
          <Table.Row>
            <Table.Cell colspan={6} class="text-center py-8 text-muted-foreground">
              暂无数据
            </Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </div>

  <!-- 分页 -->
  <div class="flex items-center justify-between">
    <span class="text-sm text-muted-foreground">
      共 {total} 条
    </span>
    <div class="flex gap-1">
      <Button
        size="sm"
        variant="outline"
        disabled={currentPage === 1 || loading}
        onclick={() => loadData(currentPage - 1)}
      >
        上一页
      </Button>
      <span class="px-3 py-1 text-sm">
        {currentPage} / {totalPages}
      </span>
      <Button
        size="sm"
        variant="outline"
        disabled={currentPage === totalPages || loading}
        onclick={() => loadData(currentPage + 1)}
      >
        下一页
      </Button>
    </div>
  </div>
</div>
```

## 注意事项

::: warning 重要
1. 使用 `$effect` 同步 SSR 数据
2. 搜索使用防抖，避免频繁请求
3. 加载时显示 loading 状态
4. 空数据时显示友好提示
:::

::: tip 最佳实践
1. 分页、排序、筛选参数通过 URL 传递
2. 移动端考虑使用卡片视图替代表格
3. 固定列宽避免布局抖动
4. 状态使用颜色标签提高可读性
:::
