const el = (id) => document.getElementById(id);
let answer = '';
function friendlyError(error, action) {
  const message = String(error?.message || '');
  if (/Sign in|not connected|reauth|unauthorized|invalid_grant|authentication/i.test(message)) return '请先登录 ChatGPT，或重新完成浏览器授权。';
  if (/rate.limit|quota|usage.limit|insufficient/i.test(message)) return '已达到当前额度或请求限制，请稍后再试，并在官方用量页面查看详情。';
  if (/timeout|ETIMEDOUT|AbortError|aborted/i.test(message)) return '连接超时，请检查网络后重试。';
  if (/unsupported|invalid_model|model_not_found/i.test(message)) return '所选模型或请求内容当前不可用，请刷新模型列表后重试。';
  return `${action}失败，请检查网络和授权状态后重试。`;
}
function status(session) { el('status').textContent = session.sharing ? `已连接：${session.identity?.email || session.profileLabel || 'ChatGPT'}` : session.status === 'connected' ? '已登录，但尚未授权计划使用' : '尚未登录 ChatGPT'; }
window.local.on('progress', (value) => { el('progress').textContent = value; });
window.local.on('session', status);
window.local.on('delta', (delta) => { answer += delta; renderMarkdown(el('answer'), answer); });
window.local.session().then(status).catch(() => { el('status').textContent = '初始化失败'; });
el('login').onclick = async () => { el('progress').textContent = '正在打开浏览器…'; try { const session = await window.local.login(); status(session); } catch (error) { el('progress').textContent = friendlyError(error, '登录'); } };
el('logout').onclick = async () => { try { status(await window.local.logout()); } catch (error) { el('progress').textContent = friendlyError(error, '退出登录'); } };
el('refresh').onclick = async () => { el('progress').textContent = '正在获取可用模型…'; try { const models = await window.local.models(); el('model').replaceChildren(); for (const item of models) { const option = document.createElement('option'); option.value = item.slug; option.textContent = `${item.displayName} (${item.slug})`; el('model').append(option); } el('progress').textContent = `已获取 ${models.length} 个模型`; } catch (error) { el('progress').textContent = friendlyError(error, '获取模型'); } };
el('send').onclick = async () => { if (!el('model').value || !el('question').value.trim()) return; if (!confirm('这次请求会使用你的 ChatGPT 计划额度，继续吗？')) return; answer = ''; renderMarkdown(el('answer'), ''); el('send').disabled = true; try { const result = await window.local.ask({ model: el('model').value, message: el('question').value }); renderMarkdown(el('answer'), result.text); el('elapsed').textContent = `耗时 ${result.elapsed} 毫秒`; } catch (error) { el('elapsed').textContent = friendlyError(error, '请求'); } finally { el('send').disabled = false; } };
el('usage').onclick = () => window.local.usage();

