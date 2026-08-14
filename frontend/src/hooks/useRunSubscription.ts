'use client';

import { useSubscription } from '@apollo/client/react';
import { STEP_RUN_PROGRESS, WORKFLOW_RUN_STATUS } from '@/lib/graphql/subscriptions';
import type { StepRun, RunStatus } from '@/types';

interface RunSubscriptionResult {
  stepRuns: StepRun[];
  runStatus: RunStatus | null;
  loading: boolean;
  error: any;
}

export function useRunSubscription(workflowRunId: string | null): RunSubscriptionResult {
  const { data: stepData, loading: stepLoading, error: stepError } = useSubscription(
    STEP_RUN_PROGRESS,
    {
      variables: { workflowRunId },
      skip: !workflowRunId,
    }
  );

  const { data: runData } = useSubscription(
    WORKFLOW_RUN_STATUS,
    {
      variables: { runId: workflowRunId },
      skip: !workflowRunId,
    }
  );

  return {
    stepRuns: (stepData as any)?.step_runs || [],
    runStatus: (runData as any)?.workflow_runs_by_pk?.status || null,
    loading: stepLoading,
    error: stepError,
  };
}
