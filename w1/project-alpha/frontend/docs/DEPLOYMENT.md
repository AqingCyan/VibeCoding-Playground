# 部署文档

## 概述

本文档提供 Project Alpha 票务管理系统的生产环境部署指南。

## 目录

- [系统要求](#系统要求)
- [环境准备](#环境准备)
- [后端部署](#后端部署)
- [前端部署](#前端部署)
- [Docker 部署](#docker-部署)
- [Nginx 配置](#nginx-配置)
- [SSL/HTTPS 配置](#sslhttps-配置)
- [环境变量](#环境变量)
- [数据库迁移](#数据库迁移)
- [部署检查清单](#部署检查清单)
- [监控和日志](#监控和日志)
- [故障排除](#故障排除)

---

## 系统要求

### 最低要求
- **CPU**: 1 核
- **内存**: 1 GB
- **存储**: 10 GB
- **操作系统**: Linux (Ubuntu 20.04+, CentOS 8+) 或 macOS

### 推荐配置
- **CPU**: 2+ 核
- **内存**: 2+ GB
- **存储**: 20+ GB SSD
- **操作系统**: Ubuntu 22.04 LTS

### 软件要求
- **Node.js**: 18.x 或 20.x
- **Python**: 3.11+
- **PostgreSQL**: 15+ 或 SQLite (开发环境)
- **Nginx**: 1.18+ (可选，用于反向代理)
- **Docker**: 24+ 和 Docker Compose (可选)

---

## 环境准备

### 1. 更新系统
```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# CentOS/RHEL
sudo yum update -y
```

### 2. 安装 Node.js
```bash
# 使用 nvm (推荐)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20

# 或使用 NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node --version  # v20.x.x
npm --version   # 10.x.x
```

### 3. 安装 pnpm
```bash
npm install -g pnpm
pnpm --version  # 9.x.x
```

### 4. 安装 Python 和 pip
```bash
# Ubuntu/Debian
sudo apt install python3.11 python3.11-venv python3-pip -y

# 验证安装
python3 --version  # Python 3.11.x
pip3 --version
```

### 5. 安装 PostgreSQL
```bash
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib -y

# 启动服务
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 创建数据库和用户
sudo -u postgres psql
postgres=# CREATE DATABASE project_alpha;
postgres=# CREATE USER alpha_user WITH PASSWORD 'your_secure_password';
postgres=# GRANT ALL PRIVILEGES ON DATABASE project_alpha TO alpha_user;
postgres=# \q
```

---

## 后端部署

### 1. 克隆代码仓库
```bash
cd /var/www
sudo mkdir project-alpha
sudo chown $USER:$USER project-alpha
cd project-alpha

# 克隆代码（替换为实际仓库地址）
git clone https://github.com/your-org/project-alpha.git .
```

### 2. 创建 Python 虚拟环境
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

### 3. 安装 Python 依赖
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. 配置环境变量
```bash
# 创建 .env 文件
cp .env.example .env

# 编辑 .env
nano .env
```

`.env` 内容:
```bash
# 数据库配置
DATABASE_URL=postgresql://alpha_user:your_secure_password@localhost:5432/project_alpha

# CORS 配置（生产环境域名）
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com

# 应用配置
APP_ENV=production
DEBUG=False

# 安全配置
SECRET_KEY=your_very_secure_random_secret_key_here
```

### 5. 数据库迁移
```bash
# 如果使用 Alembic
alembic upgrade head

# 或直接运行应用创建表
python -c "from app.database import init_db; init_db()"
```

### 6. 测试后端
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 访问测试
curl http://localhost:8000/health
```

### 7. 使用 Systemd 守护进程
创建 `/etc/systemd/system/project-alpha-api.service`:
```ini
[Unit]
Description=Project Alpha API Service
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/var/www/project-alpha/backend
Environment="PATH=/var/www/project-alpha/backend/venv/bin"
ExecStart=/var/www/project-alpha/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
```

启动服务:
```bash
sudo systemctl daemon-reload
sudo systemctl start project-alpha-api
sudo systemctl enable project-alpha-api
sudo systemctl status project-alpha-api
```

---

## 前端部署

### 1. 进入前端目录
```bash
cd /var/www/project-alpha/frontend
```

### 2. 安装依赖
```bash
pnpm install --frozen-lockfile
```

### 3. 配置环境变量
```bash
# 创建 .env.production
nano .env.production
```

`.env.production` 内容:
```bash
VITE_API_BASE_URL=https://api.your-domain.com/api/v1
```

### 4. 构建生产版本
```bash
pnpm build

# 构建产物在 dist/ 目录
ls -la dist/
```

### 5. 部署静态文件
```bash
# 复制到 Nginx 服务目录
sudo mkdir -p /var/www/html/project-alpha
sudo cp -r dist/* /var/www/html/project-alpha/
sudo chown -R www-data:www-data /var/www/html/project-alpha
```

---

## Docker 部署

### 1. 后端 Dockerfile
创建 `backend/Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# 安装依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制代码
COPY . .

# 暴露端口
EXPOSE 8000

# 启动命令
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 2. 前端 Dockerfile
创建 `frontend/Dockerfile`:
```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 安装依赖
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 复制代码并构建
COPY . .
RUN pnpm build

# 生产环境镜像
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 3. Docker Compose
创建根目录 `docker-compose.yml`:
```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: project_alpha
      POSTGRES_USER: alpha_user
      POSTGRES_PASSWORD: your_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://alpha_user:your_secure_password@db:5432/project_alpha
      ALLOWED_ORIGINS: https://your-domain.com
      APP_ENV: production
    ports:
      - "8000:8000"
    depends_on:
      - db
    networks:
      - app-network
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_BASE_URL: https://api.your-domain.com/api/v1
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    networks:
      - app-network
    restart: unless-stopped

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
```

### 4. 启动 Docker 容器
```bash
# 构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

---

## Nginx 配置

### 1. 前端配置
创建 `/etc/nginx/sites-available/project-alpha-frontend`:
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # 根目录
    root /var/www/html/project-alpha;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;

    # SPA 路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

### 2. 后端 API 配置
创建 `/etc/nginx/sites-available/project-alpha-api`:
```nginx
upstream backend {
    server 127.0.0.1:8000;
}

server {
    listen 80;
    server_name api.your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.your-domain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/api.your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.your-domain.com/privkey.pem;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 反向代理到后端
    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # CORS 预检
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://your-domain.com';
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS';
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization';
            add_header 'Access-Control-Max-Age' 1728000;
            add_header 'Content-Type' 'text/plain charset=UTF-8';
            add_header 'Content-Length' 0;
            return 204;
        }

        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 安全头
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

### 3. 启用站点
```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/project-alpha-frontend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/project-alpha-api /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重新加载
sudo systemctl reload nginx
```

---

## SSL/HTTPS 配置

### 使用 Let's Encrypt (推荐)
```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
sudo certbot --nginx -d api.your-domain.com

# 自动续期
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# 测试续期
sudo certbot renew --dry-run
```

---

## 环境变量

### 生产环境必需的环境变量

#### 后端 (.env)
```bash
# 数据库
DATABASE_URL=postgresql://user:password@localhost:5432/project_alpha

# CORS
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com

# 应用
APP_ENV=production
DEBUG=False
SECRET_KEY=your_secure_secret_key

# 可选：日志级别
LOG_LEVEL=INFO
```

#### 前端 (.env.production)
```bash
VITE_API_BASE_URL=https://api.your-domain.com/api/v1
```

---

## 数据库迁移

### 初始化数据库
```bash
cd backend
source venv/bin/activate

# 创建所有表
python -c "from app.database import init_db; init_db()"
```

### 备份数据库
```bash
# PostgreSQL 备份
pg_dump -U alpha_user -h localhost project_alpha > backup_$(date +%Y%m%d).sql

# 恢复
psql -U alpha_user -h localhost project_alpha < backup_20260129.sql
```

### 定期备份脚本
创建 `/usr/local/bin/backup-db.sh`:
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/project-alpha"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump -U alpha_user -h localhost project_alpha | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# 保留最近 7 天的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
```

添加到 crontab:
```bash
# 每天凌晨 2 点备份
0 2 * * * /usr/local/bin/backup-db.sh
```

---

## 部署检查清单

### 部署前
- [ ] 代码审查通过
- [ ] 所有测试通过
- [ ] 构建成功无错误
- [ ] 环境变量配置正确
- [ ] SSL 证书有效
- [ ] 数据库备份完成

### 部署中
- [ ] 停止旧服务
- [ ] 数据库迁移
- [ ] 部署新代码
- [ ] 启动新服务
- [ ] 验证服务运行

### 部署后
- [ ] 访问前端页面正常
- [ ] API 端点响应正常
- [ ] 数据库连接正常
- [ ] CORS 配置正确
- [ ] SSL 证书工作
- [ ] 日志无错误
- [ ] 性能监控正常

---

## 监控和日志

### 1. 应用日志
```bash
# 后端日志
sudo journalctl -u project-alpha-api -f

# Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Docker 日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 2. 系统监控
推荐工具:
- **Prometheus + Grafana**: 指标收集和可视化
- **Sentry**: 错误追踪
- **Datadog / New Relic**: APM 监控
- **UptimeRobot**: 可用性监控

### 3. 性能监控
```bash
# CPU 和内存使用
htop

# 磁盘使用
df -h

# 网络连接
netstat -tuln
```

---

## 故障排除

### 问题：前端无法连接到后端

**解决方案**:
1. 检查 CORS 配置
2. 验证 API URL 环境变量
3. 检查防火墙规则
4. 查看 Nginx 错误日志

### 问题：数据库连接失败

**解决方案**:
1. 检查 PostgreSQL 服务状态
2. 验证数据库连接字符串
3. 检查数据库用户权限
4. 查看 PostgreSQL 日志

### 问题：SSL 证书错误

**解决方案**:
1. 验证证书路径
2. 检查证书有效期
3. 重新生成证书
4. 测试 Nginx 配置

### 问题：应用性能慢

**解决方案**:
1. 启用 Gzip 压缩
2. 配置浏览器缓存
3. 使用 CDN 加速静态资源
4. 数据库查询优化
5. 增加 Uvicorn workers

---

## 扩展和优化

### 水平扩展
- 使用负载均衡器 (Nginx, HAProxy)
- 多个后端实例
- 数据库读写分离
- Redis 缓存

### 垂直扩展
- 增加服务器资源
- 优化数据库索引
- 代码性能优化

### CDN 配置
推荐 CDN 服务:
- Cloudflare
- AWS CloudFront
- Fastly

---

## 安全建议

1. ✅ 使用 HTTPS
2. ✅ 定期更新依赖
3. ✅ 强密码和密钥
4. ✅ 限制数据库访问
5. ✅ 配置防火墙
6. ✅ 定期备份数据
7. ✅ 监控异常访问
8. ✅ 使用环境变量存储敏感信息

---

## 支持

如遇到问题，请:
1. 查看日志文件
2. 检查本文档的故障排除部分
3. 访问项目 GitHub Issues

---

**文档版本**: 1.0.0
**最后更新**: 2026-01-29
