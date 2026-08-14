import { gql } from '@apollo/client';

export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    organizations {
      id
      name
      slug
      quota_used
      quota_limit
    }
  }
`;

export const GET_ORG_MEMBERS = gql`
  query GetOrgMembers($orgId: uuid!) {
    org_members(where: { org_id: { _eq: $orgId }}) {
      id
      user_id
      role
      created_at
      user {
        id
        displayName
        email
      }
    }
  }
`;

export const GET_WORKFLOWS = gql`
  query GetWorkflows($orgId: uuid!) {
    workflows(where: { org_id: { _eq: $orgId }}, order_by: { updated_at: desc }) {
      id
      name
      description
      is_active
      created_at
      updated_at
      workflow_steps(order_by: { step_order: asc }) {
        id
        step_order
        step_type
        name
        config
      }
      workflow_triggers {
        id
        trigger_type
        config
        is_active
        webhook_secret
      }
      workflow_runs(limit: 1, order_by: { started_at: desc }) {
        id
        status
        started_at
        completed_at
      }
    }
  }
`;

export const GET_WORKFLOW_BY_ID = gql`
  query GetWorkflowById($id: uuid!) {
    workflows_by_pk(id: $id) {
      id
      name
      description
      is_active
      org_id
      created_by
      workflow_steps(order_by: { step_order: asc }) {
        id
        step_order
        step_type
        name
        config
      }
      workflow_triggers {
        id
        trigger_type
        config
        is_active
        webhook_secret
      }
    }
  }
`;

export const GET_WORKFLOW_RUNS = gql`
  query GetWorkflowRuns($workflowId: uuid!) {
    workflow_runs(where: { workflow_id: { _eq: $workflowId }}, order_by: { started_at: desc }) {
      id
      status
      trigger_type
      started_at
      completed_at
      error
      step_runs(order_by: { workflow_step: { step_order: asc }}) {
        id
        status
        started_at
        completed_at
        error
        attempt_count
        workflow_step {
          id
          name
          step_type
          step_order
        }
      }
    }
  }
`;

export const GET_ORG_USAGE_STATS = gql`
  query GetOrgUsageStats($orgId: uuid!) {
    org_usage_stats(where: { org_id: { _eq: $orgId }}) {
      org_id
      quota_used
      quota_limit
      total_workflows
      total_runs_this_period
    }
  }
`;

export const GET_CURRENT_USER_ORGS = gql`
  query GetCurrentUserOrgs($userId: uuid!) {
    org_members(where: { user_id: { _eq: $userId }}) {
      id
      role
      org_id
      organization {
        id
        name
        slug
        quota_used
        quota_limit
      }
    }
  }
`;

export const GET_WORKFLOW_RUN_BY_ID = gql`
  query GetWorkflowRunById($id: uuid!) {
    workflow_runs_by_pk(id: $id) {
      id
      status
      started_at
      completed_at
      workflow {
        name
      }
      step_runs(order_by: { workflow_step: { step_order: asc }}) {
        id
        status
        output
        attempt_count
        workflow_step {
          id
          name
          step_type
          config
        }
      }
    }
  }
`;
