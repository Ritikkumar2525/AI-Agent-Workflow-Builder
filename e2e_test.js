async function runE2E() {
  const HASURA_URL = "https://local.graphql.local.nhost.run/v1";
  const HEADERS = {
    "Content-Type": "application/json",
    "x-hasura-admin-secret": "nhost-admin-secret"
  };

  async function fetchGraphQL(query, variables) {
    const res = await fetch(HASURA_URL, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ query, variables })
    });
    const data = await res.json();
    if (data.errors) {
      console.error("GraphQL Error:", JSON.stringify(data.errors, null, 2));
      throw new Error("GraphQL Error");
    }
    return data.data;
  }

  try {
    console.log("1. Fetching first organization...");
    const orgData = await fetchGraphQL(`query { organizations { id name } }`);
    const orgId = orgData.organizations[0].id;
    console.log("Using Org ID:", orgId);

    console.log("2. Creating Workflow...");
    const wfData = await fetchGraphQL(`
      mutation ($orgId: uuid!) {
        insert_workflows_one(object: { org_id: $orgId, name: "End-to-End Test Workflow", description: "Automated test" }) { id }
      }
    `, { orgId });
    const workflowId = wfData.insert_workflows_one.id;
    console.log("Created Workflow:", workflowId);

    console.log("3. Creating Workflow Steps...");
    const stepsData = await fetchGraphQL(`
      mutation ($workflowId: uuid!) {
        insert_workflow_steps(objects: [
          { workflow_id: $workflowId, step_order: 0, step_type: "llm_call", name: "Step 1", config: { prompt: "Hello AI", model: "gpt-4o" } },
          { workflow_id: $workflowId, step_order: 1, step_type: "approval_gate", name: "Step 2", config: { instructions: "Please approve" } }
        ]) { returning { id } }
      }
    `, { workflowId });
    console.log("Created Steps:", stepsData.insert_workflow_steps.returning.length);

    console.log("4. Triggering Workflow Run...");
    // We must call the Hasura Action
    const NHOST_FUNCTIONS_URL = "https://local.functions.local.nhost.run/v1";
    
    // Actually, I can just call the triggerWorkflowRun mutation through GraphQL!
    const triggerData = await fetchGraphQL(`
      mutation ($workflowId: uuid!) {
        triggerWorkflowRun(workflow_id: $workflowId) { workflow_run_id success message }
      }
    `, { workflowId });
    
    const runId = triggerData.triggerWorkflowRun.workflow_run_id;
    console.log("Triggered Run:", runId, triggerData.triggerWorkflowRun.message);

    console.log("5. Waiting for 3 seconds for LLM step to complete...");
    await new Promise(r => setTimeout(r, 3000));

    console.log("6. Checking Step Runs status...");
    const runsData = await fetchGraphQL(`
      query ($runId: uuid!) {
        workflow_runs_by_pk(id: $runId) {
          status
          step_runs(order_by: { started_at: asc }) { id status step_type output }
        }
      }
    `, { runId });
    
    console.log("Run Status:", runsData.workflow_runs_by_pk.status);
    const stepRuns = runsData.workflow_runs_by_pk.step_runs;
    console.log("Step Runs:", JSON.stringify(stepRuns, null, 2));

    const approvalStep = stepRuns.find(s => s.step_type === "approval_gate" && s.status === "pending");
    if (!approvalStep) {
      console.log("No pending approval gate step found!");
      return;
    }

    console.log("7. Approving Step ID:", approvalStep.id);
    const approveData = await fetchGraphQL(`
      mutation ($stepRunId: uuid!) {
        approveStep(step_run_id: $stepRunId) { success message }
      }
    `, { stepRunId: approvalStep.id });
    console.log("Approval Result:", approveData.approveStep);

    console.log("8. Waiting for 2 seconds to let workflow complete...");
    await new Promise(r => setTimeout(r, 2000));

    const finalData = await fetchGraphQL(`
      query ($runId: uuid!) {
        workflow_runs_by_pk(id: $runId) {
          status
          step_runs(order_by: { started_at: asc }) { id status step_type output }
        }
      }
    `, { runId });
    console.log("Final Run Status:", finalData.workflow_runs_by_pk.status);

  } catch (err) {
    console.error("E2E Test Failed:", err);
  }
}

runE2E();
