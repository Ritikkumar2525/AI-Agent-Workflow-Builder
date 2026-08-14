import { Request, Response } from 'express';
import { query, mutation } from './_lib/graphql-client';
import { executeWorkflow, WorkflowStep } from './_lib/executor';

export default async function handler(req: Request, res: Response) {
  try {
    const workflowId = req.body?.input?.workflow_id;
    const payload = req.body?.input?.payload;
    const secret = req.body?.input?.secret;

    if (!workflowId || !secret) {
      return res.status(400).json({ message: 'Missing parameters' });
    }

    const wfData = await query(`
      query GetWorkflowForWebhook($workflowId: uuid!) {
        workflows_by_pk(id: $workflowId) {
          id
          is_active
          webhook_secret
          workflow_steps(order_by: { step_order: asc }) {
            id
            step_order
            step_type
            config
          }
        }
      }
    `, { workflowId });

    const workflow = wfData.data?.workflows_by_pk;
    if (!workflow) {
      return res.status(404).json({ message: 'Workflow not found' });
    }
    if (!workflow.is_active) {
      return res.status(400).json({ message: 'Workflow is inactive' });
    }
    if (workflow.webhook_secret !== secret) {
      return res.status(403).json({ message: 'Invalid webhook secret' });
    }

    // Create workflow_run
    const runResult = await mutation(`
      mutation CreateRunWebhook($workflowId: uuid!) {
        insert_workflow_runs_one(object: {
          workflow_id: $workflowId,
          status: "running"
        }) {
          id
        }
      }
    `, { workflowId });
    
    const runId = runResult.data.insert_workflow_runs_one.id;

    // Create step_runs
    const steps = workflow.workflow_steps;
    const stepRunObjects = steps.map((s: any) => ({
      workflow_run_id: runId,
      workflow_step_id: s.id,
      status: 'pending'
    }));

    const stepRunResult = await mutation(`
      mutation CreateStepRunsWebhook($objects: [step_runs_insert_input!]!) {
        insert_step_runs(objects: $objects) {
          returning {
            id
            workflow_step_id
          }
        }
      }
    `, { objects: stepRunObjects });

    const insertedStepRuns = stepRunResult.data.insert_step_runs.returning;

    const stepsWithRuns: WorkflowStep[] = steps.map((s: any) => ({
      ...s,
      step_runs: insertedStepRuns.filter((sr: any) => sr.workflow_step_id === s.id)
    }));

    // Start execution asynchronously
    executeWorkflow(runId, stepsWithRuns).catch(err => {
      console.error(`Workflow ${runId} failed during execution:`, err);
    });

    return res.status(200).json({
      workflow_run_id: runId
    });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
}
