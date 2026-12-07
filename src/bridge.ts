import { createServer, type Server, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import OpenAI from 'openai';
import { createWindowsCredentialEncryption } from './crypto.js';

type Settings = { apiKey: string; localKey: string; port: number; autoStart: boolean };
const allowed = new Set(['model', 'messages', 'stream', 'stream_options', 'temperature', 'top_p', 'max_tokens', 'max_completion_tokens', 'n', 'stop', 'presence_penalty', 'frequency_penalty', 'tools', 'tool_choice', 'parallel_tool_calls', 'response_format', 'seed', 'logprobs', 'top_logprobs', 'user', 'store', 'metadata', 'reasoning_effort', 'verbosity', 'service_tier', 'modalities', 'audio', 'prediction']);
const json = (res: ServerResponse, status: number, value: unknown) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(value));
};
const errorBody = (message: string, type = 'invalid_request_error', code: string | null = null) => ({ error: { message, type, code } });
const apiError = (error: unknown) => {
  if (error instanceof OpenAI.APIError) return { status: error.status || 502, body: errorBody(error.message, error.type || 'api_error', error.code || null) };
  return { status: 502, body: errorBody('无法连接 OpenAI API，请检查网络后重试。', 'api_error', 'connection_error') };
};
async function bodyOf(req: IncomingMessage): Promise<Record<string, unknown>> {
  let size = 0; const chunks: Buffer[] = [];
  for await (const chunk of req) { size += chunk.length; if (size > 8 * 1024 * 1024) throw new Error('请求内容超过 8 MB'); chunks.push(chunk); }
  const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请求内容必须是 JSON 对象');
  return parsed as Record<string, unknown>;
}

