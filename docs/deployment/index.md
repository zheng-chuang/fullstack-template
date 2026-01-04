# Docker 部署

## 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Docker Compose                         │
│                                                             │
│  ┌─────────────────┐         ┌─────────────────┐           │
│  │    frontend     │────────►│    backend      │           │
│  │   (Node.js)     │         │   (Python)      │           │
│  │   Port: 3000    │         │   Port: 8000    │           │
│  └─────────────────┘         └─────────────────┘           │
│          │                           │                      │
│          │                           │                      │
│          ▼                           ▼                      │
│    外部访问:3000              /data/app.db (SQLite)         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 快速部署

### 1. 配置环境变量

```bash
# 复制模板
cp .env.example .env

# 编辑配置（特别是 SECRET_KEY）
nano .env
```

### 2. 构建并启动

```bash
# 构建镜像并启动
docker-compose up -d --build

# 查看状态
docker-compose ps
```

### 3. 验证部署

```bash
# 检查后端健康状态
curl http://localhost:8000/api/health

# 访问前端
open http://localhost:3000
```

## Docker Compose 配置

```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - DATABASE_URL=sqlite:////data/app.db
    volumes:
      - ./data:/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    environment:
      - BACKEND_URL=http://backend:8000
      - ORIGIN=${ORIGIN:-http://localhost:3000}
    ports:
      - "3000:3000"
    depends_on:
      backend:
        condition: service_healthy
```

## 服务说明

### Backend 服务

| 配置项 | 说明 |
|--------|------|
| 基础镜像 | Python 3.11 slim |
| 暴露端口 | 8000（内部） |
| 数据持久化 | `/data/app.db` |
| 健康检查 | `/api/health` |

### Frontend 服务

| 配置项 | 说明 |
|--------|------|
| 基础镜像 | Node 20 Alpine |
| 暴露端口 | 3000 |
| 依赖 | backend 服务健康后启动 |

## 数据持久化

SQLite 数据库挂载到主机：

```yaml
volumes:
  - ./data:/data
```

数据库文件位置：`./data/app.db`

### 备份数据

```bash
# 备份
cp ./data/app.db ./data/app.db.backup

# 恢复
cp ./data/app.db.backup ./data/app.db
docker-compose restart backend
```

## 常用操作

### 查看日志

```bash
# 所有服务
docker-compose logs -f

# 特定服务
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 重启服务

```bash
# 重启所有
docker-compose restart

# 重启特定服务
docker-compose restart backend
```

### 更新部署

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker-compose up -d --build
```

### 停止服务

```bash
# 停止
docker-compose stop

# 停止并删除容器
docker-compose down

# 完全清理（包括数据卷）
docker-compose down -v
```

## 生产环境配置

### Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### HTTPS 配置

使用 Certbot 获取证书：

```bash
# 安装 Certbot
apt install certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d your-domain.com
```

### 环境变量配置

生产环境必须配置：

```bash
# .env 文件
SECRET_KEY=<生成随机密钥>
ORIGIN=https://your-domain.com
```

生成随机密钥：

```bash
openssl rand -hex 32
```

## 故障排查

### 服务无法启动

```bash
# 查看详细日志
docker-compose logs backend
docker-compose logs frontend

# 检查容器状态
docker-compose ps
```

### 数据库连接失败

```bash
# 检查数据目录权限
ls -la ./data/

# 确保目录存在
mkdir -p ./data
chmod 755 ./data
```

### 前端无法连接后端

```bash
# 检查后端健康状态
docker-compose exec frontend wget -q -O - http://backend:8000/api/health

# 检查网络
docker network ls
docker network inspect fullstack-template_default
```

## 下一步

- [环境变量](./env-variables) - 详细的环境变量配置
