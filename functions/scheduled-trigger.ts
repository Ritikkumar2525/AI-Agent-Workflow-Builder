import { Request, Response } from 'express';
import { query, mutation } from './_lib/graphql-client';
import { executeWorkflow, WorkflowStep } from './_lib/executor';

export default async function handler(req: Request, res: Response) {
  try {
    // For demo purposes, this just queries workflows with cron schedules and triggers them.
    // In reality you would use Hasura scheduled triggers or evaluate cron expr here.
    const wfData = await query(`
      query GetScheduledWorkflows {
        workflows(where: { is_active: { _eq: true }, cron_schedule: { _is_null: false } }) {
          id
          workflow_steps(order_by: { step_order: asc }) {
            id
            step_order
            step_type
            config
          }
        }
      }
    `);

    const workflows = wfData.data?.workflows || [];
    const triggeredIds = [];

    for (const workflow of workflows) {
      const runResult = await mutation(`
        mutation CreateRunCron($workflowId: uuid!) {
          insert_workflow_runs_one(object: {
            workflow_id: $workflowId,
            status: "running"
          }) {
            id
          }
        }
      `, { workflowId: workflow.id });
      
      const runId = runResult.data.insert_workflow_runs_one.id;
      triggeredIds.push(runId);

      const steps = workflow.workflow_steps;
      const stepRunObjects = steps.map((s: any) => ({
        workflow_run_id: runId,
        workflow_step_id: s.id,
        status: 'pending'
      }));

      const stepRunResult = await mutation(`
        mutation CreateStepRunsCron($objects: [step_runs_insert_input!]!) {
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

      executeWorkflow(runId, stepsWithRuns).catch(err => {
         console.error(`Scheduled Workflow ${runId} failed:`, err);
      });
    }

    return res.status(200).json({ success: true, triggered_runs: triggeredIds });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
}
