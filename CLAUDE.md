# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

Teleterm 是基于 Chaterm 开源项目二次开发的企业定制版 AI 终端工具，具备智能命令补全、多设备管理、AI Agent 能力和企业级安全特性。

**技术栈：** Vue 3 + TypeScript + Pinia + Ant Design Vue + Monaco Editor + xterm.js + Electron 30 + better-sqlite3 + ssh2 + node-pty + OpenAI 兼容接口(New API) + Vitest + Playwright

## 定制化说明

本项目从 Chaterm fork 而来，主要定制点如下：

### 品牌替换

- 项目名称：Chaterm → Teleterm
- 入口文件：`package.json`（`name`/`description`/`author`/`homepage`）
- 版本配置：`build/edition-config/{cn,global}.json`（`displayName` 字段）
- 运行时配置：`src/main/config/edition.ts`（协议前缀等）
- 渲染进程：搜索所有 `brandingConfig` 引用和 logo 资源

### 登录绕过（直接进入主界面）

- 路由守卫：`src/renderer/src/router/guards.ts` — 控制 `requiresAuth` 逻辑
- 登录页面：`src/renderer/src/views/auth/login.vue`
- 目标：去掉登录流程，启动后直接进入 Home 路由

### 默认 AI 模型（New API 接口）

- 供应商类型：`src/renderer/src/agent/storage/shared.ts` 中的 `ApiProvider`
- 模型设置界面：`src/renderer/src/views/components/LeftTab/setting/model.vue`
- 供应商适配器：`src/main/agent/api/providers/openai.ts` — 使用 `openai` provider + 自定义 `openAiBaseUrl` 对接 New API
- 默认配置入口：`src/renderer/src/agent/storage/state.ts` 和 `shared.ts`

### 待规划定制

- 功能删减清单（待确认）
- 新增功能清单（待确认）

## 核心架构

三层架构：Renderer (Vue 3 SPA) → Preload (contextBridge IPC) → Main (Agent, SSH, Storage)。

**主进程别名**（定义在 `electron.vite.config.ts`）：`@shared` → `agent/shared`，`@core` → `agent/core`，`@services` → `agent/services`，`@integrations` → `agent/integrations`，`@utils` → `agent/utils`，`@api` → `agent/api`，`@logging` → `services/logging`，`@perf` → `services/perf`，`@common` → `src/shared`

**渲染进程别名**（定义在 `electron.vite.config.ts`）：`@renderer`/`@views`/`@router`/`@store`/`@utils`/`@api`/`@config`/`@` → `src/renderer/src/*`，`@shared` → `agent/shared`，`@common` → `src/shared`

**共享目录**（`src/shared/`）：主进程和渲染进程共享的类型 — `db-ai-types.ts`、主题工具。

## 版本体系

应用分为两个版本，通过 `APP_EDITION` 环境变量控制：`cn`（默认）和 `global`。

- 版本配置是所有版本特定 URL 的唯一事实来源：`build/edition-config/{cn,global}.json`
- 每个版本使用独立的 userData 目录（`chaterm` 和 `chaterm-global`）实现数据隔离
- 开发命令：`npm run dev:cn` / `npm run dev:global`（简写：`npm run dev` 默认为 `cn`）
- 构建命令：`npm run build:cn` / `npm run build:global`，然后 `build:win:cn` / `build:win:global` 等
- 运行时版本 API：`src/main/config/edition.ts` — 禁止在其他位置硬编码版本特定的 URL

## 开发命令

```bash
# 环境搭建
node scripts/patch-package-lock.js && npm install
npm run rebuild:native          # 为 Electron ABI 重建原生模块（不要用 npm rebuild better-sqlite3）

# 开发服务器
npm run dev                     # 默认 cn 版本
npm run dev:global              # global 版本

# 格式化和代码检查
npm run format                  # prettier --write .
npm run lint                    # eslint . --fix

# 类型检查
npm run typecheck               # 同时检查 node 和 web
npm run typecheck:node          # 仅主进程
npm run typecheck:web           # 仅渲染进程

# 单元测试
npm test                        # 运行所有 vitest 项目
npm run test:main               # 仅 main-process 项目
npm run test:renderer           # 仅 renderer-process 项目
npm run test:watch              # 监听模式
vitest src/path/to/file.test.ts # 运行单个测试文件

# 测试覆盖率
npm run test:coverage           # main + renderer 项目的覆盖率

# E2E 测试
npm run test:e2e                # playwright 无头模式
npm run test:e2e:headed         # playwright 带浏览器界面

# 提交前检查（推送前必须全部通过）
npm run lint && npm run typecheck && npm test
```

