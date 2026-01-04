# 本地环境搭建

## 环境要求

| 工具 | 版本 | 说明 |
|------|------|------|
| Python | 3.11+ | 后端运行时 |
| Node.js | 20+ | 前端运行时 |
| uv | 最新 | Python 包管理器 |
| npm | 10+ | Node 包管理器 |

## 安装 uv

```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# Windows
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

## 项目设置

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd fullstack-template
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，设置必要的变量
```

### 3. 启动后端

```bash
# 安装 Python 依赖
uv sync

# 启动开发服务器（自动重载）
uv run uvicorn app.main:app --reload
```

后端服务地址：
- API：http://localhost:8000
- 文档：http://localhost:8000/docs

### 4. 启动前端

```bash
# 进入前端目录
cd web

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务地址：http://localhost:5173

## 开发服务器

### 后端热重载

使用 `--reload` 参数启动 uvicorn：

```bash
uv run uvicorn app.main:app --reload
```

修改 Python 文件后自动重启服务。

### 前端热重载

Vite 默认支持 HMR（热模块替换）：

```bash
cd web && npm run dev
```

修改 Svelte/TypeScript 文件后页面自动更新。

## 数据库

### 初始化

应用首次启动时自动创建数据库和表：

```
app.db  # SQLite 数据库文件
```

### 查看数据

```bash
# 查看表结构
sqlite3 app.db ".schema"

# 查看用户数据
sqlite3 app.db "SELECT * FROM users;"
```

### 重置数据库

```bash
# 删除数据库文件
rm app.db

# 重启后端，自动重建
uv run uvicorn app.main:app --reload
```

## 常见问题

### 端口被占用

```bash
# 查看端口占用（macOS/Linux）
lsof -i :8000
lsof -i :5173

# 终止进程
kill -9 <PID>
```

### 依赖安装失败

```bash
# 清除 npm 缓存
cd web && rm -rf node_modules package-lock.json && npm install

# 清除 Python 缓存
rm -rf .venv && uv sync
```

### Token 无效

开发过程中如遇到认证问题：

1. 清除浏览器 Cookie
2. 重新登录

## 下一步

- [代码规范](./code-style) - 了解项目代码规范
- [常用命令](./commands) - 开发命令速查表
