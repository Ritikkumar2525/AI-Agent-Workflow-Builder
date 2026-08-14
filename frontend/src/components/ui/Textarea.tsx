'use client';

import * as React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', label, error, helperText, id, ...props }, ref) => {
    const textareaId = id || React.useId();
    
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={textareaId} className="text-sm text-[#999999] font-medium">
            {label}
          </label>
        )}
        <div className="relative">
          <textarea
            id={textareaId}
            ref={ref}
            className={`w-full rounded-xl bg-white/[0.04] ring-1 ring-inset ${
              error ? 'ring-red-500 focus:ring-red-500' : 'ring-white/[0.08] focus:ring-white/20'
            } text-white placeholder:text-white/30 p-4 text-sm outline-none transition-all duration-200 resize-y min-h-[100px] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-sm text-red-400 mt-0.5">{error}</p>}
        {helperText && !error && <p className="text-sm text-[#999999] mt-0.5">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
