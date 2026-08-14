import { Request, Response } from 'express';
import { query, mutation } from './_lib/graphql-client';
import { executeWorkflow, WorkflowStep } from './_lib/executor';

/**
 * Hasura Action handler for approveStep(step_run_id)
 * 
 * Layer 2 Permission Enforcement:
 * - Verifies the approver is owner or editor in the workflow's org
 * - This check happens in code, not in Hasura permissions, because
 *   it's a mid-execution decision about who can resume a paused run
 */
export default async function handler(req: Request, res: Response) {
  try {
    const userId = req.body?.session_variables?.['x-hasura-user-id'];
    const stepRunId = req.body?.input?.step_run_id;

    if (!userId || !stepRunId) {
      return res.status(400).json({ message: 'Missing user ID or step run ID' });
    }

    // Step 1: Get step run with its context (workflow, org, members)
    const srData = await query(`
      query GetStepRun($stepRunId: uuid!) {
        step_runs_by_pk(id: $stepRunId) {
          id
          status
          workflow_run_id
          workflow_step {
            id
            step_order
            step_type
            config
            workflow {
              id
              org_id
              organization {
                org_members {
                  user_id
                  role
                }
              }
            }
          }
        }
      }
    `, { stepRunId });

    const stepRun = srData.data?.step_runs_by_pk;
    if (!stepRun) {
      return res.status(404).json({ message: 'Step run not found' });
    }

    // Step 2: Verify step is actually awaiting approval
    if (stepRun.status !== 'awaiting_approval' || stepRun.workflow_step.step_type !== 'approval_gate') {
      return res.status(400).json({ message: 'Step run is not awaiting approval' });
    }

    // Step 3: LAYER 2 — Check approver's role in the org
    const workflow = stepRun.workflow_step.workflow;
    const members = workflow.organization.org_members;
    const member = members.find((m: any) => m.user_id === userId);

    if (!member || (member.role !== 'owner' && member.role !== 'editor')) {
      return res.status(403).json({ 
        success: false, 
        message: 'Only owners or editors can approve workflow steps' 
      });
    }

    // Step 4: Fetch all workflow steps with their step_runs for this run
    const fullStepsData = await query(`
      query GetWorkflowSteps($workflowId: uuid!, $runId: uuid!) {
        workflow_steps(
          where: { workflow_id: { _eq: $workflowId } },
          order_by: { step_order: asc }
        ) {
          id
          step_order
          step_type
          config
          step_runs(where: { workflow_run_id: { _eq: $runId } }) {
            id
            status
            output
          }
        }
      }
    `, { workflowId: workflow.id, runId: stepRun.workflow_run_id });

    const steps: WorkflowStep[] = fullStepsData.data.workflow_steps;

    // Step 5: Mark step as approved and resume the run
    await mutation(`
      mutation ApproveStep($stepRunId: uuid!, $userId: uuid!, $runId: uuid!, $approvedAt: timestamptz!) {
        update_step_runs_by_pk(
          pk_columns: { id: $stepRunId },
          _set: { status: "completed", approved_by: $userId, approved_at: $approvedAt }
        ) {
          id
        }
        update_workflow_runs_by_pk(
          pk_columns: { id: $runId },
          _set: { status: "running" }
        ) {
          id
        }
      }
    `, { 
      stepRunId, 
      userId, 
      runId: stepRun.workflow_run_id,
      approvedAt: new Date().toISOString()
    });

    // Step 6: Resume execution from the next step
    const nextStepOrder = stepRun.workflow_step.step_order + 1;
    await executeWorkflow(stepRun.workflow_run_id, steps, nextStepOrder);

    return res.status(200).json({ success: true, message: 'Step approved and run resumed' });
  } catch (error: any) {
    console.error('approveStep error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
