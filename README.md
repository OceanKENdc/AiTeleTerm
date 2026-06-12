<div align="center">
  <a href="./README_zh.md">中文</a> / English / <a href="./README_ja.md">日本語</a>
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

## Table of Contents

- [Introduction](#introduction)
- [Key Features](#key-features)
- [Development Guide](#development-guide)
  - [Install Electron](#install-electron)
  - [Install](#install)
  - [Development](#development)
  - [Build](#build)
- [Acknowledgements](#acknowledgements)

# Introduction

Teleterm is an AI-native terminal built for infrastructure and cloud resource management. It enables engineers to use natural language to perform complex tasks such as deploying services, troubleshooting, and resolving problems.

With its built-in expert-level knowledge base and powerful AI reasoning capabilities, Teleterm understands your business topology and operational goals. No need to memorize complex commands, syntax, or parameters — simply describe your task objectives in natural language, and Teleterm can autonomously plan and execute complex operations across multiple hosts or clusters, including key processes such as code building, service deployment, fault diagnosis, and automatic rollback.

Powered by long-term memory and team knowledge bases, Teleterm learns team knowledge and user habits. Its goal is to be your intelligent DevOps co-pilot, allowing engineers to complete daily tasks more efficiently through reusable agent skills.

> **Note:** Teleterm is based on the open-source project [Chaterm](https://github.com/chaterm/Chaterm).

## Key Features

- **AI Agent**

  The Agent understands the target, autonomously plans, and performs problem analysis and root cause localization across multiple hosts, automatically closing the loop to complete complex process handling.

  Every operation is auditable and traceable, and supports rapid log rollback, making AI automation more secure and reliable in production environments.

- **Smart completion**

  Combining user habits, local memory, and the current server context, the Agent recommends the most suitable commands, making terminal input smarter and more efficient.

- **Knowledge Base**

  Supports importing technical manuals, internal documents, scripts, and white papers to build a personal maintenance knowledge system.

  Teleterm understands the current infrastructure context and accurately retrieves relevant knowledge to assist in task decision-making and execution.

- **Agent Skill**

  Encapsulates complex maintenance processes into reusable AI skills, achieving structured and reliable automated execution.

  Help teams accumulate operational experience, enabling AI to be applied securely and stably in real production environments.

- **Plugin System**

  Through plugin extensions, achieve unified authentication, dynamic authorization, and secure encrypted connections for public cloud servers and Kubernetes.

- **Database Workspace**

  Connect to MySQL, PostgreSQL, SQLite, and Oracle to browse schemas, query data, inspect DDL, edit table rows, and use database-aware AI assistance.

## Development Guide

### Install Electron

```sh
npm i electron -D
```

### Install

```bash
node scripts/patch-package-lock.js
npm install
```

If Electron reports a native module ABI mismatch, rebuild native dependencies for Electron instead of the local Node.js runtime:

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

## Acknowledgements

Teleterm builds upon the open-source project [Chaterm](https://github.com/chaterm/Chaterm), which in turn builds upon:

- **[Cline](https://github.com/cline/cline)** — portions of the AI Agent system are adapted from Cline.
- **[RTK](https://github.com/rtk-ai/rtk)** — command output filtering to reduce token usage in agent workflows.
