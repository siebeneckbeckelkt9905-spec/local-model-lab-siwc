import { createChatGPT, type ChatGPTClient } from '@siwc/local';
import { createWindowsCredentialEncryption } from './crypto.js';

/** A local SIWC client. No proxy, token export, or generic API endpoint. */
export function createLocalClient(storageDir: string, openBrowser: (url: string) => Promise<void>): ChatGPTClient {
  return createChatGPT({
    appName: '本地模型实验室',
    appId: 'local-model-lab',
    redirectPort: 0,
    storageDir,
    sendHostId: true,
    credentialEncryption: createWindowsCredentialEncryption(),
    openBrowser,
  });
}
