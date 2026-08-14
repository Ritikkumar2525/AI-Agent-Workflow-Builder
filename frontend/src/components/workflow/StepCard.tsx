'use client';

import React from 'react';
import {
  Brain,
  Globe,
  Database,
  Bell,
  GitBranch,
  ShieldCheck,
  Edit2,
  Trash2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

export type StepType = 
  | 'llm_call'
  | 'http_request'
  | 'db_write'
  | 'notify'
  | 'conditional_branch'
  | 'approval_gate';

export const stepIcons: Record<StepType, React.ElementType> = {
  llm_call: Brain,
  http_request: Globe,
  db_write: Database,
  notify: Bell,
  conditional_branch: GitBranch,
  approval_gate: ShieldCheck
};

interface StepCardProps {
  id: string;
  name: string;
  type: StepType;
  order: number;
  configSummary?: string;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  isFirst?: boolean;
  isLast?: boolean;
}

export function StepCard({
  id,
  name,
  type,
  order,
  configSummary,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast
}: StepCardProps) {
  const Icon = stepIcons[type] || Brain;

  return (
    <div className="group relative flex items-center gap-4 rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/[0.08] transition-all hover:ring-white/[0.15]">
      {/* Left side: Order & Icon */}
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white">
        <span className="text-sm font-medium">{order}</span>
      </div>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-white">
        <Icon className="h-5 w-5" />
      </div>

      {/* Middle: Info */}
      <div className="flex-1 min-w-0">
        <h3 className="truncate font-medium text-white tracking-[-0.02em]">{name}</h3>
        <div className="mt-1 flex items-center gap-2 text-sm text-[#999999]">
          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-white">
            {type}
          </span>
          {configSummary && (
            <span className="truncate">{configSummary}</span>
          )}
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <div className="flex flex-col gap-1 mr-2">
          <button
            onClick={() => onMoveUp?.(id)}
            disabled={isFirst}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#999999] transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-30"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            onClick={() => onMoveDown?.(id)}
            disabled={isLast}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#999999] transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-30"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={() => onEdit(id)}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors hover:bg-white/[0.12]"
        >
          <Edit2 className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDelete(id)}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/10 text-red-400 ring-1 ring-red-500/20 transition-colors hover:bg-red-500/20"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
