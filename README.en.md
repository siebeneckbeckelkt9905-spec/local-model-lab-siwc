# Local Model Lab · API Bridge

[简体中文](README.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)

> We needed a wheel, so we built one. Only afterward did we notice similar projects on GitHub. Well, here we are.

An independent community project, **not an official OpenAI product**. This Windows desktop app provides a local OpenAI-compatible API Bridge for your own third-party AI clients. The Bridge uses **your own OpenAI API key and separate API billing**. It never forwards ChatGPT subscription usage or SIWC credentials to other tools.

![API Bridge main window](docs/screenshots/api-bridge-zh.jpg)

## Features

- One-click start, stop and restart; binds only `127.0.0.1`, default port `8765`, with a system tray and single-instance behavior.
- `GET /v1/models` and `POST /v1/chat/completions`, including streaming, conversation history, function tool calls and tool-result messages. The client executes tools; this app does not execute external code.
- Official OpenAI Node.js SDK. Models are fetched from your API account, never hardcoded; some listed models may not support Chat Completions.
- GUI for saving an upstream API key, copying the Base URL/local API key/model ID, and running a real inference test.
- Windows current-user DPAPI encryption for the upstream and local API keys. The upstream key is never displayed again.
- Separate SIWC desktop experience for in-app testing only; its credentials and usage do not power the Bridge.

## Install and use

Download `Local-Model-Lab-Setup-0.4.0.exe` or `Local-Model-Lab-Portable-0.4.0.exe` from the matching Release. Double-click on Windows 10/11 x64. Node.js is not required for end users. The builds are unsigned and Windows may show an unknown publisher warning.

1. Create an [OpenAI API key](https://platform.openai.com/api-keys) and check your [API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform). API billing is separate from ChatGPT subscriptions; check the platform for any eligible API-credit benefit.
2. Paste the key into the app, save it, and click **启动服务** (Start service).
3. Refresh the model list. In your third-party client, configure:

   | Field | Value |
   | --- | --- |
   | API type | OpenAI-compatible / OpenAI Chat Completions |
   | Base URL | `http://127.0.0.1:8765/v1` |
   | API key | The app's **local API key**, not your upstream OpenAI key |
   | Model | An ID returned by the app |

4. Send a test in the app or use your client. Real requests consume API usage and may incur charges. If a listed model does not support chat, choose another model your API account can access.

The full chat endpoint is `http://127.0.0.1:8765/v1/chat/completions`. The server does not bind to LAN or public addresses. Closing the window can leave it running in the tray; quitting from the tray stops it.

## SIWC boundary

The [SIWC terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) prohibit general-purpose API access for other tools using a user's ChatGPT plan. The Bridge therefore uses only the user's separately configured OpenAI API key. SIWC is limited to in-app testing. This project does not read Codex private credentials, reverse engineer internal endpoints or evade usage limits.

## Security and data

Installed builds store data in `%APPDATA%\LocalModelLab`; portable builds use `.local-data` beside the EXE. Both are gitignored. The upstream key is stored in a DPAPI-encrypted `api-bridge.dpapi` file and never logged. Regenerating the local API key requires updating your client configuration. If an upstream key leaks, revoke it on the OpenAI API platform.

The local endpoint requires Bearer authentication, binds only the IPv4 loopback address, and does not enable cross-origin sharing. API limits, model access and billing remain controlled by OpenAI. The app shows local request counts; if an official balance is unavailable, it says so explicitly.

## Build from source

Requires Windows, Node.js 22.12+, npm and Git. `install.ps1` fetches a pinned official SIWC DevKit commit, installs dependencies and builds installer and portable EXEs. After initial setup, developers can run `npm test` and `npm run dist:win`. Output is in `release-v0.4.0/`. No personal keys or DevKit source are committed.

## License

Independently authored code is [MIT licensed](LICENSE). The bundled [SIWC DevKit](https://github.com/openai/sign-in-with-chatgpt-devkit) has a separate noncommercial license. MIT does not extend rights to that DevKit, OpenAI services, subscriptions or marks. See [third-party notices](THIRD_PARTY_NOTICES.md) and the [license audit](docs/LICENSE_AUDIT.md).

## FAQ

**Does my ChatGPT subscription pay for Bridge requests?** No. The Bridge uses your OpenAI API account and its own billing or eligible API credits.

**Why are some listed models incompatible with chat?** The official model list does not reliably mark Chat Completions capability; the app does not guess. Test a model that supports this endpoint.

**401 or 429?** For a local 401, check the app's local API key in your client. For upstream 401, replace your OpenAI API key. For 429, check API balance, quota and rate limits.

**Slow portable launch?** The portable EXE self-extracts. Use the installer for daily use.
