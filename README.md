# ASC Studio

**Open-source GUI for App Store Connect API**

Manage your iOS apps, versions, screenshots, TestFlight, in-app purchases, and more — all from a beautiful local web interface. Your credentials never leave your machine.

**[中文文档](#中文文档)**

---

## Features

- **App Management** — View and manage all your App Store Connect apps
- **Version Control** — Track app versions, states, and submit for review
- **Screenshot Management** — Upload, reorder, and manage screenshots per device and locale
- **AI App Shots** — Generate professional App Store screenshots with Gemini AI
- **Localization Editor** — Side-by-side multi-language metadata editing
- **TestFlight** — Manage beta groups, add testers, CSV import/export
- **In-App Purchases** — Create and manage consumable/non-consumable IAPs
- **Subscriptions** — Manage subscription groups and plans
- **Certificates & Profiles** — View signing certificates and provisioning profiles
- **Device Management** — Register and manage test devices
- **Dark Mode** — Full light/dark/system theme support
- **i18n** — English and Chinese interface
- **Cmd+K Search** — Quick navigation to any app or page

## Security

ASC Studio is a **local-first** tool. Your sensitive data is protected:

- `.p8` private keys are **never uploaded** — only the local file path is stored
- Credentials are saved to `~/.asc-studio/credentials.json` with `0600` permissions (owner-only read/write)
- API routes **only accept localhost connections** — remote requests are rejected with 403
- No database, no cloud storage, no telemetry

## Quick Start

### Option 1: npx (Recommended)

```bash
npx asc-studio
```

Then open http://localhost:3000

### Option 2: Docker

```bash
git clone https://github.com/mrliang-github/asc-studio.git
cd asc-studio
docker compose up
```

### Option 3: Development

```bash
git clone https://github.com/mrliang-github/asc-studio.git
cd asc-studio
pnpm install
pnpm dev
```

## Setup

1. **Generate an API Key** in [App Store Connect](https://appstoreconnect.apple.com/) → Users and Access → Integrations → Team Keys
2. **Download the `.p8` private key** file and save it somewhere secure on your computer
3. **Open ASC Studio** and enter your:
   - **Issuer ID** — Found on the same page as your API keys
   - **Key ID** — The ID of your API key
   - **Private Key Path** — Absolute path to your `.p8` file (e.g., `~/.asc/AuthKey_XXXXXX.p8`)
4. *(Optional)* Add a **Gemini API Key** for AI screenshot generation

## AI Screenshots

The AI screenshot feature uses Google's Gemini API to generate professional App Store screenshots.

- **Requires a paid Gemini API Key** — Image generation (`gemini-2.0-flash-exp`) has no free tier
- **Text generation is free** — AI copy suggestions use `gemini-2.0-flash` which has a free tier
- Configure your key in Settings or during initial setup

## Tech Stack

- **Framework**: Next.js 16 (App Router, Standalone Output)
- **UI**: React 19 + shadcn/ui + Tailwind CSS v4
- **i18n**: next-intl (English/Chinese)
- **State**: Zustand
- **Auth**: ES256 JWT (jose)
- **AI**: Google Gemini API

## CLI Options

```bash
npx asc-studio --port=8080    # Custom port
npx asc-studio --host=0.0.0.0 # Listen on all interfaces (use with caution)
```

Environment variables are also supported:

```bash
PORT=8080 HOST=127.0.0.1 npx asc-studio
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and guidelines.

## License

[MIT](LICENSE)

---

# 中文文档

**开源的 App Store Connect 可视化管理工具**

在本地 Web 界面中管理你的 iOS 应用、版本、截图、TestFlight、内购等。你的凭据永远不会离开你的电脑。

## 功能特性

- **应用管理** — 查看和管理所有 App Store Connect 应用
- **版本管理** — 追踪版本状态，提交审核
- **截图管理** — 按设备和语言上传、排序、管理截图
- **AI 截图生成** — 用 Gemini AI 生成专业的 App Store 截图
- **多语言编辑器** — 并排对比编辑多语言元数据
- **TestFlight** — 管理测试组、添加测试员、CSV 批量导入/导出
- **内购管理** — 创建和管理消耗型/非消耗型内购
- **订阅管理** — 管理订阅组和订阅计划
- **证书和描述文件** — 查看签名证书和描述文件
- **设备管理** — 注册和管理测试设备
- **深色模式** — 完整的浅色/深色/跟随系统主题
- **双语界面** — 中文和英文
- **Cmd+K 搜索** — 快速跳转到任意应用或页面

## 安全性

ASC Studio 是一个**本地优先**的工具，你的敏感数据受到严格保护：

- `.p8` 私钥**永远不会被上传** — 只存储本地文件路径
- 凭据保存在 `~/.asc-studio/credentials.json`，文件权限 `0600`（仅属主可读写）
- API 路由**仅接受本地连接** — 非本地请求直接返回 403
- 无数据库、无云存储、无遥测数据收集

## 快速开始

### 方式一：npx（推荐）

```bash
npx asc-studio
```

然后打开 http://localhost:3000

### 方式二：Docker

```bash
git clone https://github.com/mrliang-github/asc-studio.git
cd asc-studio
docker compose up
```

### 方式三：开发模式

```bash
git clone https://github.com/mrliang-github/asc-studio.git
cd asc-studio
pnpm install
pnpm dev
```

## 配置步骤

1. 在 [App Store Connect](https://appstoreconnect.apple.com/) → 用户和访问 → 集成 → 团队密钥 中**生成 API 密钥**
2. **下载 `.p8` 私钥文件**，保存到电脑上的安全位置
3. **打开 ASC Studio** 并输入：
   - **Issuer ID** — 在 API 密钥页面可以找到
   - **Key ID** — API 密钥的 ID
   - **私钥路径** — `.p8` 文件的绝对路径（如 `~/.asc/AuthKey_XXXXXX.p8`）
4. *（可选）* 添加 **Gemini API Key** 以使用 AI 截图生成功能

## AI 截图功能说明

AI 截图功能使用 Google Gemini API 生成专业级 App Store 截图。

- **需要付费的 Gemini API Key** — 图片生成模型无免费额度
- **文案生成免费** — AI 文案建议使用的文本模型有免费额度
- 在设置页面或初始配置时添加 Key

## 命令行参数

```bash
npx asc-studio --port=8080     # 自定义端口
npx asc-studio --host=0.0.0.0  # 监听所有网络接口（谨慎使用）
```

也支持环境变量：

```bash
PORT=8080 HOST=127.0.0.1 npx asc-studio
```

## 参与贡献

查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解开发环境配置和贡献指南。

## 许可证

[MIT](LICENSE)
