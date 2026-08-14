export type StepType = 'llm_call' | 'http_request' | 'db_write' | 'notify' | 'conditional_branch' | 'approval_gate';
export type TriggerType = 'manual' | 'webhook' | 'scheduled' | 'database_event';
export type OrgRole = 'owner' | 'editor' | 'viewer';
export type RunStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
export type StepRunStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped' | 'awaiting_approval';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  quota_used: number;
  quota_limit: number;
}

export interface OrgMember {
  id: string;
  user_id: string;
  org_id: string;
  role: OrgRole;
  organization?: Organization;
}

export interface Workflow {
  id: string;
  org_id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_by?: string;
  workflow_steps?: WorkflowStep[];
  workflow_triggers?: WorkflowTrigger[];
  workflow_runs?: WorkflowRun[];
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowStep {
  id: string;
  workflow_id?: string;
  step_order: number;
  step_type: StepType;
  name: string;
  config: any;
}

export interface WorkflowTrigger {
  id: string;
  workflow_id?: string;
  trigger_type: TriggerType;
  config: any;
  is_active: boolean;
  webhook_secret?: string;
}

export interface WorkflowRun {
  id: string;
  workflow_id: string;
  trigger_type: TriggerType;
  status: RunStatus;
  triggered_by?: string;
  started_at?: string;
  completed_at?: string;
  error?: string;
  step_runs?: StepRun[];
}

export interface StepRun {
  id: string;
  workflow_run_id: string;
  workflow_step_id: string;
  status: StepRunStatus;
  input?: any;
  output?: any;
  error?: string;
  attempt_count: number;
  approved_by?: string;
  approved_at?: string;
  started_at?: string;
  completed_at?: string;
  workflow_step?: WorkflowStep;
}
