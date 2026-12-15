'use client';

import React from 'react';

export interface GlassBadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'violet' | 'cyan' | 'teal' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

export default function GlassBadge({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
}: GlassBadgeProps) {
  const baseClasses =
    'inline-flex items-center font-bold rounded-full backdrop-blur-xs transition-all border whitespace-nowrap';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-[11px]',
  };

  const variantClasses = {
    primary: 'bg-[#0052cc]/10 text-[#0052cc] border-[#0052cc]/25',
    secondary: 'bg-white/70 text-[#1e3a5f] border-[#dce8f5]',
    accent: 'bg-[#7c3aed]/12 text-[#7c3aed] border-[#7c3aed]/25',
    violet: 'bg-[#7c3aed]/12 text-[#7c3aed] border-[#7c3aed]/25',
    cyan: 'bg-[#06b6d4]/15 text-[#0e7490] border-[#06b6d4]/30',
    teal: 'bg-[#14b8a6]/15 text-[#0f766e] border-[#14b8a6]/30',
    success: 'bg-[#10b981]/15 text-[#047857] border-[#10b981]/30',
    warning: 'bg-[#f59e0b]/15 text-[#b45309] border-[#f59e0b]/30',
    danger: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
    info: 'bg-[#0052cc]/10 text-[#0052cc] border-[#0052cc]/25',
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
