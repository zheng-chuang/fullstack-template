# Dialog 嵌套表单

## 场景说明

Dialog 嵌套表单常用于：
- 新建/编辑数据的弹窗
- 确认操作前的表单输入
- 不离开当前页面的快速操作

## 基础 Dialog 表单

```svelte
<script lang="ts">
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import * as Form from '$lib/components/ui/form/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { superForm } from 'sveltekit-superforms';
  import { zodClient } from 'sveltekit-superforms/adapters';
  import { z } from 'zod';

  const schema = z.object({
    name: z.string().min(1, '请输入名称'),
    description: z.string().optional(),
  });

  let { data } = $props();
  let open = $state(false);

  const form = superForm(data.form, {
    validators: zodClient(schema),
    onResult: ({ result }) => {
      if (result.type === 'success') {
        open = false;  // 成功后关闭 Dialog
      }
    },
  });

  const { form: formData, enhance, submitting, reset } = form;

  // 打开 Dialog 时重置表单
  function openDialog() {
    reset();
    open = true;
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger asChild let:builder>
    <Button builders={[builder]} onclick={openDialog}>新建项目</Button>
  </Dialog.Trigger>

  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>新建项目</Dialog.Title>
      <Dialog.Description>
        填写项目信息，点击保存创建新项目。
      </Dialog.Description>
    </Dialog.Header>

    <form method="POST" use:enhance class="space-y-4">
      <Form.Field {form} name="name">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>名称</Form.Label>
            <Input {...props} bind:value={$formData.name} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Form.Field {form} name="description">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>描述（可选）</Form.Label>
            <Input {...props} bind:value={$formData.description} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Dialog.Footer class="gap-2">
        <Button type="button" variant="outline" onclick={() => open = false}>
          取消
        </Button>
        <Button type="submit" disabled={$submitting}>
          {$submitting ? '保存中...' : '保存'}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
```

## 编辑模式

```svelte
<script lang="ts">
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import * as Form from '$lib/components/ui/form/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { superForm } from 'sveltekit-superforms';
  import { zodClient } from 'sveltekit-superforms/adapters';
  import { z } from 'zod';

  interface Item {
    id: number;
    name: string;
    description: string;
  }

  const schema = z.object({
    id: z.number().optional(),
    name: z.string().min(1, '请输入名称'),
    description: z.string().optional(),
  });

  let { data } = $props();
  let open = $state(false);
  let isEdit = $state(false);
  let editingItem = $state<Item | null>(null);

  const form = superForm(data.form, {
    validators: zodClient(schema),
    onResult: ({ result }) => {
      if (result.type === 'success') {
        open = false;
        editingItem = null;
      }
    },
  });

  const { form: formData, enhance, submitting, reset } = form;

  // 新建
  function openCreate() {
    isEdit = false;
    editingItem = null;
    reset();
    open = true;
  }

  // 编辑
  function openEdit(item: Item) {
    isEdit = true;
    editingItem = item;
    // 填充表单数据
    $formData.id = item.id;
    $formData.name = item.name;
    $formData.description = item.description || '';
    open = true;
  }
</script>

<Button onclick={openCreate}>新建</Button>

<!-- 假设有一个列表 -->
{#each data.items as item}
  <Button variant="ghost" size="sm" onclick={() => openEdit(item)}>
    编辑
  </Button>
{/each}

<Dialog.Root bind:open>
  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>{isEdit ? '编辑项目' : '新建项目'}</Dialog.Title>
    </Dialog.Header>

    <form method="POST" action={isEdit ? '?/update' : '?/create'} use:enhance class="space-y-4">
      {#if isEdit}
        <input type="hidden" name="id" value={$formData.id} />
      {/if}

      <Form.Field {form} name="name">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>名称</Form.Label>
            <Input {...props} bind:value={$formData.name} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Form.Field {form} name="description">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>描述</Form.Label>
            <Input {...props} bind:value={$formData.description} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Dialog.Footer class="gap-2">
        <Button type="button" variant="outline" onclick={() => open = false}>
          取消
        </Button>
        <Button type="submit" disabled={$submitting}>
          {$submitting ? '保存中...' : (isEdit ? '更新' : '创建')}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
```

## 带服务端逻辑的完整示例

### 服务端 (+page.server.ts)

```typescript
import { z } from 'zod';
import { superValidate, fail } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';

const itemSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, '请输入名称'),
  description: z.string().optional(),
});

export const load = async () => {
  const form = await superValidate(zod(itemSchema));
  const items = await getItems();  // 获取列表数据
  return { form, items };
};

export const actions = {
  create: async ({ request }) => {
    const form = await superValidate(request, zod(itemSchema));
    if (!form.valid) return fail(400, { form });

    await createItem(form.data);
    return { form };
  },

  update: async ({ request }) => {
    const form = await superValidate(request, zod(itemSchema));
    if (!form.valid) return fail(400, { form });
    if (!form.data.id) return fail(400, { form });

    await updateItem(form.data.id, form.data);
    return { form };
  },

  delete: async ({ request }) => {
    const formData = await request.formData();
    const id = Number(formData.get('id'));

    await deleteItem(id);
    return { success: true };
  },
};
```

