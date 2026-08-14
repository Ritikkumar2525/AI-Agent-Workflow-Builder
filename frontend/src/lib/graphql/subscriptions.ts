import { gql } from '@apollo/client';

export const STEP_RUN_PROGRESS = gql`
  subscription StepRunProgress($workflowRunId: uuid!) {
    step_runs(
      where: { workflow_run_id: { _eq: $workflowRunId }},
      order_by: { workflow_step: { step_order: asc }}
    ) {
      id
      status
      input
      output
      error
      attempt_count
      approved_by
      approved_at
      started_at
      completed_at
      created_at
      workflow_step {
        id
        step_order
        step_type
        name
        config
      }
    }
  }
`;

export const WORKFLOW_RUN_STATUS = gql`
  subscription WorkflowRunStatus($runId: uuid!) {
    workflow_runs_by_pk(id: $runId) {
      id
      status
      started_at
      completed_at
      error
    }
  }
`;
