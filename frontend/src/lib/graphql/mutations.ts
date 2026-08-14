import { gql } from '@apollo/client';

export const CREATE_WORKFLOW = gql`
  mutation CreateWorkflow($orgId: uuid!, $name: String!, $description: String) {
    insert_workflows_one(object: { org_id: $orgId, name: $name, description: $description }) {
      id
      name
    }
  }
`;

export const UPDATE_WORKFLOW = gql`
  mutation UpdateWorkflow($id: uuid!, $name: String!, $description: String, $isActive: Boolean) {
    update_workflows_by_pk(pk_columns: { id: $id }, _set: { name: $name, description: $description, is_active: $isActive }) {
      id
      name
    }
  }
`;

export const DELETE_WORKFLOW = gql`
  mutation DeleteWorkflow($id: uuid!) {
    delete_workflows_by_pk(id: $id) {
      id
    }
  }
`;

export const SAVE_WORKFLOW_STEPS = gql`
  mutation SaveWorkflowSteps($workflowId: uuid!, $steps: [workflow_steps_insert_input!]!) {
    delete_workflow_steps(where: { workflow_id: { _eq: $workflowId }}) {
      affected_rows
    }
    insert_workflow_steps(objects: $steps) {
      returning {
        id
        step_order
        step_type
        name
        config
      }
    }
  }
`;

export const SAVE_WORKFLOW_TRIGGERS = gql`
  mutation SaveWorkflowTriggers($workflowId: uuid!, $triggers: [workflow_triggers_insert_input!]!) {
    delete_workflow_triggers(where: { workflow_id: { _eq: $workflowId }}) {
      affected_rows
    }
    insert_workflow_triggers(objects: $triggers) {
      returning {
        id
        trigger_type
        config
        is_active
        webhook_secret
      }
    }
  }
`;

export const TRIGGER_WORKFLOW_RUN = gql`
  mutation TriggerWorkflowRun($workflowId: uuid!) {
    triggerWorkflowRun(workflow_id: $workflowId) {
      workflow_run_id
      success
      message
    }
  }
`;

export const APPROVE_STEP = gql`
  mutation ApproveStep($stepRunId: uuid!) {
    approveStep(step_run_id: $stepRunId) {
      success
      message
    }
  }
`;

export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($name: String!, $slug: String!, $userId: uuid!) {
    insert_organizations_one(object: { 
      name: $name, 
      slug: $slug,
      org_members: {
        data: [{ user_id: $userId, role: "owner" }]
      }
    }) {
      id
      name
      slug
    }
  }
`;

export const ADD_ORG_MEMBER = gql`
  mutation AddOrgMember($orgId: uuid!, $userId: uuid!, $role: String!) {
    insert_org_members_one(object: { org_id: $orgId, user_id: $userId, role: $role }) {
      id
    }
  }
`;
