'use client';

import React from 'react';
import { stepIcons, StepType } from './StepCard';

interface StepTypeOption {
  type: StepType;
  name: string;
  description: string;
}

const STEP_TYPES: StepTypeOption[] = [
  {
    type: 'llm_call',
    name: 'LLM Call',
    description: 'Execute a prompt using an AI model.'
  },
  {
    type: 'http_request',
    name: 'HTTP Request',
    description: 'Make an API call to an external service.'
  },
  {
    type: 'db_write',
    name: 'Database Write',
    description: 'Insert or update records in the database.'
  },
  {
    type: 'notify',
    name: 'Notification',
    description: 'Send a message via Slack, Email, etc.'
  },
  {
    type: 'conditional_branch',
    name: 'Conditional Branch',
    description: 'Branch workflow execution based on rules.'
  },
  {
    type: 'approval_gate',
    name: 'Approval Gate',
    description: 'Pause execution until manually approved.'
  }
];

interface StepTypeSelectorProps {
  selectedType?: StepType;
  onSelect: (type: StepType) => void;
}

export function StepTypeSelector({ selectedType, onSelect }: StepTypeSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {STEP_TYPES.map((step) => {
        const Icon = stepIcons[step.type];
        const isSelected = selectedType === step.type;

        return (
          <div
            key={step.type}
            onClick={() => onSelect(step.type)}
            className={`cursor-pointer rounded-xl p-4 transition-all ${
              isSelected
                ? 'bg-white/[0.06] ring-1 ring-white/30'
                : 'bg-white/[0.04] ring-1 ring-white/[0.08] hover:ring-white/[0.15]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-white">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium tracking-[-0.02em] text-white">{step.name}</h4>
                <p className="text-sm text-[#999999]">{step.description}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
