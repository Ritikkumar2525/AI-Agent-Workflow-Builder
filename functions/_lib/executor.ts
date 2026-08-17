import { query, mutation } from './graphql-client';

/**
 * Workflow step definition with associated step_run data
 */
export interface WorkflowStep {
  id: string;
  step_order: number;
  step_type: 'llm_call' | 'http_request' | 'db_write' | 'notify' | 'conditional_branch' | 'approval_gate';
  name?: string;
  config: any;
  step_runs?: {
    id: string;
    output?: any;
    status: string;
  }[];
}

/**
 * Updates a step_run's status, output, error, and timestamps
 */
async function updateStepRunStatus(
  stepRunId: string, 
  status: string, 
  output?: any, 
  error?: string,
  attemptCount?: number
) {
  const now = new Date().toISOString();
  
  const setPayload: any = { status };
  if (output !== undefined) setPayload.output = output;
  if (error !== undefined) setPayload.error = error;
  if (status === 'running') setPayload.started_at = now;
  if (['completed', 'failed', 'skipped'].includes(status)) setPayload.completed_at = now;
  if (attemptCount !== undefined) setPayload.attempt_count = attemptCount;

  await mutation(`
    mutation UpdateStepRun($id: uuid!, $set: step_runs_set_input!) {
      update_step_runs_by_pk(
        pk_columns: { id: $id },
        _set: $set
      ) {
        id
      }
    }
  `, {
    id: stepRunId,
    set: setPayload
  });
}

/**
 * Updates the workflow_run status and optionally sets completed_at
 */
async function updateWorkflowRunStatus(runId: string, status: string) {
  const now = new Date().toISOString();
  
  const setPayload: any = { status };
  if (['completed', 'failed', 'cancelled'].includes(status)) {
    setPayload.completed_at = now;
  }

  await mutation(`
    mutation UpdateWorkflowRun($id: uuid!, $set: workflow_runs_set_input!) {
      update_workflow_runs_by_pk(
        pk_columns: { id: $id },
        _set: $set
      ) {
        id
      }
    }
  `, { 
    id: runId, 
    set: setPayload
  });
}

/**
 * Resolves {{output.field}} template variables using the previous step's output
 */
function resolveTemplate(template: any, output: any): any {
  if (!output || !template) return template || '';
  
  if (typeof template === 'object') {
    let str = JSON.stringify(template);
    str = str.replace(/\{\{output\.(.*?)\}\}/g, (_, path) => {
      const value = path.split('.').reduce((o: any, p: string) => (o || {})[p], output);
      if (value === undefined) return '';
      if (typeof value === 'string') {
        return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
      }
      return JSON.stringify(value);
    });
    try {
      return JSON.parse(str);
    } catch (e) {
      return str; // Fallback to string if parsing fails
    }
  }

  if (typeof template !== 'string') return template;

  return template.replace(/\{\{output\.(.*?)\}\}/g, (_, path) => {
    const value = path.split('.').reduce((o: any, p: string) => (o || {})[p], output);
    return value !== undefined ? (typeof value === 'object' ? JSON.stringify(value) : String(value)) : '';
  });
}

/**
 * Executes an LLM call step using Google Gemini API
 * Falls back to a stub response if API key is missing
 */
