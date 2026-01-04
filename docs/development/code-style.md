# 代码规范

## Python 后端

### 类型提示

所有函数必须使用类型提示：

```python
# ✅ 正确
def get_user(user_id: int, session: Session) -> User | None:
    return session.get(User, user_id)

# ❌ 错误
def get_user(user_id, session):
    return session.get(User, user_id)
```

### 时间处理

使用 timezone-aware UTC 时间：

```python
from datetime import datetime, timezone

# ✅ 正确
def utc_now() -> datetime:
    return datetime.now(timezone.utc)

# ❌ 错误 - 已废弃
datetime.utcnow()
```

### 数据模型

使用 SQLModel 定义模型：

```python
from sqlmodel import SQLModel, Field
from datetime import datetime

class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    username: str = Field(unique=True, index=True)
    created_at: datetime = Field(default_factory=utc_now)
```

### 同步 vs 异步

使用同步函数配合 SQLModel Session：

```python
# ✅ 正确 - 同步函数
def get_users(session: Session) -> list[User]:
    return session.exec(select(User)).all()

# ❌ 避免 - 异步函数（除非有特殊需求）
async def get_users(session: AsyncSession) -> list[User]:
    ...
```

---

## TypeScript 前端

### 严格模式

项目启用 TypeScript 严格模式：

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

### 类型定义

优先使用 `interface`：

```typescript
// ✅ 推荐
interface User {
  id: number;
  email: string;
  username: string;
}

// 避免
type User = {
  id: number;
  email: string;
  username: string;
}
```

### 避免 any

```typescript
// ❌ 错误
function process(data: any) { ... }

// ✅ 正确
function process(data: unknown) { ... }
function process<T>(data: T) { ... }
```

---

## Svelte 5 组件

### Runes 使用

```svelte
<script lang="ts">
  // 响应式状态
  let count = $state(0);

  // 派生值
  const doubled = $derived(count * 2);

  // 副作用
  $effect(() => {
    console.log('count changed:', count);
  });
</script>
```

### Props 定义

```svelte
<script lang="ts">
  interface Props {
    title: string;
    count?: number;
    onUpdate?: (value: number) => void;
  }

  let { title, count = 0, onUpdate }: Props = $props();
</script>
```

### SSR 数据同步

```svelte
<script lang="ts">
  let { data } = $props();

  // 初始化 + 导航同步
  let items = $state(data.items);

  $effect(() => {
    items = data.items;
  });
</script>
```

---

## Tailwind CSS

### 使用原生类

```svelte
<!-- ✅ 推荐 - 使用原生类 -->
<div class="w-45 p-4 mt-6">  <!-- w-45 = 180px -->

<!-- ❌ 避免 - 任意值 -->
<div class="w-[180px] p-[16px] mt-[24px]">
```

### 宽度换算

`w-{n}` = `n * 4px`

| 类名 | 像素值 |
|------|--------|
| w-40 | 160px |
| w-45 | 180px |
| w-60 | 240px |
| w-80 | 320px |

---

## shadcn-svelte 组件

### 命名空间导入

复杂组件使用命名空间导入：

```svelte
<script lang="ts">
  import * as Card from '$lib/components/ui/card/index.js';
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import * as Form from '$lib/components/ui/form/index.js';
  import * as Table from '$lib/components/ui/table/index.js';
</script>

<Card.Root>
  <Card.Header>
    <Card.Title>标题</Card.Title>
  </Card.Header>
  <Card.Content>内容</Card.Content>
</Card.Root>
```

### 直接导入

简单组件直接导入：

```svelte
<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
</script>
```

---

## Git 提交规范

### 提交消息格式

```
<type>: <description>

<body> (可选)
```

### 类型

| 类型 | 说明 |
|------|------|
| feat | 新功能 |
| fix | Bug 修复 |
| docs | 文档更新 |
| style | 样式调整（不影响代码逻辑） |
| refactor | 重构（不是新功能也不是修复） |
| test | 测试相关 |
| chore | 构建/工具/依赖更新 |

### 示例

```bash
git commit -m "feat: add user profile page"
git commit -m "fix: correct login redirect issue"
git commit -m "docs: update API documentation"
git commit -m "style: adjust button spacing"
git commit -m "refactor: extract auth service"
git commit -m "chore: upgrade dependencies"
```

---

## 文件命名

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `UserProfile.svelte` |
| 工具文件 | kebab-case | `date-utils.ts` |
| 路由文件 | kebab-case | `user-profile/+page.svelte` |
| Python 文件 | snake_case | `user_service.py` |
