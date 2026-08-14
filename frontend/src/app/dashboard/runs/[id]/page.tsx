'use client';

import React from 'react';
import { useMutation, useSubscription, useQuery } from '@apollo/client/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Clock, AlertCircle, Play, XCircle } from 'lucide-react';
import { GET_WORKFLOW_RUN_BY_ID } from '@/lib/graphql/queries';
import { WORKFLOW_RUN_STATUS, STEP_RUN_PROGRESS } from '@/lib/graphql/subscriptions';
import { APPROVE_STEP } from '@/lib/graphql/mutations';

export default function RunDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: initialData } = useQuery(GET_WORKFLOW_RUN_BY_ID, { variables: { id } });
  
  // Subscribe to workflow run status changes
  const { data: runSubData } = useSubscription(WORKFLOW_RUN_STATUS, { variables: { runId: id } });
  
  // Subscribe to step run progress changes
  const { data: stepSubData } = useSubscription(STEP_RUN_PROGRESS, { variables: { workflowRunId: id } });
  
  const [approveStep] = useMutation(APPROVE_STEP);

  const run = runSubData?.workflow_runs_by_pk || initialData?.workflow_runs_by_pk;
  
  // Use subscription data for step runs if available, otherwise initial data
  const stepRuns = stepSubData?.step_runs || run?.step_runs || [];

  if (!run) return <div className="p-8 text-[#999]">Loading run...</div>;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/runs" className="p-2 rounded-full hover:bg-white/[0.08] text-[#999] hover:text-white transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-3">
            Run: {run.workflow?.name}
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ring-1 ${
              run.status === 'completed' ? 'bg-green-500/10 text-green-400 ring-green-500/20' :
              run.status === 'running' ? 'bg-blue-500/10 text-blue-400 ring-blue-500/20 animate-pulse' :
              run.status === 'failed' ? 'bg-red-500/10 text-red-400 ring-red-500/20' :
              run.status === 'paused' ? 'bg-yellow-500/10 text-yellow-400 ring-yellow-500/20' :
              'bg-white/[0.08] text-[#999] ring-white/[0.08]'
            }`}>
              {run.status?.toUpperCase()}
            </span>
          </h1>
          <p className="text-sm text-[#999] mt-1">Started at {new Date(run.started_at).toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-6">
        {stepRuns.map((stepRun: any, index: number) => {
          const step = stepRun.workflow_step;
          return (
            <div key={stepRun.id} className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {stepRun.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-green-400" /> :
                   stepRun.status === 'failed' ? <XCircle className="w-5 h-5 text-red-400" /> :
                   stepRun.status === 'running' ? <Play className="w-5 h-5 text-blue-400 animate-pulse" /> :
                   <Clock className="w-5 h-5 text-[#999]" />}
                  <h3 className="text-lg font-medium text-white">Step {index + 1}: {step?.name || step?.step_type}</h3>
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded bg-white/[0.08] text-[#999]">
                  {stepRun.status?.toUpperCase()}
                </span>
              </div>
              
              <div className="bg-black rounded-xl p-4 font-mono text-sm text-[#999] overflow-x-auto border border-white/[0.08]">
                {stepRun.output ? JSON.stringify(stepRun.output, null, 2) : (stepRun.error || 'Awaiting execution...')}
              </div>

              {step?.step_type === 'approval_gate' && stepRun.status === 'awaiting_approval' && (
                <div className="mt-4 p-4 rounded-xl bg-blue-500/10 ring-1 ring-blue-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-400">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-medium">This step requires your approval to proceed.</span>
                  </div>
                  <button 
                    onClick={() => approveStep({ variables: { stepRunId: stepRun.id } })}
                    className="px-6 py-2 rounded-full bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors"
                  >
                    Approve & Continue
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
