'use client';

import React from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Play, Settings, Clock, Activity } from 'lucide-react';
import { GET_WORKFLOW_BY_ID, GET_WORKFLOW_RUNS } from '@/lib/graphql/queries';
import { TRIGGER_WORKFLOW_RUN } from '@/lib/graphql/mutations';

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: wfData, loading } = useQuery(GET_WORKFLOW_BY_ID, {
    variables: { id },
    skip: !id,
  });

  const { data: runsData } = useQuery(GET_WORKFLOW_RUNS, {
    variables: { workflowId: id },
    skip: !id,
  });

  const [triggerRun, { loading: startingRun }] = useMutation(TRIGGER_WORKFLOW_RUN);

  const workflow = (wfData as any)?.workflows_by_pk;
  const runs = (runsData as any)?.workflow_runs || [];

  const handleRun = async () => {
    try {
      const res = await triggerRun({ variables: { workflowId: id } });
      router.push(`/dashboard/runs/${(res.data as any)?.triggerWorkflowRun?.workflow_run_id}`);
    } catch (err) {
      console.error('Failed to trigger run', err);
    }
  };

  if (loading) return <div className="p-8 text-[#999]">Loading workflow...</div>;
  if (!workflow) return <div className="p-8 text-[#999]">Workflow not found.</div>;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/workflows" className="p-2 rounded-full hover:bg-white/[0.08] text-[#999] hover:text-white transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">{workflow.name}</h1>
            <p className="text-sm text-[#999] mt-0.5">{workflow.description || 'No description'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] text-white ring-1 ring-white/[0.08] hover:bg-white/[0.12] font-medium transition-all">
            <Settings className="w-4 h-4" />
            Edit
          </button>
          <button 
            onClick={handleRun}
            disabled={startingRun}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50"
          >
            <Play className="w-4 h-4" fill="currentColor" />
            {startingRun ? 'Starting...' : 'Run Workflow'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-medium text-white px-1">Steps Overview</h2>
          <div className="space-y-4">
            {workflow.workflow_steps && workflow.workflow_steps.length > 0 ? (
              workflow.workflow_steps.map((step: any, index: number) => (
                <div key={step.id || index} className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-5 flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/[0.08] text-white text-sm font-medium shrink-0">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{step.name || step.step_type}</h3>
                    <p className="text-[#999] text-sm mt-1">Step configuration placeholder</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-8 text-center text-[#999]">
                No steps defined.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-medium text-white px-1">Run History</h2>
          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] overflow-hidden">
            {runs.length > 0 ? (
              <div className="divide-y divide-white/[0.08]">
                {runs.slice(0, 5).map((run: any) => (
                  <Link key={run.id} href={`/dashboard/runs/${run.id}`} className="block hover:bg-white/[0.02] transition-colors p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${run.status === 'COMPLETED' ? 'bg-green-400' : run.status === 'FAILED' ? 'bg-red-400' : 'bg-yellow-400'}`} />
                        <span className="text-sm font-medium text-white">{new Date(run.started_at).toLocaleDateString()}</span>
                      </div>
                      <span className="text-xs text-[#999]">-- ms</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-[#999] text-sm flex flex-col items-center">
                <Clock className="w-8 h-8 mb-3 opacity-20" />
                No runs recorded yet.
              </div>
            )}
            {runs.length > 5 && (
              <div className="p-3 border-t border-white/[0.08] text-center">
                <Link href="/dashboard/runs" className="text-sm text-white hover:underline">View all runs</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
