// What an agent wrote is drawn, not shown with its Markdown marks (Prose.tsx, 2026-12-31).
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { agentWords, Prose } from '../src/components/Prose';

afterEach(cleanup);

describe('Prose', () => {
  it('draws bold, lists, tables and links, and keeps line breaks', () => {
    const { container } = render(
      <Prose
        text={'[kind:chat]\n**요약**\n둘째 줄\n\n1. 순이익\n2. 광고비\n\n| 도구 | 출처 |\n|---|---|\n| A | https://a.example/pricing에서 |'}
      />,
    );
    expect(container.textContent).not.toMatch(/\*\*|\|---|kind:/);
    expect(container.querySelector('strong')?.textContent).toBe('요약');
    expect(container.querySelector('p')?.textContent).toBe('요약\n둘째 줄');
    expect(container.querySelectorAll('ol li')).toHaveLength(2);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://a.example/pricing');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('never makes a link out of another scheme, and shows HTML as text', () => {
    const { container } = render(<Prose text={'[x](javascript:alert(1)) <img src=x onerror=alert(1)>'} />);
    expect(container.querySelector('a, img')).toBeNull();
  });

  it('drops only routing marks', () => {
    expect(agentWords('찾아볼게요.[kind:chat]\n\n결과 [1]')).toBe('찾아볼게요.\n결과 [1]');
  });
});
