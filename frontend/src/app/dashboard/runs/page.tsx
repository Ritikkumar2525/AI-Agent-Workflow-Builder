'use client';

import React from 'react';
import { useQuery } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { useOrg } from '@/hooks/useOrg';
import Link from 'next/link';
import { Play, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const GET_ALL_RUNS = gql`
  query GetAllRuns($orgId: uuid!) {
    workflow_runs(
      where: { workflow: { org_id: { _eq: $orgId } } }
      order_by: { started_at: desc }
      limit: 50
    ) {
      id
      status
      trigger_type
      started_at
      completed_at
      workflow {
        id
        name
      }
    }
  }
`;

export default function RunsPage() {
  const { currentOrg } = useOrg();
  const orgId = currentOrg?.id || '';

  const { data, loading } = useQuery(GET_ALL_RUNS, {
    variables: { orgId },
    skip: !orgId,
  });

  const runs = (data as any)?.workflow_runs || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'FAILED': return <XCircle className="w-4 h-4 text-red-400" />;
      case 'RUNNING': return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />;
      default: return <Clock className="w-4 h-4 text-[#999]" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-500/10 text-green-400 ring-green-500/20';
      case 'FAILED': return 'bg-red-500/10 text-red-400 ring-red-500/20';
      case 'RUNNING': return 'bg-blue-500/10 text-blue-400 ring-blue-500/20';
      default: return 'bg-white/[0.08] text-[#999] ring-white/[0.08]';
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-10">
        <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-white">Execution History</h1>
        <p className="text-[#999] text-sm mt-2">Monitor all workflow runs across your organization.</p>
      </div>

      <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[#999]">Loading runs...</div>
        ) : runs.length === 0 ? (
          <div className="p-12 text-center text-[#999]">No runs found in your organization.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#999]">
              <thead className="bg-white/[0.02] text-white border-b border-white/[0.08]">
                <tr>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Workflow</th>
                  <th className="px-6 py-4 font-medium">Trigger</th>
                  <th className="px-6 py-4 font-medium">Started</th>
                  <th className="px-6 py-4 font-medium">Duration</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08]">
                {runs.map((run: any) => (
                  <tr key={run.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ${getStatusBadge(run.status)}`}>
                        {getStatusIcon(run.status)}
                        {run.status}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/dashboard/workflows/${run.workflow?.id}`} className="text-white hover:underline font-medium">
                        {run.workflow?.name || 'Unknown'}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded bg-white/[0.08] text-xs font-medium text-white">{run.trigger_type || run.triggerType || 'MANUAL'}</span>
                    </td>
                    <td className="px-6 py-4">{run.started_at || run.startedAt ? new Date(run.started_at || run.startedAt).toLocaleString() : '-'}</td>
                    <td className="px-6 py-4">{run.durationMs ? `${(run.durationMs / 1000).toFixed(2)}s` : '-'}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/dashboard/runs/${run.id}`}>
                        <button className="text-white hover:text-[#999] transition-colors">View Details</button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
