# 认证 API

## 用户注册

创建新用户账户。

### 请求

```http
POST /api/auth/register
Content-Type: application/json
```

### 请求体

```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

| 字段 | 类型 | 必填 | 描述 |
|------|------|------|------|
| email | string | 是 | 邮箱地址，必须唯一 |
| username | string | 是 | 用户名，必须唯一 |
| password | string | 是 | 密码，最少 8 位 |

### 响应

**成功 (200)**

```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**失败 (400)**

```json
{
  "detail": "Email already registered"
}
```

### 前端调用示例

```typescript
import { api } from '$lib/api';

const user = await api.register(email, username, password);
```

---

## 用户登录

验证用户凭据并获取 JWT Token。

### 请求

```http
POST /api/auth/login
Content-Type: application/json
```

### 请求体

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

| 字段 | 类型 | 必填 | 描述 |
|------|------|------|------|
| email | string | 是 | 邮箱地址 |
| password | string | 是 | 密码 |

### 响应

**成功 (200)**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer"
}
```

**失败 (401)**

```json
{
  "detail": "Incorrect email or password"
}
```

### 前端调用示例

```typescript
import { api } from '$lib/api';
import { goto } from '$app/navigation';
import { invalidateAll } from '$app/navigation';

// 登录
await api.login(email, password);

// 刷新页面数据
await invalidateAll();

// 导航到首页
goto('/');
```

::: warning 注意
登录成功后必须调用 `invalidateAll()` 刷新 SSR 数据，否则页面状态不会更新。
:::

---

## 获取当前用户

获取当前登录用户的信息。

### 请求

```http
GET /api/auth/me
Authorization: Bearer <token>
```

### 响应

**成功 (200)**

```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**失败 (401)**

```json
{
  "detail": "Could not validate credentials"
}
```

### 前端调用示例

```typescript
import { api } from '$lib/api';

const user = await api.getMe();
```

---

## 健康检查

检查 API 服务是否正常运行。

### 请求

```http
GET /api/health
```

### 响应

**成功 (200)**

```json
{
  "status": "healthy"
}
```

---

## 错误处理

### 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| Email already registered | 邮箱已被注册 | 使用其他邮箱 |
| Incorrect email or password | 凭据错误 | 检查邮箱和密码 |
| Could not validate credentials | Token 无效或过期 | 重新登录 |
| User not found | 用户不存在 | 检查用户是否存在 |

### 前端错误处理

```typescript
try {
  await api.login(email, password);
} catch (error) {
  if (error instanceof Error) {
    // 显示错误信息
    errorMessage = error.message;
  }
}
```

## 数据模型

### User

```typescript
interface User {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;  // ISO 8601 格式
}
```

### Token

```typescript
interface Token {
  access_token: string;
  token_type: "bearer";
}
```