async function executeLlmCall(config: any, previousOutput: any): Promise<any> {
  const prompt = resolveTemplate(config.prompt || '', previousOutput);
  const systemPrompt = config.systemPrompt || '';
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Stub mode: simulate LLM response with delay
    console.log('[LLM Stub] No GEMINI_API_KEY, using stub response');
    await new Promise(r => setTimeout(r, 2000));
    return { 
      response: `[Stub LLM Response] Analyzed: "${prompt.substring(0, 100)}..." — The analysis indicates positive sentiment with moderate confidence. Recommendation: proceed with caution.`,
      model: 'stub',
      stub: true
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.model || 'gemini-2.0-flash'}:generateContent?key=${apiKey}`;
  const body: any = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: config.temperature ?? 0.7,
      maxOutputTokens: config.maxTokens ?? 1024,
    }
  };
  if (systemPrompt) {
    body.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  
  return { 
    response: responseText,
    model: config.model || 'gemini-2.0-flash',
    tokensUsed: data.usageMetadata?.totalTokenCount || 0
  };
}

/**
 * Executes an HTTP request step
 */
async function executeHttpRequest(config: any, previousOutput: any): Promise<any> {
  const url = resolveTemplate(config.url || '', previousOutput);
  const method = (config.method || 'GET').toUpperCase();
  const headers = config.headers || {};
  let body = config.body ? resolveTemplate(config.body, previousOutput) : undefined;

  // Don't send body for GET/HEAD requests
  if (method === 'GET' || method === 'HEAD') {
    body = undefined;
  }

  const res = await fetch(url, { method, headers, body });
  let responseBody: any;
  const contentType = res.headers.get('content-type') || '';
  
  if (contentType.includes('application/json')) {
    responseBody = await res.json();
  } else {
    responseBody = await res.text();
  }

  return { 
    status: res.status, 
    body: responseBody,
    headers: Object.fromEntries(res.headers.entries())
  };
}

/**
 * Executes a db_write step using admin GraphQL client
 */
async function executeDbWrite(config: any, previousOutput: any): Promise<any> {
  const table = config.table;
  const operation = config.operation || 'insert';
  const data = config.data || {};

  // Resolve any template values in the data
  const resolvedData: any = {};
  for (const [key, value] of Object.entries(data)) {
    resolvedData[key] = typeof value === 'string' ? resolveTemplate(value, previousOutput) : value;
  }

  if (operation === 'insert') {
    const result = await mutation(`
      mutation DbWrite($object: ${table}_insert_input!) {
        insert_${table}_one(object: $object) {
          id
        }
      }
    `, { object: resolvedData });
    return { success: true, operation, table, result: result.data };
  }
  
  // For update operations, log and return success
  console.log(`[db_write] ${operation} on ${table}:`, resolvedData);
  return { success: true, operation, table, data: resolvedData };
}

/**
 * Executes a notification step (logs in demo, could integrate Slack/email)
 */
async function executeNotify(config: any, previousOutput: any): Promise<any> {
  const channel = config.channel || 'log';
  const message = resolveTemplate(config.message || '', previousOutput);
  const recipient = config.recipient || '';

  console.log(`[NOTIFY] Channel: ${channel} | To: ${recipient} | Message: ${message}`);
  
  // In production, this would call Slack API, SendGrid, etc.
  return { 
    delivered: true, 
    channel, 
    message,
    timestamp: new Date().toISOString() 
  };
}

/**
 * Evaluates a conditional branch step
 * Returns the evaluation result and any step order to skip to
 */
function evaluateCondition(config: any, previousOutput: any): { result: boolean; skipToOrder?: number } {
  const field = config.field || 'response';
  const operator = config.operator || 'contains';
  const value = config.value || '';
  
  // Get the value from previous output
  const actualValue = String(
    field.split('.').reduce((o: any, p: string) => (o || {})[p], previousOutput) || ''
  ).toLowerCase();
  const compareValue = String(value).toLowerCase();

  let result = false;
  switch (operator) {
    case 'contains':
      result = actualValue.includes(compareValue);
      break;
    case 'equals':
      result = actualValue === compareValue;
      break;
    case 'not_contains':
      result = !actualValue.includes(compareValue);
      break;
    case 'not_equals':
      result = actualValue !== compareValue;
      break;
    case 'starts_with':
      result = actualValue.startsWith(compareValue);
      break;
    case 'greater_than':
      result = parseFloat(actualValue) > parseFloat(compareValue);
      break;
    case 'less_than':
      result = parseFloat(actualValue) < parseFloat(compareValue);
      break;
    default:
      // Fallback: check if the value is truthy
      result = !!actualValue && actualValue !== 'false' && actualValue !== '0';
  }

  return {
    result,
    skipToOrder: result ? config.trueStepOrder : config.falseStepOrder
  };
}

/**
 * Core workflow execution engine
 * 
 * Executes workflow steps in order, handling:
 * - Real-time status updates via GraphQL mutations
 * - Retry logic (max 2 attempts) for llm_call and http_request
 * - Approval gate pausing
 * - Conditional branching
 * - Error propagation and run failure
 * 
 * @param workflowRunId - The ID of the workflow run
 * @param steps - Array of workflow steps with their step_run associations
 * @param startFromStepOrder - Optional step order to resume from (for approval gate resumption)
 */
export async function executeWorkflow(
  workflowRunId: string,
  steps: WorkflowStep[],
  startFromStepOrder: number = 0
): Promise<void> {
  let previousOutput: any = null;
  
  // If resuming, get the output from the last completed step before our start point
  if (startFromStepOrder > 0) {
    const prevSteps = steps.filter(s => s.step_order < startFromStepOrder);
    for (const ps of prevSteps.reverse()) {
      if (ps.step_runs?.[0]?.output) {
        previousOutput = ps.step_runs[0].output;
        break;
      }
    }
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (step.step_order < startFromStepOrder) continue;

    const stepRunId = step.step_runs?.[0]?.id;
    if (!stepRunId) {
      console.error(`No step_run found for step ${step.id} (order: ${step.step_order})`);
      continue;
    }

    // Skip already completed steps (for resumption scenarios)
    if (step.step_runs?.[0]?.status === 'completed') {
      previousOutput = step.step_runs[0].output;
      continue;
    }

    const maxAttempts = ['llm_call', 'http_request'].includes(step.step_type) ? 2 : 1;
    let attempts = 0;
    let success = false;
    let currentOutput: any = null;
    let currentError: string | null = null;

    // Mark step as running
    await updateStepRunStatus(stepRunId, 'running');
    
    // Add a small delay so subscriptions can pick up the 'running' state
    await new Promise(r => setTimeout(r, 500));

    while (attempts < maxAttempts && !success) {
      attempts++;
      currentError = null;

      try {
        switch (step.step_type) {
          case 'llm_call':
            currentOutput = await executeLlmCall(step.config, previousOutput);
            success = true;
            break;

          case 'http_request':
            currentOutput = await executeHttpRequest(step.config, previousOutput);
            success = true;
            break;

          case 'db_write':
            currentOutput = await executeDbWrite(step.config, previousOutput);
            success = true;
            break;

          case 'notify':
            currentOutput = await executeNotify(step.config, previousOutput);
            success = true;
            break;

          case 'conditional_branch': {
            const evaluation = evaluateCondition(step.config, previousOutput);
            currentOutput = { 
              evaluated: evaluation.result, 
              condition: `${step.config.field} ${step.config.operator} "${step.config.value}"`,
              branch: evaluation.result ? 'true' : 'false'
            };
            
            // If we need to skip to a different step
            if (evaluation.skipToOrder !== undefined && evaluation.skipToOrder !== null) {
              const skipToIndex = steps.findIndex(s => s.step_order === evaluation.skipToOrder);
              if (skipToIndex >= 0) {
                // Mark skipped steps
                for (let j = i + 1; j < skipToIndex; j++) {
                  const skippedRunId = steps[j].step_runs?.[0]?.id;
                  if (skippedRunId) {
                    await updateStepRunStatus(skippedRunId, 'skipped');
                  }
                }
                i = skipToIndex - 1; // Will be incremented by for loop
              }
            }
            success = true;
            break;
          }

          case 'approval_gate':
            // Set step to awaiting approval and pause the run
            await updateStepRunStatus(stepRunId, 'awaiting_approval', { 
              message: step.config.message || 'Approval required to continue',
              requiredRole: step.config.requiredRole || 'editor'
            });
            await updateWorkflowRunStatus(workflowRunId, 'paused');
            console.log(`[Workflow ${workflowRunId}] Paused at approval gate (step ${step.step_order})`);
            return; // STOP execution — will be resumed by approveStep action

          default:
            throw new Error(`Unknown step type: ${step.step_type}`);
        }
      } catch (err: any) {
        currentError = err.message || String(err);
        console.error(`[Step ${step.step_order}] Attempt ${attempts}/${maxAttempts} failed:`, currentError);
        
        if (attempts < maxAttempts) {
          // Wait before retry with exponential backoff
          await new Promise(r => setTimeout(r, 1000 * attempts));
        }
      }
    }

    if (success) {
      await updateStepRunStatus(stepRunId, 'completed', currentOutput, undefined, attempts);
      previousOutput = currentOutput;
      
      // Small delay for subscription reactivity
      await new Promise(r => setTimeout(r, 300));
    } else {
      await updateStepRunStatus(stepRunId, 'failed', null, currentError || 'Unknown error', attempts);
      await updateWorkflowRunStatus(workflowRunId, 'failed');
      console.error(`[Workflow ${workflowRunId}] Failed at step ${step.step_order}: ${currentError}`);
      return;
    }
  }

  // All steps completed successfully
  await updateWorkflowRunStatus(workflowRunId, 'completed');
  console.log(`[Workflow ${workflowRunId}] Completed successfully`);
}
