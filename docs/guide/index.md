# 快速开始

本指南帮助你在 5 分钟内启动项目。

## 环境要求

- Python 3.11+
- Node.js 20+
- [uv](https://docs.astral.sh/uv/) (Python 包管理器)

## 启动步骤

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd fullstack-template
```

### 2. 启动后端

```bash
# 安装依赖
uv sync

# 启动开发服务器
uv run uvicorn app.main:app --reload
```

后端服务运行在 http://localhost:8000

- API 文档：http://localhost:8000/docs
- 健康检查：http://localhost:8000/api/health

### 3. 启动前端

```bash
# 进入前端目录
cd web

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务运行在 http://localhost:5173

## 验证安装

1. 访问 http://localhost:5173 查看首页
2. 点击「注册」创建新账户
3. 登录后查看用户信息

## 下一步

- [架构设计](./architecture) - 了解系统整体架构
- [目录结构](./directory-structure) - 熟悉项目文件组织
- [开发指南](/development/) - 开始开发
