# Local Model Lab

[简体中文](README.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)

> We needed a wheel, so we built one. Only afterward did we notice similar projects on GitHub. Well, here we are.

This is an **independent community project, not an official OpenAI product**. It is a Windows desktop app for personal learning and experimentation. It uses the official Sign in with ChatGPT (SIWC) DevKit to authorize in a browser, discover actually available models, and send text test messages inside the app. It does not expose a generic API proxy, a third-party client Base URL, or a local API key.

![Main window before sign-in](docs/screenshots/main-zh.png)

## Features

- Official browser OAuth; the DevKit handles token renewal and disconnect.
- Live model discovery for the signed-in account; no hardcoded model IDs.
- Streaming single-message tests with basic Markdown rendering.
- Single-instance Windows app, tray behavior, and system-aware light/dark styling.
- OAuth credentials encrypted with Windows DPAPI for the current user; tokens are never exported to the UI.

The current UI is a single-turn text tester. It does not offer multi-turn chat, tool execution, or an OpenAI-compatible API. Test messages consume plan usage. If the official interface does not provide remaining quota, the UI says so.

## Install and use

Download `Local-Model-Lab-Setup-0.3.1.exe` (one-click installer) or `Local-Model-Lab-Portable-0.3.1.exe` from Releases. Double-click on Windows 10/11 x64. Node.js and a terminal are not required. These builds are currently unsigned, so Windows may identify the publisher as unknown. Verify the SHA-256 checksum or build from source if you are unsure.

1. Click **登录 ChatGPT** and complete authorization in your default browser.
2. Return to the app and click **刷新可用模型** to load available models.
3. Choose a model, enter a test message, confirm the plan-usage notice, and send it.

Installed builds store app data under `%APPDATA%\LocalModelLab`; the portable build uses `.local-data` beside the EXE. To remove local data completely, exit the app and delete that directory. Never upload it to GitHub. Closing the window keeps the app in the tray; choose **退出** from the tray menu to quit.

## Build from source

Requires Windows, Node.js 22.12+, npm, and Git. `install.ps1` fetches the official DevKit at pinned commit `0a36fefeb913055c8c7a1a29b63d82b96b2e841a`, installs dependencies, compiles, and creates both EXEs. The source repository contains neither the DevKit nor credentials. Developers can also run `npm test` and `npm run dist:win`. Outputs are in `release-v0.3.1/`; see the matching version's `SHA256SUMS.txt`.

## License and service boundaries

The **independently authored code in this repository** is under [MIT](LICENSE). The [official DevKit](https://github.com/openai/sign-in-with-chatgpt-devkit) has a separate **Sign-in with ChatGPT DevKit Noncommercial License v1.0**. Distributions containing it are limited to uses permitted by that license. MIT does not expand rights to the DevKit, ChatGPT services, subscriptions, or trademarks. See [third-party notices](THIRD_PARTY_NOTICES.md) and the [license audit](docs/LICENSE_AUDIT.md).

The [SIWC documentation](https://developers.openai.com/siwc/token-sharing-open-source) and [SIWC terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) describe eligible Responses API requests by open-source local apps. Being open-source is not blanket permission for a general API forwarding service or commercial use. This project does not read private Codex credentials, reverse engineer internal interfaces, or bypass usage limits.

## FAQ

**The browser does not open or authorization fails.** Check your default browser, network, and firewall for the official OAuth callback, then retry. You must authorize in the browser yourself.

**The model list is empty.** Make sure the UI shows an authorized session, then refresh. Actual availability depends on the account and service.

**Can I configure a third-party AI client?** No. This app has no Base URL, listening port, or local API key.

**Why is the portable build slow to start?** It self-extracts, and security scanning can add delay. Use the installed build for routine use.

**How do I verify a download?** Compare its SHA-256 hash with the Release's `SHA256SUMS.txt` using a trusted checksum tool.
