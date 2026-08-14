# AI Agent Workflow Builder — Design Document

## Schema Reasoning

### Why This Table Structure?

The schema follows a clear hierarchical ownership model:

```
Organization → OrgMembers (users + roles)
            → Workflows → Steps (ordered, typed, JSONB config)
                        → Triggers (typed, configurable)
                        → Runs → StepRuns (per-step execution state)
```

**Key Design Decisions:**

1. **JSONB for step config**: Each step type (llm_call, http_request, etc.) has a fundamentally different configuration shape. Rather than creating separate tables for each type's config or using a rigid column set, JSONB provides type-flexible storage while keeping the schema manageable. The step_type column acts as a discriminator, and the Action handler code validates the config shape at runtime.

2. **Separate `workflow_runs` and `step_runs`**: A workflow run is a single execution attempt. Each step within that run gets its own `step_run` row tracking its individual status, input/output, error, and retry count. This separation enables:
   - Live step-by-step subscription (subscribe to `step_runs` filtered by `workflow_run_id`)
   - Independent retry tracking per step
   - Approval gate state (`awaiting_approval`) at the step level while the run is `paused`

3. **Quota on organizations**: `quota_used` and `quota_limit` on the organization table provide a simple, queryable quota system. Incrementing happens atomically in the Action handler after a run completes. The `quota_period_start` field allows periodic resets.

4. **`org_usage_stats` as a Postgres VIEW**: Rather than maintaining a separate materialized stats table, the view computes aggregations on-the-fly. For the scale of this application, the join cost is negligible, and it guarantees stats are always current. The view is tracked in Hasura and inherits the same org-scoped permissions.

5. **Composite unique on `(workflow_id, step_order)`**: Prevents two steps from sharing the same position in a workflow, ensuring deterministic execution order.

---

## How the Two Permission Layers Are Enforced Differently

### Layer 1: Organization + Role Scoping (Hasura Row-Level Permissions)

This layer answers: **"Can this user see this data at all?"**

Every table in Hasura has a `select_permissions` filter that joins through the `org_members` table:

```yaml
# Pattern applied to EVERY table's permission
filter:
  organization:  # or workflow → organization
    org_members:
      user_id:
        _eq: X-Hasura-User-Id
```

This means:
- A user can only see organizations they belong to
- A user can only see workflows, steps, triggers, runs, and step_runs that belong to their organization(s)
- Even if a user guesses a UUID from another organization, Hasura's permission engine will filter it out before the row reaches the client
- There is no way to bypass this without the admin secret

**Why Hasura permissions for this layer?** Because org-scoping is a data-level concern. Every single query, mutation, and subscription must respect it. Hasura enforces it at the database query level — it literally rewrites SQL queries to include the filter. This is impossible to bypass from the client or from the GraphQL layer.

### Layer 2: Step-Level Gating (Action Handler Code)

This layer answers: **"Does this user have the right role to perform this specific action?"**

