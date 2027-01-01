// A small Markdown reader for CHANGELOG.md, and since 2026-12-31 for what agents write (chat, briefs): headings, paragraphs, lists (nested by indent),
// fenced code, tables, and inline code · bold · emphasis · links. It builds React elements — no HTML string
// is ever injected — and only what those two use; anything else is shown as plain text.
import type { ReactNode } from 'react';

export type Block =
  | { kind: 'h'; level: number; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'list'; ordered: boolean; items: ListItem[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

export interface ListItem {
  text: string;
  children: Block[];
}

const indentOf = (line: string) => line.length - line.trimStart().length;
const bullet = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());

/** `breaks` keeps a paragraph's own line breaks (an agent's answer); a wrapped source file joins them. */
export function parseBlocks(lines: string[], breaks = false): Block[] {
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^\s*(```|~~~)/.exec(line);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++;
      const pad = Math.min(...body.filter((l) => l.trim()).map(indentOf), Infinity);
      out.push({ kind: 'code', text: body.map((l) => l.slice(Number.isFinite(pad) ? pad : 0)).join('\n') });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line.trim());
    if (h) {
      out.push({ kind: 'h', level: h[1].length, text: h[2].trim() });
      i++;
      continue;
    }
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push({ kind: 'table', head, rows });
      continue;
    }
    const b = bullet.exec(line);
    if (b) {
      const base = b[1].length;
      const ordered = /\d/.test(b[2]);
      const items: ListItem[] = [];
      while (i < lines.length) {
        const m = bullet.exec(lines[i]);
        if (!m || m[1].length !== base) break;
        const text = [m[3]];
        const nested: string[] = [];
        i++;
        // the item's own continuation lines, then anything indented deeper (nested lists, code)
        while (i < lines.length) {
          const next = lines[i];
          if (!next.trim()) {
            const after = lines.slice(i + 1).find((l) => l.trim());
            if (after !== undefined && indentOf(after) > base) {
              nested.push('');
              i++;
              continue;
            }
            break;
          }
          if (indentOf(next) <= base) break;
          if (!nested.length && !bullet.test(next) && !/^\s*(```|~~~)/.test(next)) text.push(next.trim());
          else nested.push(next);
          i++;
        }
        items.push({ text: text.join(' '), children: parseBlocks(nested, breaks) });
      }
      out.push({ kind: 'list', ordered, items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !bullet.test(lines[i]) && !/^\s*(#{1,6}\s|```|~~~|\|)/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    if (!para.length) {
      para.push(line.trim());
      i++;
    }
    out.push({ kind: 'p', text: para.join(breaks ? '\n' : ' ') });
  }
  return out;
}

const INLINE = /(`+)([\s\S]*?)\1|\*\*([^*]+)\*\*|__([^_]+)__|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\s][^*]*?)\*(?!\w)|(?<![\w_])_([^_\s][^_]*?)_(?!\w)|(https?:\/\/[\w\-.~:/?#@!$&+,;=%]*[\w\-~/#=&%])/g;

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<code key={k++}>{m[2].trim()}</code>);
    else if (m[3] ?? m[4]) out.push(<strong key={k++}>{inline(m[3] ?? m[4])}</strong>);
    else if (m[5]) {
      const href = m[6];
      const external = /^https?:\/\//.test(href);
      out.push(
        external ? (
          <a key={k++} href={href} target="_blank" rel="noopener noreferrer">
            {inline(m[5])}
          </a>
        ) : (
          <span key={k++}>{inline(m[5])}</span>
        ),
      );
    } else if (m[7] ?? m[8]) out.push(<em key={k++}>{inline(m[7] ?? m[8])}</em>);
    else if (m[9])
      out.push(
        <a key={k++} href={m[9]} target="_blank" rel="noopener noreferrer">
          {m[9]}
        </a>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'h': {
            const Tag = `h${Math.min(6, Math.max(3, b.level))}` as 'h3';
            return <Tag key={i}>{inline(b.text)}</Tag>;
          }
          case 'p':
            return <p key={i}>{inline(b.text)}</p>;
          case 'code':
            return (
              <pre key={i}>
                <code>{b.text}</code>
              </pre>
            );
          case 'table':
            return (
              <div key={i} className="dev-table">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j}>{inline(c)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, n) => (
                          <td key={n}>{inline(c)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul';
            return (
              <Tag key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    {inline(it.text)}
                    {it.children.length > 0 && <Blocks blocks={it.children} />}
                  </li>
                ))}
              </Tag>
            );
          }
        }
      })}
    </>
  );
}
