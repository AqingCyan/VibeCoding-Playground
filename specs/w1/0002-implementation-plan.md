# Project Alpha - 实施计划

## 文档信息
- **版本**: 1.0
- **创建日期**: 2026-01-29
- **基于需求文档**: ./specs/w1/0001-spec.md
- **预计开发周期**: 2-3 周

---

## 目录
1. [项目初始化](#1-项目初始化)
2. [数据库设置](#2-数据库设置)
3. [后端开发](#3-后端开发)
4. [前端开发](#4-前端开发)
5. [集成与测试](#5-集成与测试)
6. [部署与上线](#6-部署与上线)
7. [验收标准](#7-验收标准)

---

## 1. 项目初始化

### 1.1 创建项目目录结构
**优先级**: P0（必须）
**预计时间**: 30分钟

```bash
project-alpha/
├── backend/          # 后端代码
├── frontend/         # 前端代码
├── docs/            # 文档
├── scripts/         # 部署和工具脚本
└── README.md
```

**任务清单**:
- [ ] 创建根目录和子目录
- [ ] 初始化 Git 仓库
- [ ] 创建 .gitignore 文件
- [ ] 编写项目 README.md

### 1.2 后端项目初始化
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 创建后端目录结构（参考需求文档 6.1）
- [ ] 使用 uv 创建虚拟环境
- [ ] 创建 requirements.txt，包含以下依赖：
  ```txt
  fastapi==0.109.0
  uvicorn[standard]==0.27.0
  sqlalchemy==2.0.25
  psycopg2-binary==2.9.9
  alembic==1.13.1
  pydantic==2.5.3
  python-dotenv==1.0.0
  ```
- [ ] 安装依赖包
- [ ] 创建 .env.example 文件
- [ ] 创建基础配置文件 app/config.py

**配置文件示例**:
```python
# app/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    cors_origins: list[str] = ["http://localhost:5173"]
    debug: bool = True

    class Config:
        env_file = ".env"

settings = Settings()
```

### 1.3 前端项目初始化
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 使用 Vite 创建 React + TypeScript 项目
  ```bash
  pnpm create vite frontend -- --template react-ts
  ```
- [ ] 安装核心依赖：
  ```bash
  pnpm add react-router-dom @tanstack/react-query
  pnpm add react-hook-form zod @hookform/resolvers
  pnpm add axios
  ```
- [ ] 安装 Tailwind CSS：
  ```bash
  pnpm add -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```
- [ ] 安装 Shadcn UI：
  ```bash
  npx shadcn-ui@latest init
  ```
- [ ] 配置 Tailwind CSS
- [ ] 创建基础目录结构：
  ```
  frontend/src/
  ├── components/     # 组件
  ├── pages/         # 页面
  ├── types/         # 类型定义
  ├── api/           # API 调用
  ├── hooks/         # 自定义 Hooks
  ├── lib/           # 工具函数
  └── App.tsx
  ```
- [ ] 创建 .env.example 文件

---

## 2. 数据库设置

### 2.1 安装和配置 PostgreSQL
**优先级**: P0
**预计时间**: 30分钟

**任务清单**:
- [ ] 确认本地安装 PostgreSQL 17+
- [ ] 创建数据库：
  ```sql
  CREATE DATABASE project_alpha;
  ```
- [ ] 创建数据库用户：
  ```sql
  CREATE USER ticketuser WITH PASSWORD 'ticketpass';
  GRANT ALL PRIVILEGES ON DATABASE project_alpha TO ticketuser;
  ```
- [ ] 配置 .env 文件：
  ```
  DATABASE_URL=postgresql://ticketuser:ticketpass@localhost:5432/project_alpha
  ```

### 2.2 初始化 Alembic 迁移
**优先级**: P0
**预计时间**: 30分钟

**任务清单**:
- [ ] 初始化 Alembic：
  ```bash
  cd backend
  alembic init alembic
  ```
- [ ] 配置 alembic.ini 中的数据库连接
- [ ] 修改 alembic/env.py 导入模型
- [ ] 创建初始迁移脚本

### 2.3 创建数据库表
**优先级**: P0
**预计时间**: 1.5小时

**任务清单**:
- [ ] 创建 tickets 表（参考需求文档 3.1.1）
- [ ] 创建 tags 表（参考需求文档 3.1.2）
- [ ] 创建 ticket_tags 关联表（参考需求文档 3.1.3）
- [ ] 创建索引
- [ ] 创建 updated_at 自动更新触发器（参考需求文档 3.2.1）
- [ ] 生成迁移文件：
  ```bash
  alembic revision --autogenerate -m "Initial tables"
  ```
- [ ] 应用迁移：
  ```bash
  alembic upgrade head
  ```
- [ ] 验证表结构和索引创建成功

---

## 3. 后端开发

### 3.1 数据库模型层 (Models)
**优先级**: P0
**预计时间**: 2小时

**任务清单**:
- [ ] 创建 app/database.py - 数据库连接配置
  ```python
  from sqlalchemy import create_engine
  from sqlalchemy.ext.declarative import declarative_base
  from sqlalchemy.orm import sessionmaker
  from app.config import settings

  engine = create_engine(settings.database_url)
  SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
  Base = declarative_base()

  def get_db():
      db = SessionLocal()
      try:
          yield db
      finally:
          db.close()
  ```

- [ ] 创建 app/models/ticket.py - Ticket 模型
  - 字段：id, title, description, status, created_at, updated_at
  - 定义 TicketStatus 枚举
  - 配置与 Tag 的多对多关系

- [ ] 创建 app/models/tag.py - Tag 模型
  - 字段：id, name, color, created_at
  - 配置与 Ticket 的多对多关系

- [ ] 创建 app/models/ticket_tag.py - 关联表模型
  - 字段：ticket_id, tag_id, created_at
  - 配置外键和联合主键

### 3.2 Pydantic 模式层 (Schemas)
**优先级**: P0
**预计时间**: 1.5小时

**任务清单**:
- [ ] 创建 app/schemas/tag.py
  - TagBase: 基础字段（name, color）
  - TagCreate: 创建标签请求
  - TagUpdate: 更新标签请求
  - TagResponse: 标签响应（包含 id, ticket_count, created_at）

- [ ] 创建 app/schemas/ticket.py
  - TicketCreate: 创建 Ticket 请求（title, description, tag_ids）
  - TicketUpdate: 更新 Ticket 请求（所有字段可选）
  - TicketResponse: Ticket 响应（包含完整信息和关联标签）
  - TicketListResponse: Ticket 列表响应（包含 tickets 和 total）

- [ ] 添加 Pydantic 验证规则：
  - title 最大 200 字符
  - color 格式验证（#RRGGBB）
  - status 枚举验证

### 3.3 服务层 (Services)
**优先级**: P0
**预计时间**: 3小时

#### 3.3.1 Tag Service
**任务清单**:
- [ ] 创建 app/services/tag_service.py
- [ ] 实现 `get_all_tags()` - 获取所有标签并统计关联 Ticket 数量
- [ ] 实现 `get_tag_by_id()` - 根据 ID 获取标签
- [ ] 实现 `create_tag()` - 创建新标签
- [ ] 实现 `update_tag()` - 更新标签信息
- [ ] 实现 `delete_tag()` - 删除标签（级联删除关联关系）
- [ ] 添加标签名称唯一性检查
- [ ] 添加颜色格式验证

#### 3.3.2 Ticket Service
**任务清单**:
- [ ] 创建 app/services/ticket_service.py
- [ ] 实现 `get_tickets()` - 获取 Ticket 列表
  - 支持状态过滤（pending/completed/all）
  - 支持标签过滤（单个或多个标签）
  - 支持标签过滤模式（OR/AND）
  - 支持标题搜索（模糊匹配，不区分大小写）
  - 支持排序（created_at/updated_at/title）
  - 返回 Ticket 及其关联标签

- [ ] 实现 `get_ticket_by_id()` - 获取单个 Ticket 详情
- [ ] 实现 `create_ticket()` - 创建 Ticket
  - 创建 Ticket 记录
  - 关联标签（如果提供 tag_ids）

- [ ] 实现 `update_ticket()` - 更新 Ticket
  - 更新基本信息
  - 更新标签关联（先删除旧关联，再添加新关联）

- [ ] 实现 `delete_ticket()` - 删除 Ticket（硬删除）
- [ ] 实现 `toggle_ticket_status()` - 切换 Ticket 状态
  - pending → completed
  - completed → pending

### 3.4 API 路由层 (Routes)
**优先级**: P0
**预计时间**: 3小时

#### 3.4.1 Tag Routes
**任务清单**:
- [ ] 创建 app/api/routes/tags.py
- [ ] 实现 `GET /api/v1/tags` - 获取所有标签
  - 返回标签列表及每个标签的 Ticket 数量

- [ ] 实现 `POST /api/v1/tags` - 创建标签
  - 请求体：name, color
  - 返回创建的标签信息
  - 处理重复标签名错误（400）

- [ ] 实现 `PUT /api/v1/tags/{tag_id}` - 更新标签
  - 请求体：name, color
  - 返回更新后的标签信息
  - 处理标签不存在错误（404）

- [ ] 实现 `DELETE /api/v1/tags/{tag_id}` - 删除标签
  - 级联删除关联关系
  - 返回成功消息
  - 处理标签不存在错误（404）

#### 3.4.2 Ticket Routes
**任务清单**:
- [ ] 创建 app/api/routes/tickets.py
- [ ] 实现 `GET /api/v1/tickets` - 获取 Ticket 列表
  - 查询参数：status, tags, tag_filter_mode, search, sort_by, sort_order
  - 返回 Ticket 列表和总数

- [ ] 实现 `GET /api/v1/tickets/{ticket_id}` - 获取单个 Ticket
  - 返回 Ticket 详情
  - 处理 Ticket 不存在错误（404）

- [ ] 实现 `POST /api/v1/tickets` - 创建 Ticket
  - 请求体：title, description, tag_ids
  - 返回创建的 Ticket（201）
  - 验证标题长度

- [ ] 实现 `PUT /api/v1/tickets/{ticket_id}` - 更新 Ticket
  - 请求体：title, description, status, tag_ids
  - 返回更新后的 Ticket
  - 处理 Ticket 不存在错误（404）

- [ ] 实现 `DELETE /api/v1/tickets/{ticket_id}` - 删除 Ticket
  - 返回成功消息
  - 处理 Ticket 不存在错误（404）

- [ ] 实现 `PATCH /api/v1/tickets/{ticket_id}/toggle-status` - 切换状态
  - 返回更新后的状态
  - 处理 Ticket 不存在错误（404）

### 3.5 主应用配置
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 创建 app/main.py - FastAPI 应用入口
- [ ] 配置 CORS 中间件
  ```python
  from fastapi.middleware.cors import CORSMiddleware

  app.add_middleware(
      CORSMiddleware,
      allow_origins=["http://localhost:5173"],
      allow_credentials=True,
      allow_methods=["*"],
      allow_headers=["*"],
  )
  ```
- [ ] 注册路由：
  ```python
  app.include_router(tickets.router, prefix="/api/v1", tags=["tickets"])
  app.include_router(tags.router, prefix="/api/v1", tags=["tags"])
  ```
- [ ] 添加全局异常处理器
- [ ] 添加健康检查端点 `GET /health`
- [ ] 配置 API 文档（Swagger UI）

### 3.6 后端测试
**优先级**: P1（重要）
**预计时间**: 2小时

**任务清单**:
- [ ] 创建测试配置（使用测试数据库）
- [ ] 编写 Ticket API 测试：
  - 创建 Ticket
  - 获取 Ticket 列表
  - 更新 Ticket
  - 删除 Ticket
  - 切换状态
- [ ] 编写 Tag API 测试
- [ ] 编写过滤和搜索功能测试
- [ ] 运行所有测试并确保通过

---

## 4. 前端开发

### 4.1 基础设施搭建
**优先级**: P0
**预计时间**: 2小时

#### 4.1.1 类型定义
**任务清单**:
- [ ] 创建 src/types/ticket.ts
  ```typescript
  export interface Ticket {
    id: number;
    title: string;
    description: string;
    status: 'pending' | 'completed';
    tags: Tag[];
    created_at: string;
    updated_at: string;
  }

  export interface Tag {
    id: number;
    name: string;
    color: string;
    ticket_count?: number;
    created_at: string;
  }

  export interface TicketFormData {
    title: string;
    description: string;
    tag_ids: number[];
  }

  export interface TagFormData {
    name: string;
    color: string;
  }
  ```

#### 4.1.2 API 客户端
**任务清单**:
- [ ] 创建 src/api/client.ts - Axios 配置
  ```typescript
  import axios from 'axios';

  export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  ```

- [ ] 创建 src/api/tickets.ts - Ticket API 调用
  - fetchTickets(filters)
  - fetchTicketById(id)
  - createTicket(data)
  - updateTicket(id, data)
  - deleteTicket(id)
  - toggleTicketStatus(id)

- [ ] 创建 src/api/tags.ts - Tag API 调用
  - fetchTags()
  - createTag(data)
  - updateTag(id, data)
  - deleteTag(id)

#### 4.1.3 React Query 配置
**任务清单**:
- [ ] 创建 src/lib/queryClient.ts
  ```typescript
  import { QueryClient } from '@tanstack/react-query';

  export const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5分钟
        retry: 1,
      },
    },
  });
  ```

- [ ] 在 App.tsx 中配置 QueryClientProvider

#### 4.1.4 路由配置
**任务清单**:
- [ ] 创建 src/App.tsx - 配置路由
  ```typescript
  import { BrowserRouter, Routes, Route } from 'react-router-dom';

  function App() {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tickets/:id" element={<TicketDetailPage />} />
            <Route path="/tags" element={<TagManagementPage />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    );
  }
  ```

### 4.2 安装 Shadcn UI 组件
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 安装所需组件：
  ```bash
  npx shadcn-ui@latest add button
  npx shadcn-ui@latest add input
  npx shadcn-ui@latest add textarea
  npx shadcn-ui@latest add dialog
  npx shadcn-ui@latest add checkbox
  npx shadcn-ui@latest add badge
  npx shadcn-ui@latest add select
  npx shadcn-ui@latest add toast
  npx shadcn-ui@latest add dropdown-menu
  npx shadcn-ui@latest add command
  ```
- [ ] 配置 Toast 通知系统
- [ ] 测试各组件是否正常工作

### 4.3 通用组件开发
**优先级**: P0
**预计时间**: 3小时

#### 4.3.1 布局组件
**任务清单**:
- [ ] 创建 src/components/layout/MainLayout.tsx
  - 顶部 Header（搜索框、创建按钮）
  - 左侧 Sidebar（标签列表）
  - 主内容区域
  - 响应式设计（移动端折叠侧边栏）

- [ ] 创建 src/components/layout/Header.tsx
  - Logo/标题
  - 搜索框位置预留
  - 创建 Ticket 按钮

- [ ] 创建 src/components/layout/Sidebar.tsx
  - 标签列表展示区域
  - 标签管理入口链接

#### 4.3.2 搜索组件
**任务清单**:
- [ ] 创建 src/components/common/SearchBar.tsx
  - 输入框（带搜索图标）
  - 实时搜索（debounce 300ms）
  - 清空按钮
  - Props: value, onChange, placeholder

#### 4.3.3 标签组件
**任务清单**:
- [ ] 创建 src/components/tag/TagBadge.tsx
  - 显示标签名称
  - 自定义颜色背景
  - 可选的删除图标（用于编辑模式）
  - 可选的点击事件（用于过滤）
  - Props: tag, onRemove, onClick, removable

- [ ] 创建 src/components/tag/TagList.tsx
  - 显示标签列表（侧边栏）
  - 显示每个标签的 Ticket 数量
  - 高亮显示选中的标签
  - 点击标签进行过滤
  - Props: tags, selectedTagIds, onTagClick

### 4.4 Ticket 功能开发
**优先级**: P0
**预计时间**: 5小时

#### 4.4.1 Ticket 列表
**任务清单**:
- [ ] 创建 src/components/ticket/TicketList.tsx
  - 使用 useQuery 获取 Ticket 列表
  - 显示加载状态（Skeleton）
  - 显示空状态（无 Ticket）
  - 渲染 TicketCard 列表
  - Props: filters (status, tagIds, search)

- [ ] 创建 src/components/ticket/TicketCard.tsx
  - 显示标题、状态、标签、时间
  - Checkbox 切换完成状态
  - 点击卡片跳转到详情页
  - 删除按钮（带确认对话框）
  - 已完成的 Ticket 显示删除线
  - Props: ticket, onToggleStatus, onDelete, onClick

#### 4.4.2 Ticket 表单
**任务清单**:
- [ ] 创建 src/components/ticket/TicketForm.tsx
  - 使用 react-hook-form + zod 验证
  - 标题输入框（必填，最大 200 字符）
  - 描述输入框（多行文本，可选）
  - 标签选择器（多选，支持搜索）
  - 提交和取消按钮
  - Props: mode ('create' | 'edit'), initialData, onSubmit, onCancel

- [ ] 创建表单验证 schema：
  ```typescript
  const ticketSchema = z.object({
    title: z.string().min(1, '标题不能为空').max(200, '标题最多200字符'),
    description: z.string().optional(),
    tag_ids: z.array(z.number()).optional(),
  });
  ```

#### 4.4.3 Ticket 创建对话框
**任务清单**:
- [ ] 创建 src/components/ticket/CreateTicketDialog.tsx
  - 使用 Shadcn Dialog 组件
  - 包含 TicketForm 组件
  - 使用 useMutation 创建 Ticket
  - 创建成功后关闭对话框并刷新列表
  - 显示成功/失败 Toast

#### 4.4.4 Ticket 详情页
**任务清单**:
- [ ] 创建 src/pages/TicketDetailPage.tsx
  - 使用 useParams 获取 Ticket ID
  - 使用 useQuery 获取 Ticket 详情
  - 显示完整信息（标题、描述、标签、状态、时间）
  - 编辑按钮（打开编辑模式）
  - 删除按钮（带确认）
  - 状态切换按钮
  - 返回列表按钮

- [ ] 实现编辑模式
  - 使用 TicketForm 组件
  - 预填充现有数据
  - 保存后退出编辑模式

### 4.5 标签管理功能
**优先级**: P0
**预计时间**: 3小时

#### 4.5.1 标签管理页面
**任务清单**:
- [ ] 创建 src/pages/TagManagementPage.tsx
  - 显示所有标签列表
  - 每个标签显示：名称、颜色、Ticket 数量
  - 创建新标签按钮
  - 编辑标签按钮
  - 删除标签按钮（带确认）

#### 4.5.2 标签表单
**任务清单**:
- [ ] 创建 src/components/tag/TagForm.tsx
  - 标签名称输入框（必填）
  - 颜色选择器（使用 input type="color"）
  - 预设颜色快速选择
  - 提交和取消按钮
  - Props: mode ('create' | 'edit'), initialData, onSubmit, onCancel

- [ ] 创建表单验证 schema：
  ```typescript
  const tagSchema = z.object({
    name: z.string().min(1, '标签名称不能为空').max(50, '标签名称最多50字符'),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '颜色格式错误'),
  });
  ```

#### 4.5.3 标签对话框
**任务清单**:
- [ ] 创建 src/components/tag/CreateTagDialog.tsx
  - 使用 Dialog 组件
  - 包含 TagForm
  - 使用 useMutation 创建标签

- [ ] 创建 src/components/tag/EditTagDialog.tsx
  - 使用 Dialog 组件
  - 包含 TagForm（预填充数据）
  - 使用 useMutation 更新标签

### 4.6 过滤和搜索功能
**优先级**: P0
**预计时间**: 2小时

**任务清单**:
- [ ] 创建 src/hooks/useTicketFilters.ts
  - 管理过滤状态（status, tagIds, search）
  - 提供更新过滤条件的方法
  - 返回当前过滤条件

- [ ] 在 HomePage 中集成过滤功能：
  - 搜索框（Header）
  - 标签过滤（Sidebar）
  - 状态过滤（下拉选择或标签页）
  - 组合过滤效果

- [ ] 实现 URL 查询参数同步：
  - 过滤条件反映在 URL 中
  - 支持书签和分享
  - 浏览器前进/后退按钮支持

### 4.7 主页开发
**优先级**: P0
**预计时间**: 2小时

**任务清单**:
- [ ] 创建 src/pages/HomePage.tsx
- [ ] 组装所有组件：
  - MainLayout
  - Header（带搜索框）
  - Sidebar（标签列表）
  - TicketList（应用过滤条件）
  - CreateTicketDialog（从 Header 按钮触发）

- [ ] 实现交互逻辑：
  - 创建 Ticket
  - 搜索 Ticket
  - 按标签过滤
  - 按状态过滤
  - 切换 Ticket 状态
  - 删除 Ticket
  - 跳转到详情页

- [ ] 状态管理：
  - 使用 React Query 管理服务器状态
  - 使用 useState 管理 UI 状态（对话框开关、过滤条件）

### 4.8 样式优化
**优先级**: P1
**预计时间**: 2小时

**任务清单**:
- [ ] 调整整体配色方案（遵循需求文档 5.4.1）
- [ ] 优化响应式布局：
  - 移动端（< 768px）：单列布局，侧边栏抽屉式
  - 平板（768px - 1024px）：两列布局
  - 桌面（> 1024px）：三列布局

- [ ] 添加动画效果：
  - 页面过渡动画
  - 卡片悬停效果
  - 对话框打开/关闭动画

- [ ] 优化加载状态：
  - Skeleton 加载占位符
  - 按钮加载状态（Spinner）

- [ ] 优化空状态：
  - 无 Ticket 提示
  - 无标签提示
  - 搜索无结果提示

### 4.9 前端测试
**优先级**: P2（可选）
**预计时间**: 3小时

**任务清单**:
- [ ] 安装测试依赖：
  ```bash
  pnpm add -D @testing-library/react @testing-library/jest-dom
  pnpm add -D @testing-library/user-event vitest jsdom
  ```
- [ ] 编写组件单元测试：
  - TicketCard 测试
  - TagBadge 测试
  - SearchBar 测试
- [ ] 编写集成测试：
  - 创建 Ticket 流程
  - 过滤 Ticket 流程
- [ ] 运行测试确保通过

---

## 5. 集成与测试

### 5.1 前后端联调
**优先级**: P0
**预计时间**: 3小时

**任务清单**:
- [ ] 启动后端服务（端口 8000）
- [ ] 启动前端服务（端口 5173）
- [ ] 验证 CORS 配置正确
- [ ] 测试所有 API 端点：
  - 创建、读取、更新、删除 Ticket
  - 创建、读取、更新、删除 Tag
  - 过滤和搜索功能
  - 状态切换功能

- [ ] 检查错误处理：
  - 网络错误
  - 404 错误
  - 400 验证错误
  - 500 服务器错误

- [ ] 验证数据一致性：
  - 创建后立即显示
  - 更新后正确刷新
  - 删除后正确移除

### 5.2 端到端测试
**优先级**: P1
**预计时间**: 2小时

**任务清单**:
- [ ] 测试完整用户流程：
  1. 创建多个标签
  2. 创建多个 Ticket 并关联标签
  3. 搜索 Ticket
  4. 按标签过滤 Ticket
  5. 切换 Ticket 状态
  6. 编辑 Ticket
  7. 删除 Ticket
  8. 管理标签（编辑、删除）

- [ ] 测试边界情况：
  - 标题达到 200 字符限制
  - 删除有关联 Ticket 的标签
  - 同时创建多个 Ticket
  - 快速连续操作

- [ ] 测试响应式设计：
  - 在不同设备尺寸下测试
  - 验证移动端体验

### 5.3 性能优化
**优先级**: P1
**预计时间**: 2小时

**任务清单**:
- [ ] 前端优化：
  - 实现搜索防抖（debounce）
  - 优化 React Query 缓存策略
  - 懒加载图片和组件（如果需要）
  - 代码分割（按路由）

- [ ] 后端优化：
  - 添加数据库查询日志分析
  - 优化 N+1 查询问题
  - 添加查询结果缓存（如果需要）
  - 检查索引使用情况

- [ ] 使用 Lighthouse 分析性能
- [ ] 修复性能问题

### 5.4 安全检查
**优先级**: P1
**预计时间**: 1小时

**任务清单**:
- [ ] 前端安全：
  - 验证 XSS 防护（React 默认已转义）
  - 检查敏感信息是否暴露

- [ ] 后端安全：
  - SQL 注入防护（SQLAlchemy ORM 已防护）
  - 验证输入参数
  - 检查错误信息是否泄露敏感信息
  - 验证 CORS 配置

---

## 6. 部署与上线

### 6.1 环境配置
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 配置生产环境数据库：
  ```sql
  CREATE DATABASE project_alpha;
  CREATE USER ticketuser WITH PASSWORD 'ticketpass';
  GRANT ALL PRIVILEGES ON DATABASE project_alpha TO ticketuser;
  ```

- [ ] 配置后端生产环境变量：
  ```bash
  DATABASE_URL=postgresql://ticketuser:ticketpass@localhost:5432/project_alpha
  DEBUG=False
  CORS_ORIGINS=http://your-frontend-domain.com
  ```

- [ ] 配置前端生产环境变量：
  ```bash
  VITE_API_BASE_URL=http://your-backend-domain.com/api/v1
  ```

### 6.2 数据库迁移
**优先级**: P0
**预计时间**: 30分钟

**任务清单**:
- [ ] 在生产数据库上运行迁移：
  ```bash
  cd backend
  alembic upgrade head
  ```
- [ ] 验证所有表和索引创建成功
- [ ] 插入初始数据（如果需要）

### 6.3 后端部署
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 使用 Uvicorn 启动后端：
  ```bash
  uvicorn app.main:app --host 0.0.0.0 --port 8000
  ```
- [ ] 配置进程管理器（如 Supervisor 或 systemd）
- [ ] 配置反向代理（Nginx）：
  ```nginx
  location /api {
      proxy_pass http://localhost:8000;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
  }
  ```
- [ ] 测试 API 端点可访问

### 6.4 前端部署
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 构建前端生产版本：
  ```bash
  cd frontend
  pnpm build
  ```
- [ ] 配置 Nginx 服务静态文件：
  ```nginx
  location / {
      root /path/to/frontend/dist;
      try_files $uri $uri/ /index.html;
  }
  ```
- [ ] 配置 HTTPS（推荐使用 Let's Encrypt）
- [ ] 验证前端访问正常

### 6.5 上线检查
**优先级**: P0
**预计时间**: 1小时

**任务清单**:
- [ ] 烟雾测试（Smoke Test）：
  - 访问首页
  - 创建 Ticket
  - 创建标签
  - 过滤和搜索
  - 编辑和删除

- [ ] 监控配置：
  - 设置应用日志
  - 设置错误追踪（可选：Sentry）
  - 设置性能监控

- [ ] 备份策略：
  - 配置数据库定期备份
  - 测试备份恢复流程

- [ ] 编写部署文档
- [ ] 编写用户手册（可选）

---

## 7. 验收标准

### 7.1 功能验收

#### Ticket 管理
- [x] 能够创建 Ticket（包含标题、描述、标签）
- [x] 能够编辑 Ticket（所有字段）
- [x] 能够删除 Ticket（带二次确认）
- [x] 能够切换 Ticket 状态（待办 ↔ 已完成）
- [x] 已完成的 Ticket 显示删除线
- [x] Ticket 显示创建和更新时间

#### 标签管理
- [x] 能够创建标签（名称、颜色）
- [x] 能够编辑标签
- [x] 能够删除标签（级联删除关联）
- [x] 标签显示关联的 Ticket 数量
- [x] 能够给 Ticket 添加/移除标签

#### 查看和过滤
- [x] 能够按标签过滤 Ticket
- [x] 能够按状态过滤 Ticket
- [x] 能够按标题搜索 Ticket（模糊匹配、不区分大小写）
- [x] 能够组合多个过滤条件
- [x] 过滤结果实时更新

#### 用户界面
- [x] 界面简洁美观，符合设计规范
- [x] 响应式设计，支持移动端、平板、桌面
- [x] 操作有即时反馈（Toast 通知）
- [x] 加载状态显示（Skeleton/Spinner）
- [x] 空状态有友好提示

### 7.2 技术验收

#### 后端
- [x] 使用 FastAPI + PostgreSQL
- [x] RESTful API 设计规范
- [x] Pydantic 数据验证
- [x] 数据库迁移使用 Alembic
- [x] API 文档自动生成（Swagger）
- [x] 错误处理完善

#### 前端
- [x] 使用 TypeScript + React
- [x] 使用 Vite 构建
- [x] 使用 Tailwind CSS + Shadcn UI
- [x] 使用 React Query 管理状态
- [x] 使用 React Hook Form + Zod 验证
- [x] 代码类型安全

#### 性能
- [x] 首屏加载时间 < 3 秒
- [x] API 响应时间 < 500ms
- [x] 搜索响应流畅（有防抖）
- [x] 无明显的性能瓶颈

#### 安全
- [x] 无 SQL 注入漏洞
- [x] 无 XSS 漏洞
- [x] CORS 配置正确
- [x] 输入验证完善

### 7.3 文档验收
- [x] README.md 包含项目介绍和运行说明
- [x] API 文档完整（Swagger）
- [x] 数据库 Schema 文档
- [x] 部署文档

---

## 8. 风险与注意事项

### 8.1 技术风险
1. **数据库性能**: 当 Ticket 数量增长到上千条时，需要考虑分页和索引优化
   - 缓解措施：提前规划索引，实现分页或虚拟滚动

2. **并发操作**: 多个操作同时修改同一 Ticket 可能导致冲突
   - 缓解措施：使用乐观锁或版本号机制

3. **标签删除**: 删除被大量使用的标签可能影响性能
   - 缓解措施：提前警告用户，异步删除关联关系

### 8.2 开发注意事项
1. **时间管理**: 按优先级开发，确保 P0 功能优先完成
2. **代码质量**: 遵循编码规范，保持代码可维护性
3. **测试覆盖**: 核心功能必须有测试覆盖
4. **进度跟踪**: 每日更新任务清单，及时调整计划

### 8.3 用户体验注意事项
1. **反馈及时**: 所有操作都应有即时反馈
2. **错误友好**: 错误信息应友好且具有指导性
3. **性能感知**: 使用加载状态避免用户等待焦虑
4. **操作可撤销**: 重要操作（删除）需要二次确认

---

## 9. 里程碑和时间线

### 第一周：基础搭建
- **Day 1-2**: 项目初始化、数据库设置、后端基础架构
- **Day 3-4**: 后端 API 开发（Ticket + Tag）
- **Day 5**: 后端测试和文档

### 第二周：前端开发
- **Day 1-2**: 前端基础搭建、组件库安装、API 集成
- **Day 3-4**: Ticket 功能开发（列表、创建、编辑、删除）
- **Day 5**: 标签管理和过滤功能

### 第三周：集成与部署
- **Day 1-2**: 前后端联调、样式优化、响应式调整
- **Day 3**: 性能优化、安全检查
- **Day 4**: 部署和测试
- **Day 5**: 文档完善、最终验收

---

## 10. 附录

### 10.1 开发命令速查

#### 后端
```bash
# 启动开发服务器
uvicorn app.main:app --reload --port 8000

# 创建数据库迁移
alembic revision --autogenerate -m "description"

# 应用迁移
alembic upgrade head

# 运行测试
pytest
```

#### 前端
```bash
# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览生产版本
pnpm preview

# 运行测试
pnpm test
```

### 10.2 常用 Git 命令
```bash
# 创建功能分支
git checkout -b feature/ticket-crud

# 提交代码
git add .
git commit -m "feat: implement ticket CRUD"

# 推送到远程
git push origin feature/ticket-crud

# 合并到主分支
git checkout main
git merge feature/ticket-crud
```

### 10.3 疑难问题记录
（在开发过程中记录遇到的问题和解决方案）

---

## 版本历史
- **v1.0** (2026-01-29): 初始实施计划
