'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

export default function SubscribeForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');

    setTimeout(() => {
      setStatus('success');
      setEmail('');
    }, 1000);
  };

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 animate-in fade-in duration-300">
        <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
        <span className="text-xs font-bold">
          Đăng ký thành công! Cảm ơn bạn đã kết nối.
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center w-full">
      <input
        type="email"
        required
        aria-label="Email nhận bản tin"
        placeholder="Nhập email của bạn..."
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={status === 'loading'}
        className="w-full h-12 pl-4 pr-12 rounded-xl bg-white border border-[#c7dcf0] text-sm font-medium text-[#0b1f3a] placeholder-[#5b728a] focus:outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-cyan-500/15 transition-all shadow-2xs"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="absolute right-1.5 top-1.5 w-9 h-9 rounded-lg tc-btn-primary flex items-center justify-center text-white disabled:opacity-50 cursor-pointer"
        aria-label="Đăng ký nhận bản tin"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
