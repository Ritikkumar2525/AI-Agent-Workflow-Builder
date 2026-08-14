import { Request, Response } from 'express';
import { query } from './_lib/graphql-client';

export default async function handler(req: Request, res: Response) {
  try {
    const event = req.body?.event;
    if (!event || event.op !== 'INSERT') {
       return res.status(200).json({ message: 'Ignored' });
    }

    const stepRun = event.data.new;

    const data = await query(`
      query GetStepConfig($id: uuid!) {
        step_runs_by_pk(id: $id) {
          workflow_step {
            step_type
            config
          }
        }
      }
    `, { id: stepRun.id });

    const step = data.data?.step_runs_by_pk?.workflow_step;
    
    if (step?.step_type === 'notify') {
       const config = step.config;
       console.log(`[NOTIFICATION] Channel: ${config.channel}`);
       console.log(`[NOTIFICATION] Message: ${config.message}`);
       if (config.recipient) {
         console.log(`[NOTIFICATION] Recipient: ${config.recipient}`);
       }
       // Note: in a production setting you'd call Slack or send an email here.
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Notify Handler Error:', error);
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
}
