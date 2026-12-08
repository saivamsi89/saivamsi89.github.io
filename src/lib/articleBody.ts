// Renders article text written in the dashboard. Simple markers: "## " heading, "### " subheading, "- " list item,
// "> " quote, blank line = new paragraph. Everything is inserted as plain text (never as HTML).
const el = (tag: string, text?: string) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };

export function renderBody(box: HTMLElement, text: string) {
  let para: string[] = [], list: HTMLElement | null = null;
  const flush = () => { if (para.length) { box.append(el('p', para.join(' '))); para = []; } list = null; };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith('### ')) { flush(); box.append(el('h3', line.slice(4))); }
    else if (line.startsWith('## ')) { flush(); box.append(el('h2', line.slice(3))); }
    else if (line.startsWith('> ')) { flush(); box.append(el('blockquote', line.slice(2))); }
    else if (line.startsWith('- ')) { if (para.length) { box.append(el('p', para.join(' '))); para = []; } if (!list) { list = el('ul'); box.append(list); } list.append(el('li', line.slice(2))); }
    else { list = null; para.push(line); }
  }
  flush();
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));
export const formatDate = (d?: string, long = false) => {
  const t = d ? new Date(d) : null;
  return t && !isNaN(+t) ? t.toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short', year: 'numeric' }) : '';
};