let bridge = null; let bridgeAnswer = '';
function bridgeError(error) {
  const message = String(error?.message || error || '');
  if (/401|invalid.api.key|authentication/i.test(message)) return 'OpenAI API Key 无效，请检查后重新保存。';
  if (/429|quota|rate.limit|insufficient/i.test(message)) return 'OpenAI API 额度不足或请求过于频繁，请到 API 平台检查用量。';
  if (/timeout|ETIMEDOUT|connection/i.test(message)) return '连接超时或失败，请检查网络后重试。';
  return message.replace(/^Error invoking remote method '[^']+': Error: /, '') || '操作失败，请重试。';
}
function updateBridge(value) {
  bridge = value;
  el('bridge-state').textContent = value.running ? `服务运行中 · 端口 ${value.port}` : '服务已停止';
  el('base-url').value = value.baseUrl;
  el('local-key').value = value.localKey;
  el('key-state').textContent = value.hasApiKey ? '已安全保存 OpenAI API Key' : '尚未设置 OpenAI API Key';
  el('port').value = value.port;
  el('auto-start').checked = value.autoStart;
  for (const key of ['requests', 'success', 'failed']) el(key).textContent = value.stats[key];
}
function bridgeMessage(message) { el('bridge-progress').textContent = message; }
window.local.on('bridge-status', updateBridge);
window.local.on('bridge-error', bridgeMessage);
window.local.on('bridge-delta', (delta) => { bridgeAnswer += delta; renderMarkdown(el('bridge-answer'), bridgeAnswer); });
window.local.bridgeStatus().then(updateBridge).catch((error) => bridgeMessage(bridgeError(error)));
el('save-upstream').onclick = async () => { try { updateBridge(await window.local.bridgeKey(el('upstream-key').value)); el('upstream-key').value = ''; bridgeMessage('OpenAI API Key 已加密保存'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('clear-upstream').onclick = async () => { if (!confirm('删除本机保存的 OpenAI API Key？已运行的服务也应停止。')) return; try { if (bridge?.running) updateBridge(await window.local.bridgeStop()); updateBridge(await window.local.bridgeKey('')); bridgeMessage('OpenAI API Key 已删除'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('bridge-start').onclick = async () => { try { updateBridge(await window.local.bridgeStart()); bridgeMessage('本地服务已启动'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('bridge-stop').onclick = async () => { try { updateBridge(await window.local.bridgeStop()); bridgeMessage('本地服务已停止'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('bridge-restart').onclick = async () => { try { updateBridge(await window.local.bridgeStop()); updateBridge(await window.local.bridgeStart()); bridgeMessage('本地服务已重启'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('save-options').onclick = async () => { try { updateBridge(await window.local.bridgeOptions({ port: Number(el('port').value), autoStart: el('auto-start').checked })); bridgeMessage('设置已保存'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('regenerate-key').onclick = async () => { if (!confirm('重新生成后，第三方客户端需要更新本地 API Key。继续吗？')) return; try { updateBridge(await window.local.bridgeRegenerate()); bridgeMessage('本地 API Key 已更新'); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('reveal-key').onclick = () => { const input = el('local-key'); input.type = input.type === 'password' ? 'text' : 'password'; el('reveal-key').textContent = input.type === 'password' ? '显示' : '隐藏'; };
el('copy-url').onclick = async () => { if (bridge) { await window.local.copy(bridge.baseUrl); bridgeMessage('Base URL 已复制'); } };
el('copy-key').onclick = async () => { if (bridge) { await window.local.copy(bridge.localKey); bridgeMessage('本地 API Key 已复制'); } };
el('copy-model').onclick = async () => { if (el('bridge-model').value) { await window.local.copy(el('bridge-model').value); bridgeMessage('模型 ID 已复制'); } };
el('bridge-refresh').onclick = async () => { bridgeMessage('正在从 OpenAI API 获取模型…'); try { const models = await window.local.bridgeModels(); el('bridge-model').replaceChildren(); for (const model of models) { const option = document.createElement('option'); option.value = model.id; option.textContent = model.id; el('bridge-model').append(option); } bridgeMessage(`已获取 ${models.length} 个模型；并非每个模型都支持聊天接口`); } catch (error) { bridgeMessage(bridgeError(error)); } };
el('bridge-send').onclick = async () => { if (!el('bridge-model').value || !el('bridge-question').value.trim()) { bridgeMessage('请先选择模型并输入消息'); return; } if (!confirm('真实推理请求会产生 OpenAI API 用量和费用。继续吗？')) return; bridgeAnswer = ''; renderMarkdown(el('bridge-answer'), ''); el('bridge-send').disabled = true; try { const result = await window.local.bridgeTest({ model: el('bridge-model').value, message: el('bridge-question').value }); renderMarkdown(el('bridge-answer'), result.text); el('bridge-elapsed').textContent = `耗时 ${result.elapsed} 毫秒`; } catch (error) { el('bridge-elapsed').textContent = bridgeError(error); } finally { el('bridge-send').disabled = false; updateBridge(await window.local.bridgeStatus()); } };
