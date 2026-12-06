# 本地模型实验室

[English](README.en.md) · [更新记录](CHANGELOG.md) · [安全说明](SECURITY.md)

> 因为需要一个轮子，所以制造了一个轮子。做完才发现 GitHub 上已经有同类项目。但来都来了。

这是一个**独立社区项目，并非 OpenAI 官方产品**。它是供个人学习、实验的 Windows 桌面应用，使用 OpenAI 官方 Sign in with ChatGPT（SIWC）DevKit 授权，在应用内查看真实可用模型并发送文本测试消息。软件不提供通用 API 转发、第三方客户端 Base URL 或 API Key。

![应用主界面，未登录状态](docs/screenshots/main-zh.png)

## 功能

- 浏览器完成官方 OAuth 授权；DevKit 处理凭证续期和退出登录。
- 从官方接口读取当前账户实际可用的模型，不硬编码模型 ID。
- 流式显示单条测试消息的回复，并渲染常见 Markdown。
- Windows 单实例、系统托盘、深浅色界面（依系统设置）。
- 凭证使用 Windows 当前用户 DPAPI 加密；应用不导出 Token。

当前界面是单轮文本测试器，不提供多轮聊天、工具执行或 OpenAI-compatible API。发送测试消息会使用 ChatGPT 计划额度；官方接口若没有提供可读取的剩余额度，界面会明确说明。

## 安装与首次使用

在 Releases 下载 `Local-Model-Lab-Setup-0.3.1.exe`（一键安装）或 `Local-Model-Lab-Portable-0.3.1.exe`（便携版）。Windows 10/11 x64 双击运行；不需要 Node.js、PowerShell 或手动安装依赖。当前构建未进行代码签名，系统可能显示发布者未知；如不信任文件，请检查下方 SHA-256 或自行从源码构建。

1. 点击“登录 ChatGPT”，在默认浏览器完成官方授权。
2. 返回应用，点击“刷新可用模型”，选择官方返回的模型。
3. 输入测试消息，确认额度提示后点击“发送”。

安装版的应用数据在 `%APPDATA%\LocalModelLab`；便携版在 EXE 同目录的 `.local-data`。退出登录后，若希望彻底移除本机数据，请关闭应用并删除对应目录。不要把这些目录上传到 GitHub。关闭窗口时应用留在托盘；从托盘菜单选择“退出”可完全结束。

## 从源码构建

需 Windows、Node.js 22.12+、npm、Git。运行 `install.ps1` 会在项目内获取固定提交 `0a36fefeb913055c8c7a1a29b63d82b96b2e841a` 的官方 DevKit、安装依赖、编译并构建两种 EXE。源码仓库不包含 DevKit 或任何凭证。开发者也可运行 `npm test` 和 `npm run dist:win`。输出位于 `release-v0.3.1/`，校验值见对应版本的 `SHA256SUMS.txt`。

## 许可与使用边界

本仓库**独立编写的代码**采用 [MIT License](LICENSE)。依赖的 [官方 DevKit](https://github.com/openai/sign-in-with-chatgpt-devkit) 使用 **Sign-in with ChatGPT DevKit Noncommercial License v1.0**，仅允许许可证定义的非商业用途；包含 DevKit 的二进制发行版也受该许可证约束。MIT 不扩大 DevKit、ChatGPT 服务、商标或订阅的授权范围。完整摘要见 [第三方声明](THIRD_PARTY_NOTICES.md)和[许可核查](docs/LICENSE_AUDIT.md)。

[SIWC 文档](https://developers.openai.com/siwc/token-sharing-open-source)与[SIWC 条款](https://openai.com/policies/sign-in-with-chatgpt-terms/)说明开源本地应用可请求使用计划额度进行符合条件的 Responses API 请求，但开源本身不授予通用 API 转发或商业使用权。本项目因此不提供 OpenAI-compatible 代理，不读取 Codex 私有凭证，不调用内部接口，也不规避额度限制。

## 常见问题

**浏览器没有打开或授权失败？** 检查默认浏览器、网络及防火墙是否允许官方 OAuth 回调；重新点击登录。授权必须由你在浏览器内完成，应用不会伪造成功状态。

**为什么模型列表为空？** 先确认界面显示已登录并已授权计划使用，然后刷新模型。可用模型由账户和官方服务决定。

**能配置第三方客户端吗？** 不能。此版本是本地桌面体验程序，没有 Base URL、监听端口或本地 API Key。

**便携版启动较慢？** 便携 EXE 首次运行需要解压，且可能受到安全扫描影响。安装版通常更适合日常使用。

**如何核验下载文件？** 在 PowerShell 执行 `Get-FileHash 文件路径 -Algorithm SHA256` 并与 Release 的 `SHA256SUMS.txt` 比对；普通用户也可用可信的图形化校验工具。
