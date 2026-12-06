// Small, safe renderer for common Markdown in the built-in connectivity test.
// All model output is inserted with textContent; no generated HTML is trusted.
function renderMarkdown(target, source) {
  target.replaceChildren();
  const lines = String(source).split(/\r?\n/);
  let code = null;
  for (const line of lines) {
    if (/^```/.test(line)) {
      if (code) { target.appendChild(code); code = null; }
      else { code = document.createElement('pre'); code.appendChild(document.createElement('code')); }
      continue;
    }
    if (code) { code.firstChild.textContent += line + '\n'; continue; }
    if (!line.trim()) { target.appendChild(document.createElement('br')); continue; }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+\.\s+(.+)$/);
    const tag = heading ? `h${heading[1].length + 2}` : bullet || numbered ? 'div' : 'p';
    const element = document.createElement(tag);
    if (bullet || numbered) element.className = 'md-list';
    if (bullet) element.append('• ');
    if (numbered) element.append(line.match(/^\s*\d+\./)[0].trim() + ' ');
    const content = heading ? heading[2] : bullet ? bullet[1] : numbered ? numbered[1] : line;
    const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**')) { const strong = document.createElement('strong'); strong.textContent = part.slice(2, -2); element.appendChild(strong); }
      else if (part.startsWith('`') && part.endsWith('`')) { const inline = document.createElement('code'); inline.textContent = part.slice(1, -1); element.appendChild(inline); }
      else element.append(part);
    }
    target.appendChild(element);
  }
  if (code) target.appendChild(code);
}
