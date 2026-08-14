'use client';

import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { useOrg } from '@/hooks/useOrg';
import { Plus, ArrowLeft, Settings, Save, Trash2, Cpu, UserCheck, Globe } from 'lucide-react';
import Link from 'next/link';

const STEP_TYPES = [
  { id: 'llm_call', label: 'LLM Prompt', icon: Cpu, desc: 'Generate text using AI' },
  { id: 'approval_gate', label: 'Human Approval', icon: UserCheck, desc: 'Pause workflow for a human to review' },
  { id: 'http_request', label: 'HTTP Request', icon: Globe, desc: 'Make an external API call' }
];

import { CREATE_WORKFLOW, SAVE_WORKFLOW_STEPS } from '@/lib/graphql/mutations';

export default function NewWorkflowPage() {
  const router = useRouter();
  const { currentOrg } = useOrg();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<any[]>([]);
  const [showStepSelector, setShowStepSelector] = useState(false);

  const [createWorkflow] = useMutation(CREATE_WORKFLOW);
  const [saveWorkflowSteps] = useMutation(SAVE_WORKFLOW_STEPS);

  const handleSave = async () => {
    try {
      const res = await createWorkflow({
        variables: {
          orgId: currentOrg?.id,
          name,
          description,
        }
      });
      const workflowId = (res.data as any)?.insert_workflows_one?.id;
      
      if (steps.length > 0) {
        await saveWorkflowSteps({
          variables: {
            workflowId,
            steps: steps.map((s, i) => ({ 
              workflow_id: workflowId,
              step_order: i,
              step_type: s.type,
              name: `Step ${i + 1}`,
              config: s.config
            }))
          }
        });
      }
      
      router.push(`/dashboard/workflows/${workflowId}`);
    } catch (err) {
      console.error('Failed to create workflow', err);
    }
  };

  const addStep = (type: string) => {
    setSteps([...steps, { type, config: {} }]);
    setShowStepSelector(false);
  };

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const updateStepConfig = (index: number, key: string, value: any) => {
    const newSteps = [...steps];
    newSteps[index].config = { ...newSteps[index].config, [key]: value };
    setSteps(newSteps);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/workflows" className="p-2 rounded-full hover:bg-white/[0.08] text-[#999] hover:text-white transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Create Workflow</h1>
        </div>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all duration-200"
        >
          <Save className="w-4 h-4" />
          Save Workflow
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
            <h2 className="text-lg font-medium text-white mb-4">Workflow Details</h2>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#999]">Name</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white placeholder:text-white/40 focus:ring-white/20 focus:outline-none transition-all"
                  placeholder="e.g. Lead Qualification Agent"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#999]">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white placeholder:text-white/40 focus:ring-white/20 focus:outline-none transition-all min-h-[100px]"
                  placeholder="What does this workflow do?"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6 relative">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-white">Steps</h2>
              <div className="relative">
                <button 
                  onClick={() => setShowStepSelector(!showStepSelector)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.08] text-white ring-1 ring-white/[0.08] hover:bg-white/[0.12] text-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Step
                </button>
                {showStepSelector && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowStepSelector(false)} />
                    <div className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-[#111] ring-1 ring-white/[0.08] shadow-2xl p-2 z-20 animate-fade-in origin-top-right">
                      {STEP_TYPES.map(type => {
                        const Icon = type.icon;
                        return (
                          <button
                            key={type.id}
                            onClick={() => addStep(type.id)}
                            className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-white/[0.06] text-left transition-colors"
                          >
                            <div className="mt-0.5 p-1.5 rounded bg-white/[0.08]">
                              <Icon className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white">{type.label}</div>
                              <div className="text-xs text-[#999] mt-0.5 leading-relaxed">{type.desc}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
            
            <div className="space-y-4">
              {steps.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-white/[0.1] rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-3">
                    <Plus className="w-6 h-6 text-[#999]" />
                  </div>
                  <div className="text-sm font-medium text-white mb-1">No steps added yet</div>
                  <div className="text-xs text-[#999]">Click 'Add Step' to build your AI workflow.</div>
                </div>
              ) : (
                steps.map((step, idx) => {
                  const stepMeta = STEP_TYPES.find(t => t.id === step.type);
                  const Icon = stepMeta?.icon || Settings;
                  
                  return (
                    <div key={idx} className="p-5 rounded-xl bg-[#0a0a0a] ring-1 ring-white/[0.08] hover:ring-white/[0.12] transition-colors relative group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-white/[0.04] ring-1 ring-white/[0.08] flex items-center justify-center text-white">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-white flex items-center gap-2">
                              Step {idx + 1} 
                              <span className="text-[#666] text-xs font-normal px-2 py-0.5 rounded bg-white/[0.04] ring-1 ring-white/[0.04]">
                                {stepMeta?.label}
                              </span>
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeStep(idx)}
                          className="text-[#666] hover:text-red-400 p-2 rounded-lg hover:bg-white/[0.04] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="pl-11 pr-2">
                        <div className="space-y-3">
                          <label className="text-xs font-medium text-[#999] flex items-center justify-between">
                            Raw JSON Configuration
                            <span className="text-[#666] font-normal">Edit step parameters</span>
                          </label>
                          <textarea 
                            value={typeof step.config === 'string' ? step.config : JSON.stringify(step.config, null, 2)}
                            onChange={(e) => {
                              const newSteps = [...steps];
                              try {
                                newSteps[idx].config = JSON.parse(e.target.value);
                              } catch {
                                // If it's not valid JSON yet, just store the string temporarily
                                newSteps[idx].config = e.target.value;
                              }
                              setSteps(newSteps);
                            }}
                            placeholder={'{\n  "key": "value"\n}'}
                            className="w-full bg-[#111] ring-1 ring-white/[0.08] rounded-lg px-3 py-2 font-mono text-xs text-white placeholder-[#666] min-h-[120px] focus:outline-none focus:ring-white/20 transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-white" />
              <h2 className="text-lg font-medium text-white">Trigger Configuration</h2>
            </div>
            <p className="text-[#999] text-sm mb-4">How should this workflow start?</p>
            <select className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white focus:ring-white/20 focus:outline-none transition-all appearance-none cursor-pointer">
              <option value="MANUAL" className="bg-black text-white">Manual Run</option>
              <option value="WEBHOOK" className="bg-black text-white">Webhook</option>
              <option value="SCHEDULE" className="bg-black text-white">Schedule (Cron)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
