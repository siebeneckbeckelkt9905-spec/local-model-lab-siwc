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
