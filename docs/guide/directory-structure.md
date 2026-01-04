# 目录结构

## 项目根目录

```
fullstack-template/
├── .claude/                # Claude Code 配置和文档
│   ├── CLAUDE.md          # 项目配置入口
│   ├── rules/             # 开发规则
│   └── patterns/          # 代码模式
├── app/                    # FastAPI 后端
├── web/                    # SvelteKit 前端
├── docs/                   # 技术文档 (VitePress)
├── docker-compose.yml      # Docker 编排配置
├── Dockerfile.backend      # 后端 Docker 镜像
├── Dockerfile.frontend     # 前端 Docker 镜像
├── pyproject.toml          # Python 项目配置
├── .env.example            # 环境变量模板
└── README.md               # 项目说明
```

## 后端目录结构

```
app/
├── main.py                 # 应用入口
│                           # - 创建 FastAPI 实例
│                           # - 配置 CORS
│                           # - 注册路由
│                           # - 应用生命周期管理
│
├── database.py             # 数据库配置
│                           # - SQLModel 引擎创建
│                           # - 表创建函数
│                           # - Session 依赖注入
│                           # - utc_now() 时间工具
│
├── models/                 # 数据模型
│   ├── __init__.py
│   └── user.py             # 用户模型
│                           # - User: 数据库模型
│                           # - UserCreate: 请求 Schema
│                           # - UserResponse: 响应 Schema
│
├── routers/                # API 路由
│   ├── __init__.py
│   └── auth.py             # 认证路由
│                           # - POST /register
│                           # - POST /login
│                           # - GET /me
│
└── services/               # 业务逻辑
    ├── __init__.py
    └── auth.py             # 认证服务
                            # - 密码哈希/验证
                            # - JWT 创建/解析
                            # - 用户 CRUD
```

## 前端目录结构

```
web/
├── src/
│   ├── lib/                        # 共享代码
│   │   ├── api.ts                  # 客户端 API 客户端
│   │   │                           # - fetch 封装
│   │   │                           # - login/register/getMe
│   │   │
│   │   ├── server/                 # 服务端专用代码
│   │   │   └── api.ts              # 服务端 API 客户端
│   │   │                           # - 直接调用后端
│   │   │                           # - Token 透传
│   │   │
│   │   ├── utils.ts                # 工具函数
│   │   │                           # - cn(): Tailwind 类合并
│   │   │
│   │   └── components/             # UI 组件
│   │       └── ui/                 # shadcn-svelte 组件
│   │           ├── button/
│   │           ├── card/
│   │           ├── dialog/
│   │           ├── form/
│   │           ├── input/
│   │           ├── label/
│   │           ├── select/
│   │           └── table/
│   │
│   ├── routes/                     # 页面路由
│   │   ├── +layout.svelte          # 根布局
│   │   │                           # - 导航栏
│   │   │                           # - 用户状态显示
│   │   │
│   │   ├── +layout.server.ts       # 布局数据加载
│   │   │                           # - 返回 { user }
│   │   │
│   │   ├── +page.svelte            # 首页
│   │   │
│   │   ├── login/                  # 登录页
│   │   │   └── +page.svelte
│   │   │
│   │   ├── register/               # 注册页
│   │   │   └── +page.svelte
│   │   │
│   │   └── api/                    # API 代理路由
│   │       └── [...path]/
│   │           └── +server.ts      # 转发请求到后端
│   │
│   ├── app.html                    # HTML 模板
│   ├── app.css                     # 全局样式
│   ├── app.d.ts                    # TypeScript 类型
│   └── hooks.server.ts             # 服务端钩子
│                                   # - 请求拦截
│                                   # - Token 验证
│                                   # - 设置 locals.user
│
├── static/                         # 静态资源
├── package.json                    # 依赖配置
├── svelte.config.js                # Svelte 配置
├── vite.config.ts                  # Vite 配置
├── tailwind.config.js              # Tailwind 配置
└── tsconfig.json                   # TypeScript 配置
```

## 关键文件说明

### 后端

| 文件 | 职责 |
|------|------|
| `app/main.py` | 应用入口，CORS 配置，路由注册 |
| `app/database.py` | 数据库引擎和 Session 管理 |
| `app/models/user.py` | 用户数据模型和验证 Schema |
| `app/services/auth.py` | JWT 和密码处理逻辑 |
| `app/routers/auth.py` | 认证相关 API 端点 |

### 前端

| 文件 | 职责 |
|------|------|
| `web/src/hooks.server.ts` | 请求拦截，Token 验证 |
| `web/src/routes/+layout.server.ts` | 全局数据加载 |
| `web/src/lib/api.ts` | 客户端 API 调用封装 |
| `web/src/lib/server/api.ts` | 服务端 API 调用封装 |
| `web/src/routes/api/[...path]/+server.ts` | API 代理 |
