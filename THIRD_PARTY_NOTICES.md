# 第三方许可摘要

本项目使用以下直接或关键间接依赖。最终许可证以各包随附文本为准。

| 组件 | 许可证 | 用途 |
| --- | --- | --- |
| OpenAI Sign in with ChatGPT DevKit (`@siwc/local`) | Sign-in with ChatGPT DevKit Noncommercial License v1.0 | 官方 SIWC 客户端；仅限许可范围内的非商业使用 |
| `@primno/dpapi` | MIT | Windows DPAPI 凭证加密 |
| `electron` | MIT | 桌面运行时 |
| `electron-builder` | MIT | Windows 打包 |
| `typescript` | Apache-2.0 | 源码编译 |
| `openai` | Apache-2.0 | 官方 OpenAI API SDK；API Bridge 直接依赖，亦为 DevKit 依赖 |
| `jose` | MIT | DevKit 间接依赖 |
| `proper-lockfile` | MIT | DevKit 间接依赖 |

DevKit 自带的 `LICENSE`、`NOTICE` 和 `THIRD_PARTY_NOTICES.md` 应随其编译产物保留。npm 依赖树还包含间接依赖；发布二进制文件时应以锁文件和包内许可证文本为准核查完整清单。DevKit 许可不授予 OpenAI 服务、商标或商业用途权利。
