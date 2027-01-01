import { useCallback } from 'react';
import { useWorkflows } from '../api/queries';

/** A workflow's title as people read it (`월 손익표`), falling back to its file name. */
export function useWorkflowTitle(): (name: string | null | undefined) => string {
  const workflows = useWorkflows();
  const list = workflows.data?.workflows;
  return useCallback((name) => (name ? (list?.find((w) => w.name === name)?.title ?? name) : ''), [list]);
}
