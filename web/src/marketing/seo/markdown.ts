// The manual's HTML → Markdown, for `/docs/<chapter>.md` and `/llms-full.txt` (PRD v2.1.2 §3.1 ⑤).
// Only what the manual uses (headings, paragraphs, lists, definition lists, tables, code, callouts).
// Runs at build time only.
const text = (n: Node) => (n.textContent ?? '').replace(/\s+/g, ' ');

function inline(node: Node, base: string): string {
  let out = '';
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) {
      out += text(n);
      return;
    }
    if (n.nodeType !== 1) return;
    const el = n as Element;
    const inner = () => inline(el, base);
    switch (el.tagName) {
      case 'CODE': {
        const code = text(el).trim();
        const fence = code.includes('`') ? '``' : '`';
        out += fence.length > 1 ? `${fence} ${code} ${fence}` : `${fence}${code}${fence}`;
        break;
      }
      case 'STRONG':
      case 'B':
        out += `**${inner().trim()}**`;
        break;
      case 'EM':
      case 'I':
        out += `*${inner().trim()}*`;
        break;
      case 'BR':
        out += ' ';
        break;
      case 'A': {
        const href = el.getAttribute('href');
        out += href ? `[${inner().trim()}](${href.startsWith('/') ? base + href : href})` : inner();
        break;
      }
      default:
        out += inner();
    }
  });
  return out;
}

const BLOCK = new Set(['P', 'UL', 'OL', 'DL', 'PRE', 'TABLE', 'DIV', 'SECTION', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

function list(el: Element, base: string, depth: number): string {
  return [...el.children]
    .map((li, i) => {
      const own = li.cloneNode(true) as Element;
      own.querySelectorAll('ul, ol').forEach((n) => n.remove());
      const nested = [...li.children].filter((c) => c.tagName === 'UL' || c.tagName === 'OL').map((c) => `\n${list(c, base, depth + 1)}`);
      return `${'  '.repeat(depth)}${el.tagName === 'OL' ? `${i + 1}.` : '-'} ${inline(own, base).trim()}${nested.join('')}`;
    })
    .join('\n');
}

function table(el: Element, base: string): string {
  const rows = [...el.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => inline(c, base).trim().replace(/[\\|]/g, '\\$&')));
  if (!rows.length) return '';
  const [head, ...body] = rows;
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(head), line(head.map(() => '---')), ...body.map(line)].join('\n');
}

export function toMarkdown(root: Element, base: string): string {
  const out: string[] = [];
  let run = '';
  const flush = () => {
    if (run.trim()) out.push(run.trim());
    run = '';
  };
  root.childNodes.forEach((n) => {
    const el = n.nodeType === 1 ? (n as Element) : null;
    if (!el || !BLOCK.has(el.tagName)) {
      const wrap = root.ownerDocument.createElement('span');
      wrap.append(n.cloneNode(true));
      run += inline(wrap, base);
      return;
    }
    flush();
    switch (el.tagName) {
      case 'PRE':
        out.push(`\`\`\`\n${(el.textContent ?? '').replace(/^\n+|\s+$/g, '')}\n\`\`\``);
        break;
      case 'UL':
      case 'OL':
        out.push(list(el, base, 0));
        break;
      case 'DL':
        out.push([...el.children].map((c) => (c.tagName === 'DT' ? `- **${inline(c, base).trim()}**` : `  ${inline(c, base).trim()}`)).join('\n'));
        break;
      case 'TABLE':
        out.push(table(el, base));
        break;
      case 'DIV':
      case 'SECTION': {
        // a preformatted tree keeps its lines; a callout becomes a quote
        const body = el.classList.contains('tree') ? `\`\`\`\n${(el.textContent ?? '').replace(/^\n+|\s+$/g, '')}\n\`\`\`` : toMarkdown(el, base);
        out.push(el.classList.contains('callout') ? body.replace(/^/gm, '> ').replace(/^> $/gm, '>') : body);
        break;
      }
      case 'P':
        out.push(inline(el, base).trim());
        break;
      default:
        out.push(`${'#'.repeat(Number(el.tagName[1]))} ${inline(el, base).trim()}`);
    }
  });
  flush();
  return out.filter(Boolean).join('\n\n');
}
