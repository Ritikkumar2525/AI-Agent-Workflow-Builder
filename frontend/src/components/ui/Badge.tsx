'use client';

import * as React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: 'gray' | 'green' | 'red' | 'blue' | 'amber' | 'violet' | 'cyan' | 'orange';
  variant?: 'solid' | 'subtle' | 'outline';
  pulse?: boolean;
}

export function getStatusColor(status: string): BadgeProps['color'] {
  const s = status.toLowerCase();
  if (s.includes('success') || s.includes('active') || s.includes('completed')) return 'green';
  if (s.includes('error') || s.includes('failed') || s.includes('danger')) return 'red';
  if (s.includes('warning') || s.includes('pending')) return 'amber';
  if (s.includes('info') || s.includes('processing')) return 'blue';
  return 'gray';
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className = '', color = 'gray', variant = 'subtle', pulse = false, children, ...props }, ref) => {
    const colorStyles = {
      solid: {
        gray: 'bg-white/[0.12] text-white',
        green: 'bg-green-500 text-black',
        red: 'bg-red-500 text-black',
        blue: 'bg-blue-500 text-black',
        amber: 'bg-amber-500 text-black',
        violet: 'bg-violet-500 text-white',
        cyan: 'bg-cyan-500 text-black',
        orange: 'bg-orange-500 text-black',
      },
      subtle: {
        gray: 'bg-white/[0.06] text-[#999999]',
        green: 'bg-green-500/10 text-green-400',
        red: 'bg-red-500/10 text-red-400',
        blue: 'bg-blue-500/10 text-blue-400',
        amber: 'bg-amber-500/10 text-amber-400',
        violet: 'bg-violet-500/10 text-violet-400',
        cyan: 'bg-cyan-500/10 text-cyan-400',
        orange: 'bg-orange-500/10 text-orange-400',
      },
      outline: {
        gray: 'bg-transparent ring-1 ring-inset ring-white/[0.12] text-[#999999]',
        green: 'bg-transparent ring-1 ring-inset ring-green-500/20 text-green-400',
        red: 'bg-transparent ring-1 ring-inset ring-red-500/20 text-red-400',
        blue: 'bg-transparent ring-1 ring-inset ring-blue-500/20 text-blue-400',
        amber: 'bg-transparent ring-1 ring-inset ring-amber-500/20 text-amber-400',
        violet: 'bg-transparent ring-1 ring-inset ring-violet-500/20 text-violet-400',
        cyan: 'bg-transparent ring-1 ring-inset ring-cyan-500/20 text-cyan-400',
        orange: 'bg-transparent ring-1 ring-inset ring-orange-500/20 text-orange-400',
      }
    };

    const pulseColors = {
      gray: 'bg-white/40',
      green: 'bg-green-500',
      red: 'bg-red-500',
      blue: 'bg-blue-500',
      amber: 'bg-amber-500',
      violet: 'bg-violet-500',
      cyan: 'bg-cyan-500',
      orange: 'bg-orange-500',
    };

    return (
      <div
        ref={ref}
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors duration-200 ${colorStyles[variant][color]} ${className}`}
        {...props}
      >
        {pulse && (
          <span className="relative flex h-2 w-2 mr-1.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColors[color]}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${pulseColors[color]}`}></span>
          </span>
        )}
        {children}
      </div>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };
