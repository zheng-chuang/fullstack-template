# 环境变量

## 变量一览

| 变量名 | 描述 | 默认值 | 必填 | 使用位置 |
|--------|------|--------|------|----------|
| `SECRET_KEY` | JWT 签名密钥 | - | 是 | 后端 |
| `DATABASE_URL` | 数据库连接字符串 | `sqlite:///./app.db` | 否 | 后端 |
| `BACKEND_URL` | 后端服务地址 | `http://localhost:8000` | 否 | 前端 |
| `ORIGIN` | 前端域名 | - | 是 (生产) | 前端 |

## 后端环境变量

### SECRET_KEY

JWT Token 签名密钥。

```bash
# 生成随机密钥
openssl rand -hex 32
```

::: danger 安全警告
- 生产环境必须使用强随机密钥
- 不要将密钥提交到版本控制
- 定期轮换密钥
:::

### DATABASE_URL

数据库连接字符串。

```bash
# SQLite（开发）
DATABASE_URL=sqlite:///./app.db

# SQLite（Docker）
DATABASE_URL=sqlite:////data/app.db

# PostgreSQL（生产推荐）
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

## 前端环境变量

### BACKEND_URL

后端 API 服务地址。

```bash
# 本地开发
BACKEND_URL=http://localhost:8000

# Docker 内部通信
BACKEND_URL=http://backend:8000

# 生产环境（如果分离部署）
BACKEND_URL=https://api.your-domain.com
```

### ORIGIN

SvelteKit CSRF 保护所需的前端域名。

```bash
# 开发
ORIGIN=http://localhost:5173

# Docker
ORIGIN=http://localhost:3000

# 生产
ORIGIN=https://your-domain.com
```

## 配置文件模板

### .env.example

```bash
# Backend
SECRET_KEY=your-secret-key-change-in-production
DATABASE_URL=sqlite:///./app.db

# Frontend (for Docker)
BACKEND_URL=http://backend:8000
ORIGIN=http://localhost:3000
```

## 不同环境配置

### 开发环境

```bash
# .env
SECRET_KEY=dev-secret-key-not-for-production
DATABASE_URL=sqlite:///./app.db
```

无需配置 `BACKEND_URL` 和 `ORIGIN`，使用默认值。

### Docker 环境

```bash
# .env
SECRET_KEY=<random-32-char-string>
DATABASE_URL=sqlite:////data/app.db
BACKEND_URL=http://backend:8000
ORIGIN=http://localhost:3000
```

### 生产环境

```bash
# .env
SECRET_KEY=<random-32-char-string>
DATABASE_URL=postgresql://user:password@db:5432/app
BACKEND_URL=http://backend:8000
ORIGIN=https://your-domain.com
```

## Docker Compose 中使用

```yaml
services:
  backend:
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - DATABASE_URL=${DATABASE_URL:-sqlite:////data/app.db}

  frontend:
    environment:
      - BACKEND_URL=${BACKEND_URL:-http://backend:8000}
      - ORIGIN=${ORIGIN:-http://localhost:3000}
```

## 安全最佳实践

### 1. 不要提交敏感信息

```gitignore
# .gitignore
.env
.env.local
.env.production
```

### 2. 使用环境变量管理工具

生产环境考虑使用：
- Docker Secrets
- AWS Secrets Manager
- HashiCorp Vault
- 1Password Secrets Automation

### 3. 定期轮换密钥

定期更换 `SECRET_KEY`，注意：
- 更换后所有现有 Token 失效
- 用户需要重新登录

### 4. 最小权限原则

数据库用户只授予必要权限：

```sql
-- PostgreSQL 示例
CREATE USER app_user WITH PASSWORD 'password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
```

## 故障排查

### 环境变量未生效

```bash
# 检查 Docker 环境变量
docker-compose exec backend env | grep SECRET_KEY
docker-compose exec frontend env | grep ORIGIN

# 重新加载配置
docker-compose down
docker-compose up -d
```

### ORIGIN 配置错误

如果出现 CSRF 错误，检查：

1. `ORIGIN` 是否与访问 URL 完全匹配
2. 包括协议（http/https）
3. 不包含尾部斜杠

```bash
# ✅ 正确
ORIGIN=https://example.com

# ❌ 错误
ORIGIN=https://example.com/
ORIGIN=example.com
```