### 测试结构（vitest.config.mts）

三个 Vitest 项目：
- **`main-process`** — `src/main/**/*.test.ts`、`src/shared/**/*.test.ts`，node 环境。排除 `db-assets.test.ts`（需要 Electron ABI）。
- **`renderer-process`** — `src/renderer/**/*.test.ts`（排除 `.component.test.ts`），jsdom 环境，setup 文件位于 `tests/setup-renderer.ts`。
- **`renderer-browser`** — `src/renderer/**/*.component.test.ts`，通过 Playwright 使用真实 Chromium 浏览器。

## 行为规则

### Rule 1 — Think Before Coding

明确陈述假设。不确定时先问而不是猜测。如果存在更简单的方案，要敢于提出反对。遇到困惑时停下来，说清楚哪里不清楚。

### Rule 2 — Simplicity First

用最少的代码解决问题。不要写推测性的功能。不要为一次性使用的代码创建抽象。如果一个资深工程师会认为它过于复杂，那就简化它。

### Rule 3 — Surgical Changes

只修改必须修改的地方。不要"改进"相邻的代码、注释或格式。不要重构没有问题的代码。保持与现有风格一致。

### Rule 7 — Surface Conflicts, Don't Average Them

如果两个现有模式相互矛盾，选择其中一个（更新的 / 经过更多测试的），解释原因，并标记另一个待清理。不要混合矛盾的模式。

### Rule 8 — Read Before You Write

在文件中添加代码之前，先阅读它的导出、直接调用者和所有明显的共享工具函数。"看起来和我无关"是危险的 — 如果不确定代码为什么这样组织，先问。

### Rule 12 — Fail Loud

如果悄悄跳过了任何步骤，说"完成"就是错误的。如果跳过了任何测试，说"测试通过"就是错误的。默认做法是暴露不确定性，而不是隐藏它。

## 代码规范

1. **最小化变更范围：** 只修改与当前需求直接相关的文件
2. **类型安全优先：** 严格 TypeScript，避免 `any`；新的 IPC 通道必须在 `src/preload/index.d.ts` 中定义类型
3. **保持接口稳定：** 不要破坏现有的 IPC 接口、Pinia Store 或数据库表结构
4. **测试覆盖：** 核心逻辑变更需要添加或更新单元测试
5. **禁止 Emoji：** 代码、注释、日志、字符串中禁止使用 Emoji
6. **英文注释：** 所有代码注释必须使用英文
7. **禁止 Console 日志：** 主进程使用 `createLogger(module)`（来自 `@logging/index`，通过 `unplugin-auto-import` 自动导入）。渲染进程使用 `createRendererLogger(module)`（来自 `@/utils/logger`，自动导入）。禁止直接使用 `console.*`。
8. **日志脱敏：** 脱敏器（`src/main/services/logging/sanitizer.ts`）提供了纵深防御，但开发者仍须遵循以下规则：
   - 禁止记录可能包含凭据的整个对象（连接配置、API 配置、密钥链对象、用户载荷、MCP 设置）
   - 禁止使用字符串插值嵌入敏感值（主机名、IP、API 密钥、密码、MAC 地址、代理 URL）
   - 禁止对包含凭据字段的对象使用 `JSON.stringify()`
   - 禁止直接传递来自 API 客户端（Axios/OpenAI SDK）的原始 Error 对象 — 其 `config`/`request` 属性可能包含令牌
   - 使用结构化日志记录安全元数据：`logger.info('msg', { event: 'name', id, count, hasPassword: !!password })`
   - 使用布尔标志（`hasApiKey`、`hasPrivateKey`）代替实际值

## Git 规则

- **禁止自动 git 操作：** 永远不要自动运行 `git add` 或 `git commit`
- 修改后只展示 `git status` 和 `git diff` 供用户审查

