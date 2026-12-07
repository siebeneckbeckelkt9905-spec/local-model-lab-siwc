# 本地模型实验室 · API Bridge

[English](README.en.md) · [更新记录](CHANGELOG.md) · [安全说明](SECURITY.md)

> 因为需要一个轮子，所以制造了一个轮子。做完才发现 GitHub 上已经有同类项目。但来都来了。

这是一个独立社区项目，**并非 OpenAI 官方产品**。Windows 图形界面提供本地 OpenAI-compatible API Bridge，供你自己的第三方 AI 客户端使用。Bridge 使用**你自己的 OpenAI API Key**及独立的 API 计费；ChatGPT 订阅和 SIWC 授权不会用于转发第三方请求。

![API Bridge 主界面](docs/screenshots/api-bridge-zh.jpg)

## 功能

- 一键启动、停止、重启本地服务；仅监听 `127.0.0.1`，默认端口 `8765`，单实例、系统托盘。
- OpenAI-compatible `GET /v1/models` 与 `POST /v1/chat/completions`；支持流式输出、多轮消息、函数工具调用及工具结果回传。工具由第三方客户端执行，本应用不执行外部代码。
- 使用 OpenAI 官方 Node.js SDK 请求 API。模型列表来自你的 API 账户，不硬编码；列表中部分模型可能不支持聊天接口。
- 图形界面保存原始 API Key、生成独立本地 API Key、复制 Base URL 和模型 ID，并进行真实连通性测试。
- 原始 API Key 和本地 API Key 用 Windows 当前用户 DPAPI 加密保存在本机。界面不回显原始 API Key。
- 独立保留 SIWC 桌面体验功能；该登录仅供本应用内推理测试，不会提供 Bridge 额度或凭证。

## 安装与使用

从对应版本的 Releases 下载 `Local-Model-Lab-Setup-0.4.0.exe`（安装版）或 `Local-Model-Lab-Portable-0.4.0.exe`（便携版）。Windows 10/11 x64 双击运行，无需安装 Node.js。此构建未签名，Windows 可能显示“未知发布者”。

1. 到 [OpenAI API 平台](https://platform.openai.com/api-keys)创建 API Key，并确认 [API 计费](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)设置。ChatGPT 订阅与 API 计费分开；某些符合条件的订阅可能有独立 API 额度权益，以平台显示为准。
2. 在应用中粘贴 API Key，点击“保存”，再点击“启动服务”。
3. 点击“刷新模型”，选一个支持聊天的模型。第三方客户端填写：

   | 项目 | 填写内容 |
   | --- | --- |
   | API 类型 | OpenAI-compatible / OpenAI Chat Completions |
   | Base URL | `http://127.0.0.1:8765/v1` |
   | API Key | 应用显示的**本地 API Key**，不是原始 OpenAI API Key |
   | 模型 | 应用实时返回的模型 ID |

4. 在应用内发送测试消息，或直接使用第三方客户端。真实请求会产生 API 用量和可能的费用。若客户端将测试请求发给不支持聊天的模型，请换用 API 账户可访问的聊天模型。

若客户端需要完整接口 URL，聊天接口是 `http://127.0.0.1:8765/v1/chat/completions`。本地服务不对局域网或公网开放。关闭窗口时服务仍可留在系统托盘；从托盘菜单退出会停止服务。

## 与 SIWC 的界限

[SIWC 条款](https://openai.com/policies/sign-in-with-chatgpt-terms/)要求用户的 ChatGPT 计划只用于其连接的应用，禁止为其他工具提供通用 API 访问。因此本项目的第三方客户端 Bridge **只使用用户自行配置的 OpenAI API Key**。SIWC 模块仅供应用内体验，两个凭证体系互不替代；本项目不读取 Codex 私有凭证，不调用内部接口，也不绕过额度限制。

## 数据与安全

安装版数据位于 `%APPDATA%\LocalModelLab`；便携版位于 EXE 同目录的 `.local-data`。这些目录在 `.gitignore` 中排除。原始 API Key 不写入日志，保存在 DPAPI 加密文件 `api-bridge.dpapi` 中。本地 API Key 可以重新生成；重置后需在第三方客户端更新。请勿将配置目录或错误报告中的个人内容上传到公开仓库。若原始 API Key 泄露，请在 OpenAI API 平台撤销并更换。

本地接口仍需 Bearer 鉴权。服务只绑定 IPv4 回环地址，未启用跨域共享。第三方客户端发出的请求由官方 API 限额、模型可用性和计费规则约束。界面只显示本地请求计数，不展示未经核实的 API 余额；实际用量和费用请到 OpenAI 平台查看。

## 从源码构建

Windows、Node.js 22.12+、npm、Git。运行 `install.ps1` 会获取固定提交的官方 SIWC DevKit、安装依赖并生成安装版和便携版。完成首次安装后，开发者可运行 `npm test`、`npm run dist:win`。输出在 `release-v0.4.0/`。源码仓库不包含个人密钥或 DevKit 源码。

## 许可

本仓库独立编写的代码采用 [MIT License](LICENSE)。打包的 [SIWC DevKit](https://github.com/openai/sign-in-with-chatgpt-devkit) 另受其非商业许可证约束；MIT 不扩大 DevKit、服务、订阅或商标授权。详情见[第三方声明](THIRD_PARTY_NOTICES.md)和[许可核查](docs/LICENSE_AUDIT.md)。

## 常见问题

**能用 ChatGPT Plus/Pro 订阅支付 API 请求吗？** Bridge 使用 OpenAI API Key 和 API 计费，不使用 SIWC 订阅额度。以 API 平台显示的实际信用额度与费用为准。

**模型列表为什么包括无法聊天的模型？** 官方模型列表没有提供可靠的聊天能力筛选字段；应用不猜测或伪造。请选择实际支持 Chat Completions 的模型并测试。

**提示 401/429？** 401 检查 API Key；429 检查 API 额度、余额与速率限制。若是本地 401，检查第三方客户端是否填了应用的本地 API Key。

**便携版启动较慢？** 便携 EXE 首次运行要解压，安装版更适合日常使用。
