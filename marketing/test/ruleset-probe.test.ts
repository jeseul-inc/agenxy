import { expect, it } from 'vitest';

// Temporary: proves that a failing job blocks the merge (PRD v2.1.3 P1-4). Removed in the next commit.
it('fails on purpose', () => expect(1).toBe(2));
