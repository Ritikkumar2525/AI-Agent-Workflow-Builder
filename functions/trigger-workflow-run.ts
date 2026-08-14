import { Request, Response } from 'express';
import { query, mutation } from './_lib/graphql-client';
import { executeWorkflow, WorkflowStep } from './_lib/executor';

/**
 * Hasura Action handler for triggerWorkflowRun(workflow_id)
 * 
 * Layer 2 Permission Enforcement:
 * - Verifies caller is owner or editor in the workflow's org
 * - Checks org quota before allowing execution
 */
export default async function handler(req: Request, res: Response) {
  try {
    const userId = req.body?.session_variables?.['x-hasura-user-id'];
    const workflowId = req.body?.input?.workflow_id;

    if (!userId || !workflowId) {
      return res.status(400).json({ message: 'Missing user ID or workflow ID' });
    }

    // Step 1: Fetch workflow with org context for permission + quota checks
    const wfData = await query(`
      query GetWorkflowData($workflowId: uuid!, $userId: uuid!) {
        workflows_by_pk(id: $workflowId) {
          id
          org_id
          name
          organization {
            id
            quota_used
            quota_limit
            org_members(where: { user_id: { _eq: $userId } }) {
              role
            }
          }
          workflow_steps(order_by: { step_order: asc }) {
            id
            step_order
            step_type
            name
            config
          }
        }
      }
    `, { workflowId, userId });

    const workflow = wfData.data?.workflows_by_pk;
    if (!workflow) {
      return res.status(404).json({ success: false, message: 'Workflow not found' });
    }

    // Step 2: LAYER 2 — Verify caller role
    const memberRole = workflow.organization?.org_members?.[0]?.role;
    if (memberRole !== 'owner' && memberRole !== 'editor') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only owners and editors can trigger workflow runs' 
      });
    }

    // Step 3: Check quota
    if (workflow.organization.quota_used >= workflow.organization.quota_limit) {
      return res.status(400).json({ 
        success: false, 
        message: 'Organization quota exceeded. Please upgrade or wait for the next billing period.' 
      });
    }

    // Step 4: Create workflow_run
    const runResult = await mutation(`
      mutation CreateRun($workflowId: uuid!, $triggeredBy: uuid!) {
        insert_workflow_runs_one(object: {
          workflow_id: $workflowId,
          trigger_type: "manual",
          status: "running",
          triggered_by: $triggeredBy
        }) {
          id
        }
      }
    `, { workflowId, triggeredBy: userId });
    
    const runId = runResult.data.insert_workflow_runs_one.id;

    // Step 5: Create step_runs for each step
    const steps = workflow.workflow_steps;
    const stepRunObjects = steps.map((s: any) => ({
      workflow_run_id: runId,
      workflow_step_id: s.id,
      status: 'pending'
    }));

    const stepRunResult = await mutation(`
      mutation CreateStepRuns($objects: [step_runs_insert_input!]!) {
        insert_step_runs(objects: $objects) {
          returning {
            id
            workflow_step_id
          }
        }
      }
    `, { objects: stepRunObjects });

    const insertedStepRuns = stepRunResult.data.insert_step_runs.returning;

    // Step 6: Map step_runs back to their steps
    const stepsWithRuns: WorkflowStep[] = steps.map((s: any) => ({
      ...s,
      step_runs: insertedStepRuns.filter((sr: any) => sr.workflow_step_id === s.id)
    }));

    // Step 7: Execute the workflow (updates step_runs in real-time for subscription)
    await executeWorkflow(runId, stepsWithRuns);

    // Step 8: Increment org quota
    await mutation(`
      mutation IncrementQuota($orgId: uuid!) {
        update_organizations_by_pk(
          pk_columns: { id: $orgId },
          _inc: { quota_used: 1 }
        ) {
          id
          quota_used
        }
      }
    `, { orgId: workflow.organization.id });

    return res.status(200).json({
      success: true,
      workflow_run_id: runId,
      message: 'Workflow run completed'
    });
  } catch (error: any) {
    console.error('triggerWorkflowRun error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Internal server error' 
    });
  }
}
