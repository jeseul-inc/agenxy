import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

export const repo = fileURLToPath(new URL('../../', import.meta.url));
export const github = 'https://github.com/jeseul-inc/agenxy';
export const pinned = 'ec6fe77';
const catalog = [
  ['engine', 'v2.0.0', '에이전트 엔진 코어', 'docs/prd/v2.0.0_orchestration-and-harness-platform.md'],
  ['redesign', 'ideation-260803', '아키텍처 재설계', 'docs/ideation/260803-solosquad-architecture-redesign.md'],
  ['planning', 'v1.3.5', '기획 워크플로우', 'docs/prd/v1.3.5-planning-workflows.md'],
  ['research', 'v1.4.3', '연구 워크플로우', 'docs/prd/v1.4.3_research-workflow-implementation.md'],
  ['demand', 'demand-260712', '가상 시장 수요 연구', 'docs/research/virtual-market-demand-simulation/final-result.md'],
  ['ontology', 'v2.x-ontology', '지식 온톨로지', 'docs/prd/v2.x-knowledge-ontology.md'],
  ['insights', 'ideation-260625', 'AI 기획 인사이트', 'docs/ideation/260625-ai-planning-insights.md'],
];

export const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
export function documents(ref = pinned) {
  const commit = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
  return catalog.map(([key, namespace, title, path]) => ({
    key, namespace, title, path, commit, url: github + '/blob/' + commit + '/' + path,
    lines: git('show', commit + ':' + path).replace(/\r\n?/g, '\n').split('\n'),
  }));
}
export function source(doc, start, end = start) {
  return { document: doc.key, path: doc.path, commit: doc.commit, start, end,
    quote: doc.lines.slice(start - 1, end).join('\n'),
    url: doc.url + '#L' + start + (end === start ? '' : '-L' + end) };
}
export function localReference(doc, target) {
  if (target.startsWith('#')) return doc.url + target;
  // The read-only viewer routes known source pages internally and opens other repository assets on GitHub.
  if (/^https?:\/\//i.test(target)) return target;
  if (/^[\w./-]+(?:#[\w-]+)?$/.test(target)) {
    const path = target.startsWith('docs/') ? resolve(repo, target) : resolve(repo, dirname(doc.path), target);
    if (path.startsWith(repo)) return github + '/blob/' + doc.commit + '/' + path.slice(repo.length);
  }
  return null;
}
