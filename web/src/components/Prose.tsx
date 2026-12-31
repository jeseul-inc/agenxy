import { Blocks, inline, parseBlocks } from '../lib/markdown';

// Chief's routing hints for the v1 messengers. The engine takes them out of a finished answer; a
// streaming one, and answers saved before that, still carry them.
const ROUTING_MARK = /[ \t]*\[(?:kind|creation_case):[^\]\n]*\][ \t]*\n?/g;

export const agentWords = (text: string) => text.replace(ROUTING_MARK, '').trim();

/** What an agent wrote, drawn: headings, lists, tables, bold and links instead of their marks. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      <Blocks blocks={parseBlocks(agentWords(text).split('\n'), true)} />
    </div>
  );
}

/** The same words in one clamped block, for a card. */
export function ProseLine({ text }: { text: string }) {
  return <>{inline(agentWords(text))}</>;
}
