'use client';

import React, { useState } from 'react';
import { useOrg } from '@/hooks/useOrg';
import { Save, Plus, Key } from 'lucide-react';

export default function SettingsPage() {
  const { currentOrg } = useOrg();
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-10">
        <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-white">Settings</h1>
        <p className="text-[#999] text-sm mt-2">Manage your organization and preferences.</p>
      </div>

      <div className="flex gap-8">
        <div className="w-64 shrink-0">
          <nav className="flex flex-col gap-1">
            <button onClick={() => setActiveTab('general')} className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'general' ? 'bg-white/[0.08] text-white' : 'text-[#999] hover:bg-white/[0.04] hover:text-white'}`}>
              General
            </button>
            <button onClick={() => setActiveTab('members')} className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'members' ? 'bg-white/[0.08] text-white' : 'text-[#999] hover:bg-white/[0.04] hover:text-white'}`}>
              Team Members
            </button>
            <button onClick={() => setActiveTab('apikeys')} className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'apikeys' ? 'bg-white/[0.08] text-white' : 'text-[#999] hover:bg-white/[0.04] hover:text-white'}`}>
              API Keys
            </button>
          </nav>
        </div>

        <div className="flex-1">
          {activeTab === 'general' && (
            <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-8">
              <h2 className="text-xl font-semibold text-white mb-6">Organization Profile</h2>
              <form className="space-y-6 max-w-xl">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#999]">Organization Name</label>
                  <input 
                    type="text" 
                    defaultValue={currentOrg?.name || ''}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white focus:ring-white/20 focus:outline-none transition-all"
                  />
                </div>
                <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all">
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Team Members</h2>
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] text-white ring-1 ring-white/[0.08] hover:bg-white/[0.12] text-sm transition-all">
                  <Plus className="w-4 h-4" />
                  Invite
                </button>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="text-[#999] border-b border-white/[0.08]">
                  <tr>
                    <th className="pb-3 font-medium">User</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08]">
                  <tr>
                    <td className="py-4 text-white">You</td>
                    <td className="py-4 text-[#999]">Admin</td>
                    <td className="py-4 text-right text-[#999]">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'apikeys' && (
            <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">API Keys</h2>
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black font-medium text-sm hover:opacity-90 transition-all">
                  <Key className="w-4 h-4" />
                  Create Key
                </button>
              </div>
              <p className="text-[#999] text-sm mb-6">Manage API keys for integrating workflows with external services.</p>
              
              <div className="p-6 rounded-xl border border-dashed border-white/[0.2] text-center text-[#999] text-sm">
                No API keys generated yet.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
