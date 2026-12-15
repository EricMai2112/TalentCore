'use client'

import React, { forwardRef } from 'react'

export interface GlassInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  required?: boolean
  icon?: React.ReactNode
  rightElement?: React.ReactNode
  error?: string
  helperText?: string
  size?: 'sm' | 'md' | 'lg'
}

const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      label,
      required,
      icon,
      rightElement,
      error,
      helperText,
      size = 'md',
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'py-2 text-xs rounded-xl',
      md: 'py-2.5 sm:py-3 text-xs sm:text-sm rounded-2xl',
      lg: 'py-3 sm:py-3.5 text-sm rounded-2xl',
    }

    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label className="text-xs font-bold text-[#1e3a5f] uppercase tracking-wider block">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 z-10 text-[#0052cc] pointer-events-none flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            disabled={disabled}
            className={`w-full ${icon ? 'pl-11' : 'px-4'} ${
              rightElement ? 'pr-11' : 'pr-4'
            } ${sizeClasses[size]} bg-white/85 backdrop-blur-md border ${
              error
                ? 'border-rose-400 ring-4 ring-rose-500/10 focus:border-rose-500'
                : 'border-[#dce8f5] hover:bg-white hover:border-[#0284c7]/60 focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/15 focus:bg-white'
            } font-semibold text-[#0b1f3a] placeholder:text-[#5b728a]/70 placeholder:font-normal outline-none transition-all shadow-2xs ${
              disabled
                ? 'bg-[#f2f7fc] text-[#5b728a] border-[#dce8f5] cursor-not-allowed opacity-75'
                : ''
            } ${className}`}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-3.5 z-10 flex items-center justify-center shrink-0">
              {rightElement}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-[11px] font-bold text-rose-600 mt-1">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] font-medium text-[#5b728a] mt-1">{helperText}</p>
        ) : null}
      </div>
    )
  }
)

GlassInput.displayName = 'GlassInput'

export default GlassInput
