'use client';

import React from 'react';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'hover' | 'solid' | 'strong' | 'primary';
  className?: string;
}

export default function GlassCard({
  children,
  variant = 'default',
  className = '',
  ...props
}: GlassCardProps) {
  const baseClasses = 'rounded-3xl transition-all duration-300 relative overflow-hidden';
  
  const variantClasses = {
    default:
      'bg-white/65 backdrop-blur-md border border-white/80 shadow-[0_14px_34px_-8px_rgba(11,31,58,0.08)]',
    hover:
      'bg-white/65 backdrop-blur-md border border-white/80 shadow-[0_14px_34px_-8px_rgba(11,31,58,0.08)] hover:bg-white/88 hover:border-[#93c5fd] hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-8px_rgba(2,132,199,0.16)] cursor-pointer',
    solid:
      'bg-white/85 backdrop-blur-xl border border-white/90 shadow-[0_16px_40px_-10px_rgba(11,31,58,0.09)]',
    strong:
      'glass-strong',
    primary:
      'tc-brand-gradient text-white backdrop-blur-xl border border-white/30 shadow-xl shadow-[#0284c7]/25',
  };

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}