### 客户端 (+page.svelte)

```svelte
<script lang="ts">
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import * as Form from '$lib/components/ui/form/index.js';
  import * as Table from '$lib/components/ui/table/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { superForm } from 'sveltekit-superforms';
  import { zodClient } from 'sveltekit-superforms/adapters';
  import { invalidateAll } from '$app/navigation';
  import { z } from 'zod';

  interface Item {
    id: number;
    name: string;
    description: string;
  }

  const schema = z.object({
    id: z.number().optional(),
    name: z.string().min(1, '请输入名称'),
    description: z.string().optional(),
  });

  let { data } = $props();

  // SSR 数据同步
  let items = $state(data.items);
  $effect(() => {
    items = data.items;
  });

  let open = $state(false);
  let isEdit = $state(false);
  let deleteDialogOpen = $state(false);
  let deletingId = $state<number | null>(null);

  const form = superForm(data.form, {
    validators: zodClient(schema),
    onResult: async ({ result }) => {
      if (result.type === 'success') {
        open = false;
        await invalidateAll();  // 刷新数据
      }
    },
  });

  const { form: formData, enhance, submitting, reset } = form;

  function openCreate() {
    isEdit = false;
    reset();
    open = true;
  }

  function openEdit(item: Item) {
    isEdit = true;
    $formData.id = item.id;
    $formData.name = item.name;
    $formData.description = item.description || '';
    open = true;
  }

  function confirmDelete(id: number) {
    deletingId = id;
    deleteDialogOpen = true;
  }
</script>

<div class="space-y-4">
  <div class="flex justify-between items-center">
    <h1 class="text-2xl font-bold">项目列表</h1>
    <Button onclick={openCreate}>新建项目</Button>
  </div>

  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>ID</Table.Head>
        <Table.Head>名称</Table.Head>
        <Table.Head>描述</Table.Head>
        <Table.Head class="w-32">操作</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each items as item}
        <Table.Row>
          <Table.Cell>{item.id}</Table.Cell>
          <Table.Cell>{item.name}</Table.Cell>
          <Table.Cell>{item.description || '-'}</Table.Cell>
          <Table.Cell>
            <div class="flex gap-2">
              <Button size="sm" variant="ghost" onclick={() => openEdit(item)}>
                编辑
              </Button>
              <Button size="sm" variant="ghost" class="text-destructive" onclick={() => confirmDelete(item.id)}>
                删除
              </Button>
            </div>
          </Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</div>

<!-- 新建/编辑 Dialog -->
<Dialog.Root bind:open>
  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>{isEdit ? '编辑项目' : '新建项目'}</Dialog.Title>
    </Dialog.Header>

    <form method="POST" action={isEdit ? '?/update' : '?/create'} use:enhance class="space-y-4">
      {#if isEdit}
        <input type="hidden" name="id" value={$formData.id} />
      {/if}

      <Form.Field {form} name="name">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>名称</Form.Label>
            <Input {...props} bind:value={$formData.name} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Form.Field {form} name="description">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>描述</Form.Label>
            <Input {...props} bind:value={$formData.description} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>

      <Dialog.Footer class="gap-2">
        <Button type="button" variant="outline" onclick={() => open = false}>
          取消
        </Button>
        <Button type="submit" disabled={$submitting}>
          {$submitting ? '保存中...' : '保存'}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>

<!-- 删除确认 Dialog -->
<Dialog.Root bind:open={deleteDialogOpen}>
  <Dialog.Content class="sm:max-w-sm">
    <Dialog.Header>
      <Dialog.Title>确认删除</Dialog.Title>
      <Dialog.Description>
        此操作不可撤销，确定要删除吗？
      </Dialog.Description>
    </Dialog.Header>

    <form method="POST" action="?/delete" on:submit={() => { deleteDialogOpen = false; invalidateAll(); }}>
      <input type="hidden" name="id" value={deletingId} />
      <Dialog.Footer class="gap-2">
        <Button type="button" variant="outline" onclick={() => deleteDialogOpen = false}>
          取消
        </Button>
        <Button type="submit" variant="destructive">
          删除
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
```

## 注意事项

::: warning 重要
1. 打开 Dialog 前重置表单，避免残留数据
2. 成功提交后关闭 Dialog 并刷新数据
3. 编辑模式使用 hidden input 传递 ID
4. 删除操作需要二次确认
:::

::: tip 最佳实践
1. 使用 `bind:open` 控制 Dialog 开关
2. 取消按钮使用 `type="button"` 避免触发提交
3. 调用 `invalidateAll()` 刷新页面数据
4. 提交按钮显示 loading 状态
:::
