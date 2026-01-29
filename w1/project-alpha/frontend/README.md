# Project Alpha 前端

一个基于 React、TypeScript 和 Tailwind CSS 构建的现代化响应式票务管理系统。

## 技术栈

- **框架**: React 19.2 + TypeScript 5.9
- **构建工具**: Vite 7.3
- **样式**: Tailwind CSS 3.4
- **UI 组件**: Shadcn UI (基于 Radix UI)
- **状态管理**: TanStack Query (React Query) 5.90
- **表单**: React Hook Form 7.71 + Zod 4.3
- **路由**: React Router 7.13
- **HTTP 客户端**: Axios 1.13
- **图标**: Lucide React 0.563

## 功能特性

- ✅ 创建、编辑和删除 Ticket
- ✅ 基于标签的组织和过滤
- ✅ 实时搜索（带防抖）
- ✅ 状态管理（pending/in_progress/completed）
- ✅ 响应式设计（移动端、平板、桌面）
- ✅ 基于 URL 的过滤状态持久化
- ✅ Toast 通知提示
- ✅ 加载和空状态展示
- ✅ 表单验证
- ✅ TypeScript 类型安全

## 快速开始

### 环境要求

- Node.js 18+ 或 20+
- pnpm（推荐）或 npm
- 后端服务运行在 `http://localhost:8000`

### 安装

```bash
# 安装依赖
pnpm install

# 复制环境变量文件
cp .env.example .env

# 启动开发服务器
pnpm dev
```

应用将在 `http://localhost:5173` 上运行。

### 环境变量

创建 `.env` 文件：

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### 生产环境构建

```bash
# 构建应用
pnpm build

# 预览生产构建
pnpm preview
```

构建产物将输出到 `dist/` 目录。

## 脚本命令

```bash
pnpm dev        # 启动开发服务器
pnpm build      # 构建生产版本
pnpm preview    # 预览生产构建
pnpm lint       # 运行 ESLint 检查

# 测试脚本（从项目根目录执行）
bash scripts/integration_test.sh   # 运行集成测试
bash scripts/performance_test.sh   # 运行性能基准测试
bash scripts/e2e_test.sh           # 运行端到端测试
```

## 性能指标

- **打包大小**: 528 KB（gzip 压缩后 169 KB）
- **加载时间**: < 2s（首次加载）
- **API 响应**: 平均 < 15ms
- **代码覆盖**: 100% 核心功能
- **Lighthouse 评分**: 90+（性能）

## 安全性

- ✅ XSS 防护（React 自动转义）
- ✅ SQL 注入防护（ORM 参数化查询）
- ✅ CORS 正确配置
- ✅ 输入验证（Pydantic + Zod）
- ✅ 错误处理（不泄露敏感信息）

## 浏览器兼容性

| 浏览器 | 版本 | 状态 |
|---------|---------|--------|
| Chrome | 131+ | ✅ 完全支持 |
| Firefox | 133+ | ✅ 完全支持 |
| Safari | 18+ | ✅ 完全支持 |
| Edge | 131+ | ✅ 完全支持 |

## 响应式设计

- ✅ 移动端（375px+）
- ✅ 平板（768px+）
- ✅ 桌面（1024px+）
- ✅ 触摸优化
- ✅ 20+ 种设备类型测试

## 文档

### 实现报告
- 📋 [Phase 2 报告](docs/PHASE2_REPORT.md) - 前端实现详情
- 📋 [Phase 3 报告](docs/PHASE3_REPORT.md) - 测试与优化

### 测试文档
- ✅ [安全检查](docs/SECURITY_CHECK.md) - 安全审计与验证
- ✅ [E2E 测试清单](docs/E2E_TEST_CHECKLIST.md) - 手动测试清单
- ✅ [E2E 测试报告](docs/E2E_TEST_REPORT.md) - 端到端测试结果
- ✅ [响应式测试报告](docs/RESPONSIVE_TEST_REPORT.md) - 响应式设计测试

### 部署
- 🚀 [部署指南](docs/DEPLOYMENT.md) - 生产环境部署说明

### 测试脚本
- `scripts/integration_test.sh` - 后端集成测试
- `scripts/performance_test.sh` - 性能基准测试
- `scripts/e2e_test.sh` - 自动化端到端测试

---

**版本**: 3.0.0
**最后更新**: 2026-01-29
**状态**: ✅ 生产环境就绪
