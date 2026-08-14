'use client';

import React from 'react';
import { useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { ShieldCheck, Loader2 } from 'lucide-react';

const APPROVE_STEP = gql`
  mutation ApproveStep($stepRunId: ID!, $approved: Boolean!) {
    approveStep(stepRunId: $stepRunId, approved: $approved) {
      id
      status
    }
  }
`;

interface ApprovalGateUIProps {
  stepRunId: string;
  message?: string;
  requiredRole?: string;
  onResolved?: () => void;
}

export function ApprovalGateUI({ stepRunId, message, requiredRole, onResolved }: ApprovalGateUIProps) {
  const [approveStep, { loading }] = useMutation(APPROVE_STEP, {
    onCompleted: () => {
      onResolved?.();
    }
  });

  const handleAction = async (approved: boolean) => {
    await approveStep({
      variables: {
        stepRunId,
        approved
      }
    });
  };

  return (
    <div className="rounded-2xl bg-amber-500/5 p-5 ring-1 ring-amber-500/20">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
          <ShieldCheck className="h-5 w-5" />
        </div>
        
        <div className="flex-1">
          <h3 className="font-medium tracking-[-0.02em] text-amber-500">Manual Approval Required</h3>
          <p className="mt-1 text-sm text-white">
            {message || 'This step requires manual approval to proceed.'}
          </p>
          {requiredRole && (
            <p className="mt-2 text-xs text-[#999999]">
              Required role: <span className="font-medium text-white">{requiredRole}</span>
            </p>
          )}

          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={() => handleAction(false)}
              disabled={loading}
              className="rounded-full bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 ring-1 ring-red-500/20 transition-colors hover:bg-red-500/20 disabled:opacity-50"
            >
              Reject
            </button>
            <button
              onClick={() => handleAction(true)}
              disabled={loading}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Approve & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
