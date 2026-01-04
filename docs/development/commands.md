# 常用命令

## 后端命令

### 启动开发服务器

```bash
uv run uvicorn app.main:app --reload
```

### 依赖管理

```bash
# 安装所有依赖
uv sync

# 添加依赖
uv add fastapi

# 添加开发依赖
uv add --dev pytest

# 查看已安装依赖
uv pip list
```

### 代码检查

```bash
# Ruff 检查
uv run ruff check .

# Ruff 自动修复
uv run ruff check . --fix

# 类型检查
uv run mypy app/
```

### 测试

```bash
# 运行所有测试
uv run pytest

# 运行特定测试
uv run pytest tests/test_auth.py

# 显示详细输出
uv run pytest -v
```

### 数据库操作

```bash
# 查看表结构
sqlite3 app.db ".schema"

# 查看表列表
sqlite3 app.db ".tables"

# 查询数据
sqlite3 app.db "SELECT * FROM users;"

# 删除数据库（重置）
rm app.db
```

---

## 前端命令

::: warning 注意
所有前端命令必须在 `web/` 目录下执行！
:::

### 启动开发服务器

```bash
cd web && npm run dev
```

### 依赖管理

```bash
# 安装依赖
cd web && npm install

# 添加依赖
cd web && npm install <package>

# 添加开发依赖
cd web && npm install -D <package>
```

### 代码检查

```bash
# TypeScript 检查
cd web && npm run check

# 监听模式
cd web && npm run check:watch
```

### 构建

```bash
# 生产构建
cd web && npm run build

# 预览构建结果
cd web && npm run preview
```

### shadcn-svelte 组件

```bash
# 添加组件
cd web && npx shadcn-svelte@latest add button
cd web && npx shadcn-svelte@latest add card
cd web && npx shadcn-svelte@latest add dialog
cd web && npx shadcn-svelte@latest add form
cd web && npx shadcn-svelte@latest add input
cd web && npx shadcn-svelte@latest add table
cd web && npx shadcn-svelte@latest add select

# 查看可用组件
cd web && npx shadcn-svelte@latest add --help
```

---

## Docker 命令

### 启动服务

```bash
# 启动所有服务（后台）
docker-compose up -d

# 启动并查看日志
docker-compose up

# 重新构建并启动
docker-compose up -d --build
```

### 查看状态

```bash
# 查看运行中的容器
docker-compose ps

# 查看日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 停止服务

```bash
# 停止服务
docker-compose stop

# 停止并删除容器
docker-compose down

# 停止并删除容器、网络、卷
docker-compose down -v
```

### 进入容器

```bash
# 后端容器
docker-compose exec backend bash

# 前端容器
docker-compose exec frontend sh
```

---

## Git 命令

### 常用操作

```bash
# 查看状态
git status

# 添加文件
git add .

# 提交
git commit -m "feat: add new feature"

# 推送
git push origin main
```

### 分支操作

```bash
# 创建并切换分支
git checkout -b feature/new-feature

# 切换分支
git checkout main

# 合并分支
git merge feature/new-feature
```

---

## 命令速查表

| 任务 | 命令 |
|------|------|
| 启动后端 | `uv run uvicorn app.main:app --reload` |
| 启动前端 | `cd web && npm run dev` |
| 后端依赖安装 | `uv sync` |
| 前端依赖安装 | `cd web && npm install` |
| TypeScript 检查 | `cd web && npm run check` |
| 生产构建 | `cd web && npm run build` |
| Docker 启动 | `docker-compose up -d` |
| Docker 停止 | `docker-compose down` |
| 添加 UI 组件 | `cd web && npx shadcn-svelte@latest add <name>` |
