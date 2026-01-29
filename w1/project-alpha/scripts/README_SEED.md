# 数据库种子数据

本目录包含用于填充 Project Alpha 数据库的真实测试数据。

## 🚀 快速开始

### 一键加载

```bash
# 从项目根目录执行
./scripts/seed_database.sh
```

### 快速验证

```bash
# 检查标签数量（预期：35）
psql -U ticketuser -d project_alpha -c "SELECT COUNT(*) FROM tags;"

# 检查票据数量（预期：50）
psql -U ticketuser -d project_alpha -c "SELECT COUNT(*) FROM tickets;"
```

### 测试 API

```bash
# 启动后端
cd backend && source venv/bin/activate && uvicorn app.main:app --reload
```

访问 http://localhost:8000/api/docs 测试以下端点：
- `GET /api/v1/tickets` - 查看所有 50 个票据
- `GET /api/v1/tags` - 查看所有 35 个标签
- `GET /api/v1/tickets?status=pending` - 按状态过滤
- `GET /api/v1/tickets?tags=1,2&tag_filter_mode=or` - 按标签过滤
- `GET /api/v1/tickets?search=login` - 搜索票据

---

## 📦 包含内容

### `seed.sql`
包含完整的种子数据：

#### **35 个标签**，分为以下类别：

- **平台标签** (6 个)：iOS, Android, Web, Windows, macOS, Linux
- **项目标签** (5 个)：Viking, Phoenix, Nebula, Atlas, Horizon
- **功能/组件标签** (10 个)：Autocomplete, Authentication, Database, API, UI/UX, Search, Notification, Payment, Analytics, Security
- **类型标签** (7 个)：Bug, Feature, Enhancement, Documentation, Refactor, Performance, Testing
- **优先级标签** (7 个)：Critical, High Priority, Medium Priority, Low Priority, Nice to Have

#### **50 个有意义的票据**，涵盖：

- 关键 Bug 和问题（5 个）
- 功能需求（5 个）
- 平台特定开发（5 个）
- Viking 项目任务（4 个）
- Phoenix 项目任务（4 个）
- Nebula 项目任务（4 个）
- Atlas 项目任务（4 个）
- Horizon 项目任务（4 个）
- 增强和改进（5 个）
- 性能优化（4 个）
- 文档和测试（5 个）

#### **示例票据：**

1. "Fix login authentication failure on iOS app" - [iOS, Authentication, Bug, Critical]
2. "Database connection pool exhaustion under high load" - [Database, Bug, Critical, Performance]
3. "Implement real-time autocomplete for search functionality" - [Autocomplete, Search, Feature, High Priority]
4. "Add dark mode support across all platforms" - [UI/UX, Feature, iOS, Android, Web]
5. "Viking: Design new user onboarding flow" - [Viking, UI/UX, Enhancement]

...还有 45 个更多真实场景的票据！

#### **其他特性：**

- **真实的标签关联**：每个票据关联 1-6 个相关标签
- **混合状态**：约 80% PENDING，约 20% COMPLETED
- **时间分布**：创建时间跨越最近 42 天

## 💡 使用方法

### 方法一：使用脚本（推荐）

```bash
# 从项目根目录执行
./scripts/seed_database.sh
```

脚本会自动：
1. 检查数据库连接
2. 请求确认（会删除现有数据！）
3. 加载种子数据
4. 显示数据统计信息

### 方法二：直接使用 psql 命令

```bash
# 确保数据库正在运行且已应用迁移
psql -U ticketuser -d project_alpha -h localhost -p 5432 -f scripts/seed.sql

# 出现提示时输入密码：ticketpass
```

### 方法三：在 PostgreSQL 交互式终端中执行

```bash
# 连接到数据库
psql -U ticketuser -d project_alpha -h localhost

# 执行种子文件
\i scripts/seed.sql

# 检查结果
SELECT COUNT(*) FROM tags;
SELECT COUNT(*) FROM tickets;
```

## ⚠️ 重要提示

1. **会删除现有数据**：种子脚本会删除以下表的所有现有数据：
   - `ticket_tags`（关联关系）
   - `tickets`（票据）
   - `tags`（标签）

2. **前置条件**：
   - PostgreSQL 必须正在运行
   - 数据库 `project_alpha` 必须已创建
   - 必须先应用数据库迁移（表必须存在）

3. **序列重置**：脚本会重置 ID 序列，因此新的 ID 从 1 开始

