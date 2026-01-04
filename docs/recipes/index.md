# 开发方案参考

本章节提供常见功能的实现方案，包含完整代码示例，可直接用于项目开发。

## 方案索引

| 方案 | 描述 | 难度 |
|------|------|------|
| [响应式设计](./responsive-design) | Tailwind 断点、移动优先、布局模式 | 基础 |
| [表单验证](./form-validation) | superforms + Zod 验证、错误提示 | 中级 |
| [Dialog 嵌套表单](./dialog-form) | 弹窗内表单、编辑模式、提交处理 | 中级 |
| [数据表格](./data-table) | 分页、排序、筛选、响应式 | 高级 |

## 使用说明

每个方案包含：

1. **场景说明** - 适用场景和设计思路
2. **基础用法** - 最简实现代码
3. **完整示例** - 可直接使用的完整组件
4. **注意事项** - 常见问题和最佳实践

## 技术栈

这些方案基于以下技术栈：

- **Svelte 5** - Runes 响应式系统
- **Tailwind CSS** - 实用优先 CSS
- **shadcn-svelte** - UI 组件库
- **superforms** - 表单状态管理
- **Zod** - Schema 验证

## 组件导入约定

```svelte
<script lang="ts">
  // 命名空间导入（复杂组件）
  import * as Card from '$lib/components/ui/card/index.js';
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import * as Form from '$lib/components/ui/form/index.js';
  import * as Table from '$lib/components/ui/table/index.js';
  import * as Select from '$lib/components/ui/select/index.js';

  // 直接导入（简单组件）
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
</script>
```

## 快速开始

选择你需要的方案，复制代码到项目中，根据需要调整即可。