## Electron 约束

- 主进程：禁止阻塞事件循环；IPC 载荷必须可序列化。入口：`src/main/index.ts`。窗口管理：`src/main/windowManager.ts`
- 预加载：仅使用 `contextBridge`；最小化 API 表面；类型定义在 `src/preload/index.d.ts`，桥接实现在 `src/preload/index.ts`
- 渲染进程：Vue 3 Composition API；Pinia 管理状态。入口：`src/renderer/src/main.ts`。路由：`src/renderer/src/router/routes.ts`。路由守卫：`src/renderer/src/router/guards.ts`

## Agent 子系统（src/main/agent）

- `api/` — AI 供应商适配器（Anthropic、OpenAI、Bedrock、Ollama、DeepSeek、LiteLLM）+ 代理 + 重试 + 转换层
- `core/` — 控制器（`core/controller/`）、任务执行引擎（`core/task/`）、提示词、存储、上下文管理、安全模块（`core/security/`）、助手消息解析
- `services/` — 遥测、差异对比、终端
- `integrations/` — 远程终端、本地终端、k8s、通知、杂项工具
- `shared/` — 共享类型、常量、MCP 类型（`shared/mcp.ts`）、技能定义、todo 模式
- `utils/` — 工具函数

**扩展供应商：** 在 `api/providers/` 中创建文件，在 `api/providers/types.ts` 中注册，在 `api/index.ts` 中完善，网络请求统一通过 `api/retry.ts` 路由。

## 主进程服务（src/main/services）

- `logging/` — 统一日志系统（electron-log + NDJSON + 脱敏 + 保留策略）。主进程：`createLogger()`。渲染进程通过 IPC `log:write` 桥接。
- `perf/` — 启动性能分析的时间线标记
- `database/` — 多数据库连接管理（MySQL、PostgreSQL、SQLite、Oracle 驱动）
- `database-ai/` — AI 驱动的数据库助手（模式检索、SQL 生成、流式处理）
- `k8s/` — Kubernetes 资源管理（KubeConfig、Informer、Delta 计算器/推送器）
- `knowledgebase/` — 基于嵌入的知识库搜索（索引、分块、嵌入供应商）
- `terminalOutputBuffer.ts` — 终端输出缓冲工具

## 插件系统（src/main/plugin）

插件加载、IPC 处理器、安装/卸载和清单管理。插件提供统一认证、动态授权以及云服务器和 Kubernetes 的安全连接。

## 数据库迁移（better-sqlite3）

数据库代码位于 `src/main/storage/db/`。服务层在 `src/main/storage/db/chaterm/*.ts`。

新增表或修改表结构：
1. 在 `src/main/storage/db/migrations/` 中创建带时间戳的迁移文件
2. 确保幂等且可重放
3. 在 `src/main/storage/db/chaterm/` 对应的服务文件中添加服务方法
4. 在 `src/main/storage/db/types.ts` 中定义类型

## 国际化

所有用户可见文本必须翻译到全部 11 个语言文件，位于 `src/renderer/src/locales/lang/`：`zh-CN` `zh-TW` `en-US` `ja-JP` `ko-KR` `de-DE` `fr-FF` `it-IT` `pt-PT` `ru-RU` `ar-AR`

## 提交前检查清单

1. `npm run lint && npm run typecheck && npm test` 通过
2. 没有不相关文件的格式变更
3. 提交信息遵循 Conventional Commits 规范
4. UI 变更：更新全部 11 个语言文件
5. 数据库变更：在 `src/main/storage/db/migrations/` 中创建迁移文件
6. 新 IPC 通道：在 `src/preload/index.d.ts` 中定义类型
7. 不提交敏感数据

## 安全

- 禁止在提交中包含 API 密钥、令牌、私有域名
- 所有 IPC 通过 `contextBridge`；验证所有渲染进程的 IPC 消息
- 渲染进程只暴露 `RENDERER_` 前缀的环境变量（参见 `electron.vite.config.ts`）
- 添加依赖前评估安全性和包体积

## 相关文档

- 贡献指南：`CONTRIBUTING.md` / `CONTRIBUTING_zh.md`
- Agent 开发：`AGENTS.md`
- 安全策略：`SECURITY.md`
