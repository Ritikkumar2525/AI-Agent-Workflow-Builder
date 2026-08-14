'use client';

import React from 'react';

export interface StepStatusProps {
  status: string;
}

export function StepStatus({ status }: StepStatusProps) {
  let colorClass = 'bg-gray-500/20 text-gray-400';
  let dotClass = 'bg-gray-400';
  let isPulsing = false;
  let label = status.replace('_', ' ');

  switch (status.toLowerCase()) {
    case 'completed':
    case 'success':
      colorClass = 'bg-green-500/10 text-green-400 ring-1 ring-green-500/20';
      dotClass = 'bg-green-400';
      break;
    case 'running':
    case 'in_progress':
      colorClass = 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20';
      dotClass = 'bg-blue-400';
      isPulsing = true;
      break;
    case 'failed':
    case 'error':
      colorClass = 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20';
      dotClass = 'bg-red-400';
      break;
    case 'awaiting_approval':
    case 'paused':
      colorClass = 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20';
      dotClass = 'bg-amber-400';
      isPulsing = true;
      break;
    case 'pending':
    default:
      colorClass = 'bg-white/[0.06] text-[#999999] ring-1 ring-white/[0.08]';
      dotClass = 'bg-[#999999]';
      break;
  }

  return (
    <div className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${colorClass}`}>
      <span className="relative flex h-1.5 w-1.5">
        {isPulsing && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${dotClass}`} />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotClass}`} />
      </span>
      {label}
    </div>
  );
}
