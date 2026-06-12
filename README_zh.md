<div align="center">
  中文 / <a href="./README.md">English</a> / <a href="./README_ja.md">日本語</a>
</div>
<br>

<p align="center">
  <img src="https://img.shields.io/badge/AI-Native-blue?style=flat" alt="AI Native">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/macOS-000000?style=for-the-badge&logo=apple&logoColor=white" alt="macOS">
  <img src="https://img.shields.io/badge/Windows-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/Linux-FCC624?style=for-the-badge&logo=linux&logoColor=black" alt="Linux">
</p>

## 目录

- [产品介绍](#产品介绍)
- [核心特性](#核心特性)
- [开发指南](#开发指南)
  - [Install Electron](#install-electron)
  - [Install](#install)
  - [Development](#development)
  - [Build](#build)
- [致谢](#致谢)

# 产品介绍

Teleterm 是一款专为基础设施和云资源管理而构建的 AI 原生终端。它使工程师能够使用自然语言执行部署服务、故障排除和解决问题等复杂任务。

凭借其内置的专家级知识库和强大的 AI 推理能力，Teleterm 能够理解您的业务拓扑和运维目标。无需记忆复杂的命令、语法或参数，只需用自然语言描述您的任务目标，Teleterm 即可自主规划并执行跨多个主机或集群的复杂操作，包括代码构建、服务部署、故障诊断和自动回滚等关键流程。

Teleterm 依靠长期记忆和团队知识库，学习团队知识和用户习惯。它的目标是成为您智能的 DevOps 副驾驶，通过可重用的 Agent 技能，帮助工程师更高效地完成日常任务。

> **注：** Teleterm 基于开源项目 [Chaterm](https://github.com/chaterm/Chaterm) 二次开发。

## 核心特性

- **AI 智能代理**

  Agent 能理解目标，自主规划，并跨越多台主机完成问题分析与根因定位，自动闭环完成复杂的流程处理。

  每一步操作均可审核与追溯，并支持快速日志回滚，让 AI 自动化在生产环境中更加安全可靠。

- **智能命令推荐**

  结合用户习惯、本地记忆及当前服务器上下文，推荐最合适的命令，让终端输入更智能、更高效。

- **用户知识库**

  支持导入技术手册、内部文档、脚本和白皮书，构建个人运维知识体系。

  Teleterm 能理解当前基础设施上下文并精准检索相关知识，辅助任务决策与执行。

- **Agent Skill**

  将复杂运维流程封装为可复用的 AI 技能，实现结构化、可靠的自动化执行。

  帮助团队沉淀运维经验，使 AI 能安全、稳定地应用于真实生产环境。

- **插件系统**

  通过插件扩展，实现对公有云服务器与 Kubernetes 的统一认证、动态授权与安全加密连接。

- **数据库工作区**

  支持连接 MySQL、PostgreSQL、SQLite 和 Oracle，完成 schema 浏览、数据查询、DDL 查看、表格行编辑以及数据库上下文 AI 辅助。

## 开发指南

### Install Electron

```sh
1、更换npm源为最新淘宝源
npm config set registry https://registry.npmmirror.com

2、编辑npm 配置文件
npm config edit

3、在打开的配置文件中，添加以下镜像源配置：
electron_mirror=https://cdn.npmmirror.com/binaries/electron/
electron_builder_binaries_mirror=https://npmmirror.com/mirrors/electron-builder-binaries/

4、保存并关闭配置文件后，在命令行中安装 Electron：
npm i electron -D

```

### Install

```bash
node scripts/patch-package-lock.js
npm install
```

如果 Electron 提示原生模块 ABI 不匹配，请按 Electron 运行时重建原生依赖，而不是按本机 Node.js 重建：

```bash
npm run rebuild:native
```

### Development

```bash
npm run dev
```

### Build

```bash
# For windows
npm run build:win

# For macOS
npm run build:mac

# For Linux
npm run build:linux
```

## 致谢

Teleterm 基于开源项目 [Chaterm](https://github.com/chaterm/Chaterm) 二次开发，Chaterm 受益于以下优秀的开源项目：

- **[Cline](https://github.com/cline/cline)** — AI Agent 系统的部分实现参考并改编自 Cline。
- **[RTK](https://github.com/rtk-ai/rtk)** — 用于命令输出过滤，在 Agent 工作流中减少 token 消耗。
