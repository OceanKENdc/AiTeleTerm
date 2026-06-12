<div align="center">
  <a href="./README_zh.md">中文</a> / <a href="./README.md">English</a> / 日本語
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

## 目次

- [製品紹介](#製品紹介)
- [主な機能](#主な機能)
- [開発ガイド](#開発ガイド)
  - [Electronのインストール](#electronのインストール)
  - [インストール](#インストール)
  - [開発](#開発)
  - [ビルド](#ビルド)
- [謝辞](#謝辞)

# 製品紹介

Teletermは、インフラストラクチャおよびクラウドのリソース管理向けに構築されたAIネイティブターミナルです。エンジニアは自然言語を使用して、サービスのデプロイ、トラブルシューティング、問題解決といった複雑なタスクを実行できます。

Teletermは、組み込みのエキスパートレベルの知識ベースと強力なAI推論機能により、お客様のビジネストポロジーと運用目標を理解します。複雑なコマンド、構文、パラメータを記憶する必要はありません。タスクの目的を自然言語で記述するだけで、Teletermはコード構築、サービスデプロイ、障害診断、自動ロールバックといった主要プロセスを含む、複数のホストまたはクラスタにわたる複雑な操作を自律的に計画および実行できます。

> **注:** Teletermはオープンソースプロジェクト [Chaterm](https://github.com/chaterm/Chaterm) をベースに開発されています。

## 主な機能

- **AIインテリジェントエージェント**

  エージェントはターゲットを理解し、自律的に計画を立て、複数のホストにまたがる問題分析と根本原因の特定を行い、ループを自動的に閉じて複雑なプロセス処理を完了します。

  すべての操作は監査および追跡可能であり、迅速なログロールバックをサポートしています。

- **インテリジェントコマンド推奨**

  ユーザーの習慣、ローカルメモリ、現在のサーバーコンテキストを組み合わせて、最適なコマンドを推奨します。

- **ユーザーナレッジベース**

  技術マニュアル、社内文書、スクリプト、ホワイトペーパーをインポートして、個人のメンテナンスナレッジシステムを構築できます。

- **エージェントスキル**

  複雑なメンテナンスプロセスを再利用可能なAIスキルにカプセル化し、構造化された信頼性の高い自動実行を実現します。

- **プラグインシステム**

  プラグイン拡張機能を通じて、パブリッククラウドサーバーとKubernetesの統合認証、動的認可、安全な暗号化接続を実現します。

## 開発ガイド

### Electronのインストール

```sh
npm i electron -D
```

### インストール

```bash
node scripts/patch-package-lock.js
npm install
```

### 開発

```bash
npm run dev
```

### ビルド

```bash
# Windows向け
npm run build:win

# macOS向け
npm run build:mac

# Linux向け
npm run build:linux
```

## 謝辞

Teletermはオープンソースプロジェクト [Chaterm](https://github.com/chaterm/Chaterm) をベースに開発されており、Chatermは以下の優れたオープンソースプロジェクトの上に成り立っています：

- **[Cline](https://github.com/cline/cline)** — AI Agent システムの一部は Cline を参考に改編しています。
- **[RTK](https://github.com/rtk-ai/rtk)** — Agent ワークフローでの token 消費を削減するコマンド出力フィルタリングに使用しています。