Nhost uses a single `user` role for all authenticated users. The actual owner/editor/viewer distinction lives in `org_members.role`. Since Hasura's permission system can't easily express "allow this mutation only if the user's role in org_members is 'owner'" (it would require complex nested checks that don't work for mutations), we enforce role-based restrictions in the Action handler code:

```typescript
// In triggerWorkflowRun handler:
const memberRole = workflow.organization?.org_members?.[0]?.role;
if (memberRole !== 'owner' && memberRole !== 'editor') {
  return res.status(403).json({ message: 'Only owners and editors can trigger runs' });
}

// In approveStep handler:
const member = members.find((m) => m.user_id === userId);
if (!member || (member.role !== 'owner' && member.role !== 'editor')) {
  return res.status(403).json({ message: 'Only owners or editors can approve steps' });
}
```

**Why code for this layer?** Three reasons:

1. **Runtime decisions**: Clearing an approval gate is a mid-execution decision. The executor needs to check the approver's role, update the step_run, resume execution, and handle errors — all in one atomic operation. This can't be a database permission.

2. **Step type restrictions**: Only owners can add `db_write` and `notify` steps because these reach outside the sandbox. This is validated when the step config is saved via the Action handler.

3. **Composite checks**: The webhook trigger needs to validate both the caller's org membership AND a webhook secret. This dual validation requires procedural logic.

---

## Approval Gate: Pause/Resume Implementation

The approval gate is the most complex flow in the system. Here's exactly how it works:

### Pause Phase

1. The workflow executor iterates through steps sequentially
2. When it hits an `approval_gate` step:
   ```typescript
   case 'approval_gate':
     await updateStepRunStatus(stepRunId, 'awaiting_approval', {
       message: step.config.message,
       requiredRole: step.config.requiredRole
     });
     await updateWorkflowRunStatus(workflowRunId, 'paused');
     return; // STOP — exit the executor entirely
   ```
3. The step_run status becomes `awaiting_approval`
4. The workflow_run status becomes `paused`
5. Both updates flow to the frontend via GraphQL subscription in real-time
6. The frontend renders the approval UI with a pulsing amber indicator

### Resume Phase

1. A user with owner/editor role clicks "Approve"
2. Frontend calls the `approveStep` Hasura Action mutation
3. The Action handler:
   a. Verifies the step is actually `awaiting_approval`
   b. **Checks the approver's role** (Layer 2 enforcement)
   c. Updates the step_run: `status='completed'`, `approved_by`, `approved_at`
   d. Updates the workflow_run: `status='running'`
   e. Fetches remaining steps with their step_runs
   f. Calls `executeWorkflow(runId, steps, nextStepOrder)` to resume from the next step
4. The executor picks up where it left off, continuing through remaining steps
5. Each step update flows to the subscription in real-time

### Why This Design?

- **Clean separation**: The executor doesn't know about HTTP or sessions — it just stops when it hits an approval gate
- **Resumable**: The `startFromStepOrder` parameter lets the executor skip already-completed steps
- **Secure**: The approval check happens in the Action handler, not in the database permission layer, because it's a mid-execution decision about authorization
- **Observable**: Every state change (awaiting_approval, approved, resumed, running) is persisted to the database and flows through subscriptions

### Sequence Diagram

```
User          Frontend        Hasura         Action Handler      Executor         Database
  |               |              |                |                  |                |
  |--Run Workflow->|              |                |                  |                |
  |               |--mutation---->|--action------->|                  |                |
  |               |              |                |--executeWorkflow->|                |
  |               |              |                |                  |--step 1-------->|
  |               |<----subscription update-------|<-update step_run-|                |
  |               |              |                |                  |--step 2-------->|
  |               |<----subscription update-------|<-update step_run-|                |
  |               |              |                |                  |--approval_gate->|
  |               |              |                |                  |  set paused     |
  |               |<----subscription: awaiting_approval--------------|                |
  |               |              |                |                  |  RETURN         |
  |               |              |                |<-----------------+                |
  |               |              |                |--response------->|                |
  |               |              |<---------------|                  |                |
  |               |<-------------|                |                  |                |
  |               |              |                |                  |                |
  |--Approve----->|              |                |                  |                |
  |               |--mutation---->|--action------->|                  |                |
  |               |              |                |--check role      |                |
  |               |              |                |--update step_run |                |
  |               |              |                |--executeWorkflow->|                |
  |               |              |                |                  |--step 4-------->|
  |               |<----subscription update-------|<-update step_run-|                |
  |               |              |                |                  |--complete------>|
  |               |<----subscription: completed---|<-update run------|                |
```

---

## Retry and Failure Handling

- **Retries**: `llm_call` and `http_request` steps get up to 2 attempts (1 initial + 1 retry)
- **Backoff**: Exponential backoff between retries (1s, 2s)
- **Failure propagation**: If a step fails after all retries, the entire run is marked as `failed`
- **Attempt tracking**: Each step_run records its `attempt_count` for debugging
- **Error details**: Failures include the error message in `step_run.error`

## Quota Enforcement

- Quota is checked **before** execution starts (in `triggerWorkflowRun`)
- Quota is incremented **after** successful completion (in `triggerWorkflowRun`)
- Paused runs (at approval gates) don't increment quota until fully completed
- The quota indicator in the frontend updates via standard query refetching
