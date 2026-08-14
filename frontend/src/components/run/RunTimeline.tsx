'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle, Clock, AlertCircle, ShieldCheck } from 'lucide-react';
import { StepStatus } from './StepStatus';
import { StepType, stepIcons } from '../workflow/StepCard';

export interface TimelineStep {
  id: string;
  step_id: string;
  step_type: string;
  name: string;
  status: string;
  duration_ms?: number;
  output?: any;
  input?: any;
  error_message?: string;
  attempt_count?: number;
  approved_by?: string;
  approved_at?: string;
  config?: any;
}

interface RunTimelineProps {
  stepRuns: TimelineStep[];
  onApproveStep?: (stepRunId: string) => void;
  onRejectStep?: (stepRunId: string) => void;
}

export function RunTimeline({ stepRuns, onApproveStep, onRejectStep }: RunTimelineProps) {
  return (
    <div className="relative pl-6">
      {/* Vertical line */}
      <div className="absolute bottom-6 left-6 top-6 w-px bg-white/[0.08]" />

      <div className="space-y-8">
        {stepRuns.map((step, index) => (
          <TimelineNode
            key={step.id}
            step={step}
            onApproveStep={onApproveStep}
            onRejectStep={onRejectStep}
            isLast={index === stepRuns.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

function TimelineNode({ 
  step, 
  onApproveStep, 
  onRejectStep,
  isLast 
}: { 
  step: TimelineStep; 
  onApproveStep?: (id: string) => void;
  onRejectStep?: (id: string) => void;
  isLast: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  
  const Icon = stepIcons[step.step_type as StepType] || CheckCircle;

  return (
    <div className="relative">
      {/* Node indicator */}
      <div className="absolute -left-[1.375rem] top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black ring-2 ring-white/[0.08]">
        <Icon className="h-3 w-3 text-white" />
      </div>

      <div className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/[0.08]">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-medium tracking-[-0.02em] text-white">{step.name}</h3>
            <div className="mt-2 flex items-center gap-3">
              <StepStatus status={step.status} />
              {step.duration_ms !== undefined && (
                <div className="flex items-center gap-1 text-sm text-[#999999]">
                  <Clock className="h-3 w-3" />
                  <span>{step.duration_ms}ms</span>
                </div>
              )}
            </div>
          </div>

          {(step.output || step.input || step.error_message) && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors hover:bg-white/[0.12]"
            >
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          )}
        </div>

        {step.status === 'awaiting_approval' && onApproveStep && onRejectStep && (
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-amber-500/5 p-4 ring-1 ring-amber-500/20">
            <ShieldCheck className="h-5 w-5 text-amber-500" />
            <div className="flex-1">
              <p className="text-sm text-white">This step requires manual approval.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onRejectStep(step.id)}
                className="rounded-full bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 ring-1 ring-red-500/20 transition-colors hover:bg-red-500/20"
              >
                Reject
              </button>
              <button
                onClick={() => onApproveStep(step.id)}
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90"
              >
                Approve
              </button>
            </div>
          </div>
        )}

        {step.error_message && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-400 ring-1 ring-red-500/20">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="break-words">{step.error_message}</p>
          </div>
        )}

        {expanded && (
          <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4">
            {step.input && (
              <div>
                <h4 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#999999]">Input</h4>
                <pre className="overflow-x-auto rounded-xl bg-black p-4 text-sm text-white ring-1 ring-white/[0.08]">
                  <code>{JSON.stringify(step.input, null, 2)}</code>
                </pre>
              </div>
            )}
            {step.output && (
              <div>
                <h4 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#999999]">Output</h4>
                <pre className="overflow-x-auto rounded-xl bg-black p-4 text-sm text-white ring-1 ring-white/[0.08]">
                  <code>{JSON.stringify(step.output, null, 2)}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
