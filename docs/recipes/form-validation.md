# 表单验证方案

## 技术选型

| 库 | 作用 |
|----|------|
| superforms | 表单状态管理、提交处理 |
| Zod | Schema 验证、类型推断 |
| shadcn-svelte Form | UI 组件 |

## 基础表单结构

### 1. 定义 Schema 和服务端逻辑

```typescript
// +page.server.ts
import { z } from 'zod';
import { superValidate, fail } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';

// 定义验证 Schema
const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(8, '密码至少 8 位'),
});

// 导出类型供组件使用
export type LoginSchema = typeof loginSchema;

export const load = async () => {
  // 创建空表单
  const form = await superValidate(zod(loginSchema));
  return { form };
};

export const actions = {
  default: async ({ request }) => {
    const form = await superValidate(request, zod(loginSchema));

    // 验证失败
    if (!form.valid) {
      return fail(400, { form });
    }

    // 处理登录逻辑...
    const { email, password } = form.data;

    // 返回成功
    return { form };
  },
};
```

### 2. 表单组件

```svelte
<!-- +page.svelte -->
<script lang="ts">
  import { superForm } from 'sveltekit-superforms';
  import { zodClient } from 'sveltekit-superforms/adapters';
  import { z } from 'zod';
  import * as Form from '$lib/components/ui/form/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';

  const loginSchema = z.object({
    email: z.string().email('请输入有效的邮箱地址'),
    password: z.string().min(8, '密码至少 8 位'),
  });

  let { data } = $props();

  const form = superForm(data.form, {
    validators: zodClient(loginSchema),
  });

  const { form: formData, enhance, errors, submitting } = form;
</script>

<form method="POST" use:enhance class="space-y-4">
  <Form.Field {form} name="email">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>邮箱</Form.Label>
        <Input
          {...props}
          type="email"
          placeholder="your@email.com"
          bind:value={$formData.email}
        />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="password">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>密码</Form.Label>
        <Input
          {...props}
          type="password"
          placeholder="••••••••"
          bind:value={$formData.password}
        />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Button type="submit" class="w-full" disabled={$submitting}>
    {$submitting ? '登录中...' : '登录'}
  </Button>
</form>
```

## 常见验证规则

### 字符串验证

```typescript
const schema = z.object({
  // 必填
  name: z.string().min(1, '请输入姓名'),

  // 邮箱
  email: z.string().email('邮箱格式不正确'),

  // 长度限制
  username: z.string()
    .min(3, '用户名至少 3 位')
    .max(20, '用户名最多 20 位'),

  // 正则匹配
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),

  // 可选字段
  nickname: z.string().optional(),

  // 带默认值
  role: z.string().default('user'),
});
```

### 密码验证

```typescript
const passwordSchema = z.object({
  password: z.string()
    .min(8, '密码至少 8 位')
    .regex(/[A-Z]/, '需要包含大写字母')
    .regex(/[a-z]/, '需要包含小写字母')
    .regex(/[0-9]/, '需要包含数字'),

  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
});
```

### 数字验证

```typescript
const schema = z.object({
  // 整数
  age: z.number().int('请输入整数').min(0, '年龄不能为负'),

  // 范围
  score: z.number().min(0).max(100),

  // 正数
  price: z.number().positive('价格必须大于 0'),

  // 从字符串转换
  quantity: z.coerce.number().int().min(1),
});
```

### 日期验证

```typescript
const schema = z.object({
  // 日期字符串
  birthDate: z.string().date('请选择有效日期'),

  // Date 对象
  createdAt: z.date(),

  // 日期范围
  eventDate: z.coerce.date()
    .min(new Date(), '日期不能早于今天'),
});
```

### 枚举和选择

```typescript
const schema = z.object({
  // 枚举
  status: z.enum(['active', 'inactive', 'pending']),

  // 带提示
  role: z.enum(['admin', 'user', 'guest'], {
    errorMap: () => ({ message: '请选择有效的角色' }),
  }),
});
```

## 复杂表单示例

### 注册表单

