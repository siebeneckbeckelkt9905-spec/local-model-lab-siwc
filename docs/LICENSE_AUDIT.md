# 许可与授权核查（2026-12-06）

## 源码和二进制

本仓库独立编写的 `src/`、`desktop/`、脚本和文档采用 MIT License。仓库不提交官方 DevKit 源码，构建脚本从 [OpenAI 官方仓库](https://github.com/openai/sign-in-with-chatgpt-devkit) 获取固定提交。打包产物包含官方 DevKit，因此**整包不能被称为仅适用 MIT**；其中的 DevKit 部分仍受 [Sign-in with ChatGPT DevKit Noncommercial License v1.0](https://github.com/openai/sign-in-with-chatgpt-devkit/blob/main/LICENSE) 约束。许可证允许规定范围内的非商业分发，要求保留许可证、归属和第三方声明，不授予服务或商标权。本项目没有修改 DevKit 文件。

## SIWC 服务范围

[官方概览](https://developers.openai.com/siwc/token-sharing-open-source) 针对开源、本地托管应用描述了符合条件的 Responses API 请求。[预览限制](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) 要求特定请求形式和参数。[SIWC 条款](https://openai.com/policies/sign-in-with-chatgpt-terms/)明确要求使用应用自己的名称，并禁止将用户计划提供给其他工具作通用 API 访问。因此 SIWC 只用于应用内直接推理测试。v0.4.0 的本地 API Bridge 使用用户单独提供的 OpenAI API Key，依据 API 平台独立计费，不使用 SIWC Token 或 ChatGPT 计划额度。[品牌指南](https://openai.com/brand/)另限制 OpenAI 商标的使用，本项目仅在描述登录和服务来源时提及 ChatGPT。

## 依赖

直接运行时依赖：`@siwc/local`（DevKit 非商业许可证）及 `@primno/dpapi`（MIT）。DevKit 关键间接依赖 `openai` 为 Apache-2.0，`jose` 与 `proper-lockfile` 为 MIT。构建依赖 `electron`、`electron-builder` 为 MIT，`typescript` 为 Apache-2.0。官方 DevKit 编译产物中的 `LICENSE` 和 `THIRD_PARTY_NOTICES.md` 随 EXE 一起打包；Electron 还自带 Chromium 许可清单。完整依赖版本见 `package-lock.json` 和 DevKit 固定提交。

本次 `npm audit --omit=dev` 报告生产依赖 0 项漏洞。完整开发依赖审计仍有 11 项中危告警，来自构建工具链；已升级 Electron 并覆盖受影响的 `tar` 版本以消除高危项。正式发布前应再次运行审计。