export class ApiBridge {
  private settings!: Settings;
  private server?: Server;
  private stats = { requests: 0, success: 0, failed: 0 };
  private readonly cipher = createWindowsCredentialEncryption();
  private readonly file: string;
  constructor(private readonly dataDir: string) { this.file = join(dataDir, 'api-bridge.dpapi'); }
  async init() {
    if (!(await this.cipher.isAvailable())) throw new Error('Windows 凭证加密不可用');
    await mkdir(this.dataDir, { recursive: true });
    try {
      const plaintext = await this.cipher.decrypt(await readFile(this.file));
      const saved = JSON.parse(plaintext) as Settings;
      if (!saved.localKey || !Number.isInteger(saved.port) || saved.port < 1024 || saved.port > 65535) throw new Error('配置文件无效');
      this.settings = saved;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw new Error('无法读取本地加密配置，请检查 Windows 账户或文件权限');
      this.settings = { apiKey: '', localKey: randomBytes(32).toString('base64url'), port: 8765, autoStart: false };
      await this.save();
    }
    if (this.settings.autoStart && this.settings.apiKey) await this.start().catch(() => {});
  }
  private async save() {
    const encrypted = await this.cipher.encrypt(JSON.stringify(this.settings));
    const temp = `${this.file}.${process.pid}.tmp`;
    await writeFile(temp, encrypted, { flag: 'wx' });
    await rename(temp, this.file);
  }
  status() { return { running: !!this.server, port: this.settings.port, baseUrl: `http://127.0.0.1:${this.settings.port}/v1`, localKey: this.settings.localKey, hasApiKey: !!this.settings.apiKey, autoStart: this.settings.autoStart, stats: this.stats }; }
  async setApiKey(key: string) {
    const trimmed = key.trim();
    if (trimmed && (!trimmed.startsWith('sk-') || trimmed.length > 500)) throw new Error('请输入有效格式的 OpenAI API Key');
    this.settings.apiKey = trimmed; await this.save();
    return this.status();
  }
  async setOptions(options: { port: number; autoStart: boolean }) {
    if (!Number.isInteger(options.port) || options.port < 1024 || options.port > 65535) throw new Error('端口应为 1024–65535 的整数');
    if (typeof options.autoStart !== 'boolean') throw new Error('自动启动设置无效');
    if (this.server && options.port !== this.settings.port) throw new Error('请先停止服务，再修改端口');
    this.settings.port = options.port; this.settings.autoStart = options.autoStart; await this.save(); return this.status();
  }
  async regenerateLocalKey() { this.settings.localKey = randomBytes(32).toString('base64url'); await this.save(); return this.status(); }
  private client() { if (!this.settings.apiKey) throw new Error('请先填写自己的 OpenAI API Key'); return new OpenAI({ apiKey: this.settings.apiKey, timeout: 180_000, maxRetries: 2 }); }
  async models() {
    const page = await this.client().models.list({ timeout: 20_000 });
    return page.data.map((m) => ({ id: m.id, created: m.created, owned_by: m.owned_by }));
  }
  async test(model: string, message: string, onDelta: (delta: string) => void) {
    if (!model || !message.trim() || message.length > 100_000) throw new Error('请选择模型并输入较短的消息');
    const start = Date.now(); let text = '';
    const stream = await this.client().chat.completions.create({ model, messages: [{ role: 'user', content: message }], stream: true });
    for await (const chunk of stream) { const delta = chunk.choices[0]?.delta?.content; if (delta) { text += delta; onDelta(delta); } }
    return { text, elapsed: Date.now() - start };
  }
  async start() {
    if (this.server) return this.status();
    if (!this.settings.apiKey) throw new Error('请先填写自己的 OpenAI API Key');
    const server = createServer((req, res) => { void this.handle(req, res); });
    server.requestTimeout = 180_000; server.headersTimeout = 20_000;
    await new Promise<void>((resolve, reject) => { server.once('error', reject); server.listen(this.settings.port, '127.0.0.1', () => { server.off('error', reject); resolve(); }); });
    this.server = server; return this.status();
  }
  async stop() { const server = this.server; this.server = undefined; if (server) { server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve())); } return this.status(); }
  private async handle(req: IncomingMessage, res: ServerResponse) {
    try {
      const supplied = /^Bearer (.+)$/i.exec(req.headers.authorization || '')?.[1] || '';
      const a = Buffer.from(supplied); const b = Buffer.from(this.settings.localKey);
      if (a.length !== b.length || !timingSafeEqual(a, b)) { json(res, 401, errorBody('本地 API Key 错误', 'authentication_error', 'invalid_api_key')); return; }
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      if (req.method === 'GET' && url.pathname === '/v1/models') {
        this.stats.requests++;
        try { const data = await this.models(); this.stats.success++; json(res, 200, { object: 'list', data: data.map((m) => ({ ...m, object: 'model' })) }); }
        catch (error) { this.stats.failed++; const e = apiError(error); json(res, e.status, e.body); }
        return;
      }
      if (req.method === 'POST' && url.pathname === '/v1/chat/completions') {
        this.stats.requests++;
        let completed = false;
        try {
          const payload = await bodyOf(req);
          const unknown = Object.keys(payload).filter((key) => !allowed.has(key));
          if (unknown.length) { json(res, 400, errorBody(`不支持的参数：${unknown.join(', ')}`)); return; }
          if (typeof payload.model !== 'string' || !Array.isArray(payload.messages) || payload.messages.length === 0 || (payload.stream !== undefined && typeof payload.stream !== 'boolean')) { json(res, 400, errorBody('需要 model、非空 messages 数组，以及可选的 stream 布尔值')); return; }
          if (payload.stream) {
            const stream = await this.client().chat.completions.create(payload as unknown as OpenAI.Chat.Completions.ChatCompletionCreateParamsStreaming);
            res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-store', connection: 'keep-alive' });
            for await (const chunk of stream) { if (res.destroyed) break; res.write(`data: ${JSON.stringify(chunk)}\n\n`); }
            if (!res.destroyed) res.end('data: [DONE]\n\n');
          } else {
            const result = await this.client().chat.completions.create(payload as unknown as OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming);
            json(res, 200, result);
          }
          completed = true;
        } catch (error) {
          const e = error instanceof SyntaxError ? { status: 400, body: errorBody('JSON 格式错误') } : error instanceof OpenAI.APIError ? apiError(error) : { status: 400, body: errorBody((error as Error).message || '请求失败') };
          if (!res.headersSent) json(res, e.status, e.body);
          else if (!res.destroyed) res.end(`data: ${JSON.stringify(e.body)}\n\ndata: [DONE]\n\n`);
        } finally { this.stats[completed ? 'success' : 'failed']++; }
        return;
      }
      json(res, 404, errorBody('接口不存在'));
    } catch { if (!res.headersSent) json(res, 500, errorBody('本地服务处理请求失败')); else res.end(); }
  }
}