```svelte
<script lang="ts">
  import { superForm } from 'sveltekit-superforms';
  import { zodClient } from 'sveltekit-superforms/adapters';
  import { z } from 'zod';
  import * as Form from '$lib/components/ui/form/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import * as Select from '$lib/components/ui/select/index.js';

  const registerSchema = z.object({
    email: z.string().email('请输入有效的邮箱'),
    username: z.string()
      .min(3, '用户名至少 3 位')
      .max(20, '用户名最多 20 位')
      .regex(/^[a-zA-Z0-9_]+$/, '只能包含字母、数字和下划线'),
    password: z.string()
      .min(8, '密码至少 8 位')
      .regex(/[A-Z]/, '需要包含大写字母')
      .regex(/[0-9]/, '需要包含数字'),
    confirmPassword: z.string(),
    role: z.enum(['user', 'admin']),
    agreeTerms: z.boolean().refine(val => val === true, {
      message: '请同意服务条款',
    }),
  }).refine(data => data.password === data.confirmPassword, {
    message: '两次密码不一致',
    path: ['confirmPassword'],
  });

  let { data } = $props();

  const form = superForm(data.form, {
    validators: zodClient(registerSchema),
  });

  const { form: formData, enhance, errors, submitting } = form;

  // Select 组件需要的选项
  const roleOptions = [
    { value: 'user', label: '普通用户' },
    { value: 'admin', label: '管理员' },
  ];
</script>

<form method="POST" use:enhance class="space-y-4 max-w-md mx-auto">
  <Form.Field {form} name="email">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>邮箱</Form.Label>
        <Input {...props} type="email" bind:value={$formData.email} />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="username">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>用户名</Form.Label>
        <Input {...props} bind:value={$formData.username} />
      {/snippet}
    </Form.Control>
    <Form.Description>3-20 位，只能包含字母、数字和下划线</Form.Description>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="password">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>密码</Form.Label>
        <Input {...props} type="password" bind:value={$formData.password} />
      {/snippet}
    </Form.Control>
    <Form.Description>至少 8 位，包含大写字母和数字</Form.Description>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="confirmPassword">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>确认密码</Form.Label>
        <Input {...props} type="password" bind:value={$formData.confirmPassword} />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="role">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>角色</Form.Label>
        <Select.Root bind:value={$formData.role}>
          <Select.Trigger class="w-full">
            <Select.Value placeholder="选择角色" />
          </Select.Trigger>
          <Select.Content>
            {#each roleOptions as option}
              <Select.Item value={option.value}>{option.label}</Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Form.Field {form} name="agreeTerms">
    <Form.Control>
      {#snippet children({ props })}
        <div class="flex items-center gap-2">
          <input
            {...props}
            type="checkbox"
            bind:checked={$formData.agreeTerms}
            class="w-4 h-4"
          />
          <Form.Label class="text-sm font-normal">
            我已阅读并同意 <a href="/terms" class="text-primary hover:underline">服务条款</a>
          </Form.Label>
        </div>
      {/snippet}
    </Form.Control>
    <Form.FieldErrors />
  </Form.Field>

  <Button type="submit" class="w-full" disabled={$submitting}>
    {$submitting ? '注册中...' : '注册'}
  </Button>
</form>
```

## 表单提交处理

### 成功后跳转

```typescript
const form = superForm(data.form, {
  validators: zodClient(schema),
  onResult: ({ result }) => {
    if (result.type === 'success') {
      goto('/dashboard');
    }
  },
});
```

### 显示成功消息

```svelte
<script lang="ts">
  const form = superForm(data.form, {
    validators: zodClient(schema),
    onResult: ({ result }) => {
      if (result.type === 'success') {
        showToast('保存成功！');
      }
    },
    onError: ({ result }) => {
      showToast('保存失败：' + result.error.message, 'error');
    },
  });
</script>
```

### 刷新数据

```typescript
import { invalidateAll } from '$app/navigation';

const form = superForm(data.form, {
  validators: zodClient(schema),
  onResult: async ({ result }) => {
    if (result.type === 'success') {
      await invalidateAll();  // 刷新页面数据
    }
  },
});
```

## 注意事项

::: warning 重要
1. Schema 需要在服务端和客户端都定义（或共享）
2. 使用 `zodClient` 启用客户端验证
3. 服务端验证始终执行，客户端验证可选
:::

::: tip 最佳实践
1. 将 Schema 定义在单独的文件中，便于复用
2. 使用 `Form.Description` 提供输入提示
3. 使用 `Form.FieldErrors` 显示字段错误
4. 提交按钮显示 loading 状态
:::
