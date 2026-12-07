import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { randomInt } from 'node:crypto';
import { ApiBridge } from '../dist/bridge.js';

test('local API bridge auth, models, completions, tools and stream', async () => {
  const dir = await mkdtemp(join(process.cwd(), '.tools', 'bridge-test-'));
  const previousFetch = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (request, init) => {
    const url = String(request instanceof Request ? request.url : request);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    if (body) seen.push(body);
    if (url.endsWith('/models')) return new Response(JSON.stringify({ object: 'list', data: [{ id: 'model-from-account', object: 'model', created: 1, owned_by: 'openai' }] }), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/chat/completions') && body?.stream) {
      const chunk = { id: 'chatcmpl-test', object: 'chat.completion.chunk', created: 1, model: body.model, choices: [{ index: 0, delta: { role: 'assistant', content: '你好' }, finish_reason: null }] };
      return new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }
    if (url.endsWith('/chat/completions')) return new Response(JSON.stringify({ id: 'chatcmpl-test', object: 'chat.completion', created: 1, model: body.model, choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: '完成' } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
    throw new Error('unexpected upstream URL');
  };
  const bridge = new ApiBridge(dir);
  try {
    await bridge.init();
    await bridge.setApiKey('sk-test-local-only');
    const encrypted = await readFile(join(dir, 'api-bridge.dpapi'));
    assert.equal(encrypted.includes(Buffer.from('sk-test-local-only')), false);
    await bridge.setOptions({ port: randomInt(20000, 60000), autoStart: false });
    await bridge.start();
    const url = bridge.status().baseUrl;
    const key = bridge.status().localKey;
    const unauthorized = await previousFetch(`${url}/models`);
    assert.equal(unauthorized.status, 401);
    const models = await previousFetch(`${url}/models`, { headers: { authorization: `Bearer ${key}` } });
    assert.equal(models.status, 200);
    assert.equal((await models.json()).data[0].id, 'model-from-account');
    const messages = [{ role: 'user', content: '调用工具' }, { role: 'assistant', tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'echo', arguments: '{}' } }] }, { role: 'tool', tool_call_id: 'call_1', content: '结果' }];
    const completion = await previousFetch(`${url}/chat/completions`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'model-from-account', messages, tools: [{ type: 'function', function: { name: 'echo', parameters: { type: 'object' } } }] }) });
    assert.equal(completion.status, 200);
    assert.equal((await completion.json()).choices[0].message.content, '完成');
    assert.deepEqual(seen[0].messages, messages);
    const stream = await previousFetch(`${url}/chat/completions`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'model-from-account', messages: [{ role: 'user', content: '你好' }], stream: true }) });
    assert.equal(stream.headers.get('content-type')?.startsWith('text/event-stream'), true);
    assert.match(await stream.text(), /data: \[DONE\]/);
    const unsupported = await previousFetch(`${url}/chat/completions`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'x', messages, invented_parameter: true }) });
    assert.equal(unsupported.status, 400);
    const oldKey = key;
    await bridge.regenerateLocalKey();
    assert.notEqual(bridge.status().localKey, oldKey);
    assert.equal((await previousFetch(`${url}/models`, { headers: { authorization: `Bearer ${oldKey}` } })).status, 401);
    assert.deepEqual(bridge.status().stats, { requests: 4, success: 3, failed: 1 });
  } finally { await bridge.stop(); globalThis.fetch = previousFetch; await rm(dir, { recursive: true, force: true }); }
});
