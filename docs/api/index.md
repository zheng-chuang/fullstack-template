# API 文档

## 概述

后端 API 基于 FastAPI 构建，自动生成 OpenAPI 文档。

### 访问 API 文档

- **开发环境**：http://localhost:8000/docs
- **Redoc 格式**：http://localhost:8000/redoc

### 基础 URL

| 环境 | URL |
|------|-----|
| 开发 | `http://localhost:8000/api` |
| 生产 | `https://your-domain.com/api` |

## 端点汇总

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| `GET` | `/api/health` | 健康检查 | 否 |
| `POST` | `/api/auth/register` | 用户注册 | 否 |
| `POST` | `/api/auth/login` | 用户登录 | 否 |
| `GET` | `/api/auth/me` | 获取当前用户 | 是 |

## 认证机制

### JWT Token

- **算法**：HS256
- **有效期**：7 天
- **存储**：httpOnly Cookie

### 请求认证

需要认证的接口，Token 会自动通过 Cookie 发送，无需手动添加 Header。

如需手动传递：

```http
Authorization: Bearer <token>
```

## 通用响应格式

### 成功响应

```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "user",
  ...
}
```

### 错误响应

```json
{
  "detail": "错误描述信息"
}
```

### HTTP 状态码

| 状态码 | 含义 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证或 Token 无效 |
| 404 | 资源不存在 |
| 422 | 验证错误 |
| 500 | 服务器内部错误 |

## 下一步

- [认证 API](./auth) - 详细的认证接口说明
