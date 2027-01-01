// The changelog page's content (2026-12-20): the repository's CHANGELOG.md as it is (Keep a Changelog),
// split into its releases. English only — the file is written in English.
import source from '../../../../CHANGELOG.md?raw';
import { type Block, parseBlocks } from '../../lib/markdown';

export interface Release {
  /** "Unreleased" or a version like 1.4.3 */
  version: string;
  /** the release date (YYYY-MM-DD), if the heading has one */
  date: string;
  /** the heading's words after the date, e.g. "Research Workflow — autonomous hypothesis validation" */
  name: string;
  anchor: string;
  blocks: Block[];
}

const HEAD = /^##\s+\[([^\]]+)\]\s*(?:[—–-]\s*(\d{4}-\d{2}-\d{2}))?\s*(?:\((.*)\))?\s*(.*)$/;

export function parseChangelog(text: string): { lead: Block[]; releases: Release[] } {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const starts = lines.flatMap((l, i) => (HEAD.test(l) ? [i] : []));
  const first = starts[0] ?? lines.length;
  const lead = parseBlocks(lines.slice(0, first).filter((l) => !/^#\s/.test(l)));
  const releases = starts.map((start, n): Release => {
    const m = HEAD.exec(lines[start])!;
    const version = m[1].trim();
    return {
      version,
      date: m[2] ?? '',
      name: (m[3] ?? m[4] ?? '').trim(),
      anchor: /^unreleased$/i.test(version) ? 'unreleased' : `v${version.replace(/[^0-9a-zA-Z]+/g, '-')}`,
      blocks: parseBlocks(lines.slice(start + 1, starts[n + 1] ?? lines.length)),
    };
  });
  return { lead, releases };
}

let parsed: ReturnType<typeof parseChangelog> | undefined;
export const changelog = () => (parsed ??= parseChangelog(source));