## 🔍 数据验证

加载种子数据后，可以使用以下查询验证：

```sql
-- 检查标签数量（应该是 35）
SELECT COUNT(*) as tag_count FROM tags;

-- 检查票据数量（应该是 50）
SELECT COUNT(*) as ticket_count FROM tickets;

-- 查看状态分布
SELECT status, COUNT(*) as count 
FROM tickets 
GROUP BY status;

-- 查看标签及其使用次数
SELECT 
    t.name, 
    t.color,
    COUNT(tt.ticket_id) as ticket_count 
FROM tags t 
LEFT JOIN ticket_tags tt ON t.id = tt.tag_id 
GROUP BY t.id, t.name, t.color 
ORDER BY ticket_count DESC;

-- 查看示例票据及其标签
SELECT 
    tickets.id,
    tickets.title,
    tickets.status,
    STRING_AGG(tags.name, ', ' ORDER BY tags.name) as tags
FROM tickets
LEFT JOIN ticket_tags ON tickets.id = ticket_tags.ticket_id
LEFT JOIN tags ON ticket_tags.tag_id = tags.id
GROUP BY tickets.id, tickets.title, tickets.status
ORDER BY tickets.id
LIMIT 10;
```

## 🎯 使用场景

这些种子数据非常适合：

- **开发**：在开发过程中使用真实数据
- **测试**：测试过滤、搜索和排序的各种场景
- **演示**：用于展示的专业数据
- **UI 开发**：足够的数据多样性来测试 UI 组件
- **性能测试**：足够的数据量来识别性能问题

## 📊 数据分布

### 按状态分布
- PENDING（待办）：约 40 个票据（80%）
- COMPLETED（已完成）：约 10 个票据（20%）

### 按平台分布
- iOS：2 个票据
- Android：2 个票据
- Web：3 个票据
- 跨平台：多个票据

### 按优先级分布
- Critical（关键）：5 个票据
- High Priority（高优先级）：约 15 个票据
- Medium Priority（中等优先级）：约 20 个票据
- Low Priority（低优先级）：约 10 个票据

### 按项目分布
- Viking：4 个票据
- Phoenix：4 个票据
- Nebula：4 个票据
- Atlas：4 个票据
- Horizon：4 个票据
- 其他/通用：30 个票据

## 🔧 自定义数据

如需自定义种子数据：

1. 直接编辑 `seed.sql` 文件
2. 在标签插入部分添加或修改标签
3. 在票据插入部分添加或修改票据
4. 在关联部分更新票据-标签关联
5. 重新运行种子脚本以重新加载

## 🧹 清理数据

如需删除所有种子数据：

```bash
psql -U ticketuser -d project_alpha << EOF
DELETE FROM ticket_tags;
DELETE FROM tickets;
DELETE FROM tags;
ALTER SEQUENCE tags_id_seq RESTART WITH 1;
ALTER SEQUENCE tickets_id_seq RESTART WITH 1;
EOF
```

## 🐛 故障排除

### 错误：无法连接到数据库

- 检查 PostgreSQL 是否正在运行：`pg_isready`
- 验证数据库是否存在：`psql -U postgres -l`
- 检查脚本中的凭据

### 错误：表不存在

- 确保先应用了迁移
- 运行：`cd backend && alembic upgrade head`

### 错误：违反唯一键约束

- 脚本应该会先清理现有数据
- 手动清理：`DELETE FROM ticket_tags; DELETE FROM tickets; DELETE FROM tags;`

### 权限被拒绝

- 使脚本可执行：`chmod +x scripts/seed_database.sh`

## 📝 后续步骤

加载种子数据后：

1. **启动后端服务器**：
   ```bash
   cd backend
   source venv/bin/activate
   uvicorn app.main:app --reload
   ```

2. **启动前端**：
   ```bash
   cd frontend
   pnpm dev
   ```

3. **使用 REST Client 测试 API**：
   - 打开 `docs/test.rest`
   - 尝试各种 GET 端点查看种子数据

4. **访问应用**：
   - API：http://localhost:8000
   - API 文档：http://localhost:8000/api/docs
   - 前端：http://localhost:5173

## 💡 小贴士

- 💡 **开发**：非常适合测试过滤器、搜索和 UI 组件
- 💡 **演示**：专业的数据用于展示
- 💡 **测试**：涵盖各种场景（关键 bug、功能、不同平台）
- 💡 **性能**：足够的数据量来识别性能问题
