# Project Alpha - Ticket Management System

Project Alpha 是一个轻量级的 Ticket 管理工具，通过标签系统实现灵活的任务分类和组织。

## 技术栈

### 后端
- **Python 3.11+**
- **FastAPI** - 现代化的 Web 框架
- **PostgreSQL 17+** - 关系型数据库
- **SQLAlchemy** - ORM
- **Alembic** - 数据库迁移
- **Pydantic** - 数据验证

### 前端
- **TypeScript** - 类型安全的 JavaScript
- **React 18+** - UI 框架
- **Vite** - 构建工具
- **Tailwind CSS** - CSS 框架
- **Shadcn UI** - 组件库

## 项目结构

```
project-alpha/
├── backend/                # 后端代码
│   ├── app/
│   │   ├── api/           # API 路由
│   │   ├── models/        # 数据库模型
│   │   ├── schemas/       # Pydantic 模式
│   │   ├── services/      # 业务逻辑
│   │   ├── config.py      # 配置
│   │   ├── database.py    # 数据库连接
│   │   └── main.py        # 应用入口
│   ├── alembic/           # 数据库迁移
│   ├── requirements.txt   # Python 依赖
│   └── .env.example       # 环境变量示例
├── frontend/              # 前端代码
├── docs/                  # 文档
└── scripts/               # 工具脚本
```

## 快速开始

### 前置要求

- Python 3.11+
- PostgreSQL 17+
- Node.js 18+ (用于前端)
- pnpm (用于前端包管理)

### 1. 数据库设置

```bash
# 创建数据库
psql -U postgres

# 在 psql 中执行
CREATE DATABASE project_alpha;
CREATE USER ticketuser WITH PASSWORD 'ticketpass';
GRANT ALL PRIVILEGES ON DATABASE project_alpha TO ticketuser;
\q
```

### 2. 后端设置

```bash
cd backend

# 使用 uv 创建虚拟环境（推荐）
uv venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# 或使用 Python 自带的 venv
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，根据需要修改配置

# 运行数据库迁移
alembic upgrade head

# (可选) 加载种子数据 - 包含 50 个示例票据和 35 个标签
../scripts/seed_database.sh

# 启动后端服务
uvicorn app.main:app --reload --port 8000
```

后端服务将在 http://localhost:8000 启动

API 文档访问：
- Swagger UI: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/api/redoc

### 3. 前端设置

```bash
cd frontend

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，确保 VITE_API_BASE_URL=http://localhost:8000/api/v1

# 启动开发服务器
pnpm dev
```

前端服务将在 http://localhost:5173 启动

## API 端点

### Tickets

- `GET /api/v1/tickets` - 获取 Ticket 列表（支持过滤、搜索、排序）
- `GET /api/v1/tickets/{id}` - 获取单个 Ticket
- `POST /api/v1/tickets` - 创建 Ticket
- `PUT /api/v1/tickets/{id}` - 更新 Ticket
- `DELETE /api/v1/tickets/{id}` - 删除 Ticket
- `PATCH /api/v1/tickets/{id}/toggle-status` - 切换 Ticket 状态

### Tags

- `GET /api/v1/tags` - 获取所有标签
- `POST /api/v1/tags` - 创建标签
- `PUT /api/v1/tags/{id}` - 更新标签
- `DELETE /api/v1/tags/{id}` - 删除标签

## 核心功能

### Ticket 管理
- ✅ 创建、编辑、删除 Ticket
- ✅ 标题和描述字段
- ✅ 待办/已完成状态切换
- ✅ 标签关联

### 标签系统
- ✅ 创建、编辑、删除标签
- ✅ 自定义标签颜色
- ✅ 显示每个标签的 Ticket 数量

### 查看和过滤
- ✅ 按状态过滤（待办/已完成/全部）
- ✅ 按标签过滤（支持 OR/AND 模式）
- ✅ 标题搜索（模糊匹配、不区分大小写）
- ✅ 多条件组合过滤
- ✅ 排序（创建时间/更新时间/标题）

## 数据库架构

### tickets 表
- `id`: 主键
- `title`: 标题（最大 200 字符）
- `description`: 描述
- `status`: 状态（pending/completed）
- `created_at`: 创建时间
- `updated_at`: 更新时间（自动更新）

### tags 表
- `id`: 主键
- `name`: 标签名称（唯一）
- `color`: 颜色（#RRGGBB 格式）
- `created_at`: 创建时间

### ticket_tags 表
- `ticket_id`: Ticket 外键
- `tag_id`: Tag 外键
- `created_at`: 创建时间

## 种子数据

项目包含了丰富的种子数据用于开发和测试：

### 📦 数据内容
- **35 个标签**：包含平台标签（iOS/Android/Web 等）、项目标签（Viking/Phoenix 等）、功能标签（API/UI/UX 等）和优先级标签
- **50 个有意义的票据**：涵盖 bug 修复、新功能、性能优化、文档编写等真实场景
- **丰富的关联关系**：每个票据都关联了相关的标签
- **混合状态**：包含待办和已完成的票据
- **时间分布**：跨越最近 42 天的创建时间

### 🚀 加载种子数据

```bash
# 方法 1: 使用脚本（推荐）
./scripts/seed_database.sh

# 方法 2: 直接使用 psql
psql -U ticketuser -d project_alpha -h localhost -f scripts/seed.sql
```

⚠️ **注意**：加载种子数据会清空现有的所有票据和标签！

详细文档请参考：[scripts/README_SEED.md](./scripts/README_SEED.md)

## 开发命令

### 后端

```bash
# 启动开发服务器
uvicorn app.main:app --reload --port 8000

# 创建数据库迁移
alembic revision --autogenerate -m "description"

# 应用迁移
alembic upgrade head

# 回滚迁移
alembic downgrade -1

# 查看当前迁移版本
alembic current

# 查看迁移历史
alembic history

# 加载种子数据
../scripts/seed_database.sh
```

## 部署

### 生产环境设置

1. 设置环境变量：
```bash
DATABASE_URL=postgresql://ticketuser:ticketpass@localhost:5432/project_alpha
DEBUG=False
CORS_ORIGINS=https://your-domain.com
```

2. 运行迁移：
```bash
alembic upgrade head
```

3. 启动服务：
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

建议使用进程管理器（如 Supervisor 或 systemd）和反向代理（Nginx）。

## 文档

详细文档请参考：
- [需求文档](../../specs/w1/0001-spec.md)
- [实施计划](../../specs/w1/0002-implementation-plan.md)

## 许可证

MIT License

## 版本历史

- **v2.0.0** (2026-01-29): Phase 2 - 前端完整实现
  - ✅ React + TypeScript + Vite 项目搭建
  - ✅ Tailwind CSS + Shadcn UI 组件库
  - ✅ 完整的 Ticket 管理界面
  - ✅ 标签管理和颜色选择器
  - ✅ 高级过滤和搜索功能
  - ✅ 响应式设计（移动端、平板、桌面）
  - ✅ React Query 数据管理
  - ✅ 表单验证和错误处理
  - ✅ Toast 通知系统
  - ✅ URL 状态同步

- **v1.0.0** (2026-01-29): Phase 1 - 后端完整实现
  - ✅ 项目初始化
  - ✅ 数据库设置
  - ✅ 完整的 Ticket 和 Tag API
  - ✅ 过滤、搜索、排序功能
