'use client'

import { useState, useEffect } from 'react'
import { Sun, CloudSun, Moon, Smile, Hand } from 'lucide-react'
import { useAuth } from '@/src/providers/AuthProvider'
import { USER_ROLE_LABEL } from '@/src/features/users/types/user.types'

export default function TopbarGreeting() {
  const { user } = useAuth()
  const [timeGreeting, setTimeGreeting] = useState<{ text: string; icon: React.ReactNode }>({
    text: 'buổi sáng',
    icon: <Sun size={16} className="text-amber-500 shrink-0" />
  })

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 12) {
      setTimeGreeting({
        text: 'buổi sáng',
        icon: <Sun size={16} className="text-amber-500 shrink-0" />
      })
    } else if (hour >= 12 && hour < 18) {
      setTimeGreeting({
        text: 'buổi chiều',
        icon: <CloudSun size={16} className="text-amber-500 shrink-0" />
      })
    } else {
      setTimeGreeting({
        text: 'buổi tối',
        icon: <Moon size={16} className="text-[#0052cc] shrink-0" />
      })
    }
  }, [])

  const roleName = user?.role ? USER_ROLE_LABEL[user.role] : 'Người dùng'

  return (
    <div className="hidden sm:flex flex-col justify-center px-3.5 py-2 bg-white/60 backdrop-blur-md border border-white/75 rounded-2xl shadow-2xs transition-all">
      <div className="flex items-center gap-1.5">
        {timeGreeting.icon}
        <p className="text-xs sm:text-sm font-bold text-[#0b1f3a] leading-snug">
          Chào {timeGreeting.text},{' '}
          <span className="tc-text-gradient font-extrabold">
            {roleName}
          </span>
        </p>
      </div>
      <div className="flex items-center gap-1 mt-0.5">
        <Smile size={12} className="text-[#0284c7] shrink-0" />
        <p className="text-[11px] font-medium text-[#3b526b]">Chúc bạn một ngày làm việc hiệu quả!</p>
      </div>
    </div>
  )
}
