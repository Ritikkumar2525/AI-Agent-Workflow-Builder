'use client';

import React from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_WORKFLOWS } from '@/lib/graphql/queries';
import { useOrg } from '@/hooks/useOrg';
import Link from 'next/link';
import { Plus, Clock, Activity } from 'lucide-react';

export default function WorkflowsPage() {
  const { currentOrg } = useOrg();
  const orgId = currentOrg?.id || '';

  const { data, loading, error } = useQuery(GET_WORKFLOWS, {
    variables: { orgId },
    skip: !orgId,
  });

  const workflows = (data as any)?.workflows || [];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-white">Workflows</h1>
          <p className="text-[#999] text-sm mt-2">Manage and monitor your automated AI agents.</p>
        </div>
        <Link href="/dashboard/workflows/new">
          <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all duration-200">
            <Plus className="w-4 h-4" />
            Create
          </button>
        </Link>
      </div>

      {loading ? (
        <div className="text-[#999] text-sm">Loading workflows...</div>
      ) : error ? (
        <div className="text-red-400 text-sm">Error loading workflows</div>
      ) : workflows.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-12 text-center flex flex-col items-center">
          <Activity className="w-10 h-10 text-[#999] mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No workflows found</h3>
          <p className="text-[#999] text-sm mb-6 max-w-md">You haven't created any AI workflows yet. Get started by building your first agent automation.</p>
          <Link href="/dashboard/workflows/new">
            <button className="px-6 py-2.5 rounded-full bg-white/[0.08] text-white ring-1 ring-white/[0.08] hover:bg-white/[0.12] transition-all duration-200">
              Create your first workflow
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((wf: any) => (
            <Link key={wf.id} href={`/dashboard/workflows/${wf.id}`}>
              <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6 hover:bg-white/[0.06] transition-all duration-200 cursor-pointer h-full flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-medium text-white truncate pr-4">{wf.name}</h3>
                  <div className={`px-2.5 py-1 text-xs rounded-full font-medium ${wf.is_active ? 'bg-green-500/10 text-green-400' : 'bg-white/[0.08] text-[#999]'}`}>
                    {wf.is_active ? 'Active' : 'Draft'}
                  </div>
                </div>
                <p className="text-[#999] text-sm line-clamp-2 mb-6 flex-grow">{wf.description || 'No description provided.'}</p>
                <div className="flex items-center justify-between text-xs text-[#999] pt-4 border-t border-white/[0.08]">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>{wf.workflow_steps?.length || 0} steps</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Updated {new Date(wf.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
