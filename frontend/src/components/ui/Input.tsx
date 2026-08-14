'use client';

import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, leftIcon, helperText, id, ...props }, ref) => {
    const inputId = id || React.useId();
    
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm text-[#999999] font-medium">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999] pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full rounded-xl bg-white/[0.04] ring-1 ring-inset ${
              error ? 'ring-red-500 focus:ring-red-500' : 'ring-white/[0.08] focus:ring-white/20'
            } text-white placeholder:text-white/30 px-4 h-11 text-sm outline-none transition-all duration-200 ${
              leftIcon ? 'pl-10' : ''
            } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-sm text-red-400 mt-0.5">{error}</p>}
        {helperText && !error && <p className="text-sm text-[#999999] mt-0.5">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
