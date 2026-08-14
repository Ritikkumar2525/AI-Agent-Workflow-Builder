'use client';

import React from 'react';
import { useOrg } from '@/hooks/useOrg';

export function QuotaIndicator() {
  const { currentOrg } = useOrg();
  
  const used = currentOrg?.quota_used ?? 0;
  const limit = currentOrg?.quota_limit ?? 1000;
  const percentage = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  
  return (
    <div className="hidden sm:flex items-center space-x-3 px-3 py-1.5 rounded-full ring-1 ring-white/[0.08] bg-white/[0.02]">
      <div className="flex items-center space-x-2">
        <div className="w-16 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
          <div 
            className="h-full bg-white transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      <div className="text-xs font-medium text-[#999]">
        <span className="text-white">{used.toLocaleString()}</span> / {limit.toLocaleString()}
      </div>
    </div>
  );
}
