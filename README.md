# MarkBloom

MarkBloom 是一个轻量级、本地优先的 Markdown 博客增强工具。它把用户已经写好的普通 Markdown 文章增强成更适合发布的文章包，包括正文结构优化、缺失 frontmatter 补全、标签、分类、slug、封面图 prompt 和文内配图 prompt。

MarkBloom 不是 CMS，不提供登录、数据库、评论、文章管理后台，也不负责发布到 GitHub。

## 隐私边界

MarkBloom 默认不会把用户文章上传到 GitHub。
但如果你使用云端大模型 API，文章内容会发送给对应的大模型服务。
如果你希望文章内容完全不离开本机，请使用 Ollama 本地模型。

用户数据默认保存在 `private_workspace/`：

- `private_workspace/input/`
- `private_workspace/output/enhanced.md`
- `private_workspace/output/metadata.json`
- `private_workspace/assets/`

以下内容已经写入 `.gitignore`，不会被提交到 GitHub：

- `.env`、`.env.local`、`.env.*.local`
- `private_workspace/`
- `workspace/`、`content/`、`articles/`、`drafts/`
- `output/`、`exports/`、`uploads/`
- `assets/generated/`
- `*.generated.png`、`*.generated.jpg`、`*.generated.jpeg`、`*.generated.webp`
- 日志、缓存、依赖和构建产物

前端不会读取 API Key，也不会直接调用大模型 API。所有大模型请求都通过本地 Fastify 服务转发。

## 安装

```bash
pnpm install
```

## 配置

复制 `.env.example` 为 `.env.local`，然后按需填写。

OpenAI-compatible API：

```env
LLM_PROVIDER=openai-compatible
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_API_KEY=your_api_key_here
OPENAI_COMPATIBLE_MODEL=gpt-4.1-mini
```

Ollama 本地模型：

```env
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
```

未配置模型时，MarkBloom 会使用本地启发式兜底逻辑跑通流程；配置模型后会获得更好的生成质量。

## 启动

```bash
pnpm start
```

默认端口：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:8787`

也可以分别启动：

```bash
pnpm server
pnpm dev
```

## 使用

1. 打开本地页面。
2. 点击“加载示例”，或粘贴自己的 Markdown。
3. 点击“解析”识别 frontmatter 和 AI 占位符。
4. 手动填写或点击 AI 按钮补全元信息。
5. 点击“美化正文”和“生成配图建议”查看结果。
6. 点击“一键增强”执行完整流程。
7. 点击“导出”写入 `private_workspace/output/`。

## 输入示例

```md
---
title: ""
description: ""
category: ""
tags: []
slug: ""
cover: ""
coverPrompt: ""
date: ""
---

# 我想做一个轻量级博客工具

<!-- ai:cover -->

我希望写完文章之后，系统可以自动帮我美化内容，并生成 tag、分类和配图。

<!-- ai:image purpose="workflow" -->

最后导出成可以直接发布的 Markdown。
```

## 输出示例

```md
---
title: "如何设计一个轻量级 AI 博客增强工具"
description: "本文介绍一种本地运行的 Markdown 博客增强工具设计方案，支持内容美化、自动标签、自动分类和配图提示词生成。"
category: "产品设计"
tags:
  - AI
  - Markdown
  - 博客工具
slug: "lightweight-ai-blog-enhancer"
cover: ""
coverPrompt: "A clean minimal illustration of a local AI blog enhancer workspace."
date: "2026-06-29"
---

# 如何设计一个轻量级 AI 博客增强工具

<!-- ai:cover prompt="A clean minimal illustration of a local AI blog enhancer workspace." -->

本文介绍一种面向静态博客写作者的本地增强工具。
```

## API

- `POST /api/parse`
- `POST /api/metadata`
- `POST /api/enhance`
- `POST /api/image-prompt`
- `POST /api/generate-image`
- `POST /api/export`
- `POST /api/enhance-all`

图片生成第一版只返回 prompt 和 alt 文本。真实图片生成接口保留骨架，未来启用时也必须写入 `private_workspace/assets/`。
