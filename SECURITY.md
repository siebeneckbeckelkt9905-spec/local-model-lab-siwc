# 安全政策 / Security Policy

当前维护版本：0.3.x。请勿把 OAuth Token、API Key、凭证文件、完整日志或个人信息写入公开 Issue。

若仓库启用了 GitHub 私密漏洞报告，请通过 **Security → Report a vulnerability** 提交。若尚未启用，请先开一个不含敏感细节的 Issue，请维护者提供私密联系方式。收到报告后，维护者将确认问题并安排修复；目前不承诺固定响应时间。

凭证由官方 SIWC DevKit 管理，并使用 Windows 当前用户 DPAPI 加密。安装版应用数据位于 `%APPDATA%\LocalModelLab`，便携版位于 EXE 同目录 `.local-data`。源码仓库不会收集或同步这些文件。若怀疑授权泄露，请在 ChatGPT 设置中撤销该应用授权并退出登录。

公开源码前应检查 Git 暂存区与整个提交历史。`.gitignore` 只阻止未来误提交；已经提交的秘密必须撤销或轮换，并从历史中清理。未经签名的发行文件应核对 SHA-256。

---

Supported version: 0.3.x. Do not post tokens, API keys, credential files, full logs, or personal information in public issues. Use GitHub private vulnerability reporting when available. Otherwise, open a non-sensitive issue asking the maintainer for a private contact channel. No fixed response-time commitment is currently offered.
