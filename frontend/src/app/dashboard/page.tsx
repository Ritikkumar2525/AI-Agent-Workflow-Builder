'use client';

import React from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_WORKFLOWS, GET_CURRENT_USER_ORGS } from '@/lib/graphql/queries';
import { useAuth } from '@/hooks/useAuth';
import { useOrg } from '@/hooks/useOrg';
import { Activity, Play, Zap, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const { currentOrg } = useOrg();
  const orgId = currentOrg?.id || '';

  const { data: workflowsData } = useQuery(GET_WORKFLOWS, {
    variables: { orgId },
    skip: !orgId,
  });

  const { data: orgsData } = useQuery(GET_CURRENT_USER_ORGS);

  const workflows = (workflowsData as any)?.workflows || [];
  const activeWorkflowsCount = workflows.length;
  const recentRunsCount = 12; // Mock stat

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-10">
        <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-white">
          Welcome back, {user?.displayName || 'User'}
        </h1>
        <p className="text-[#999] text-sm mt-2">Here's an overview of your AI workflows.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
          <div className="flex items-center gap-3 mb-4 text-[#999]">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-medium">Active Workflows</span>
          </div>
          <div className="text-3xl font-semibold text-white">{activeWorkflowsCount}</div>
        </div>
        
        <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
          <div className="flex items-center gap-3 mb-4 text-[#999]">
            <Play className="w-5 h-5" />
            <span className="text-sm font-medium">Recent Runs (7d)</span>
          </div>
          <div className="text-3xl font-semibold text-white">{recentRunsCount}</div>
        </div>
        
        <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
          <div className="flex items-center gap-3 mb-4 text-[#999]">
            <Activity className="w-5 h-5" />
            <span className="text-sm font-medium">Success Rate</span>
          </div>
          <div className="text-3xl font-semibold text-white">98.5%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold text-white">Recent Runs</h2>
          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] overflow-hidden">
            <div className="p-6 text-center text-[#999]">
              <p>No recent runs to display.</p>
              <Link href="/dashboard/workflows/new">
                <button className="mt-4 px-6 py-2 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all duration-200">
                  Create a workflow
                </button>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6 flex flex-col gap-4">
            <Link href="/dashboard/workflows/new" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-200">
              <span className="text-white font-medium">New Workflow</span>
              <ArrowRight className="w-4 h-4 text-[#999]" />
            </Link>
            <Link href="/dashboard/settings" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-200">
              <span className="text-white font-medium">Manage API Keys</span>
              <ArrowRight className="w-4 h-4 text-[#999]" />
            </Link>
            <Link href="/dashboard/settings?tab=members" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-200">
              <span className="text-white font-medium">Invite Team Members</span>
              <ArrowRight className="w-4 h-4 text-[#999]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
