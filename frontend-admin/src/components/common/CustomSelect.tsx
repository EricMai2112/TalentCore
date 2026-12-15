'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Lock, Check } from 'lucide-react'

export interface CustomSelectOption {
  value: string
  label: string
  subLabel?: string
}

interface CustomSelectProps {
  label?: string
  required?: boolean
  error?: string
  helperText?: string
  value: string
  onChange: (value: string) => void
  options: CustomSelectOption[]
  placeholder?: string
  disabled?: boolean
  isLocked?: boolean
  icon?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  align?: 'left' | 'right'
  centerText?: boolean
  className?: string
}

export default function CustomSelect({
  label,
  required,
  error,
  helperText,
  value,
  onChange,
  options,
  placeholder = 'Chọn...',
  disabled = false,
  isLocked = false,
  icon,
  size = 'lg',
  align = 'left',
  centerText = false,
  className = ''
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({
    position: 'fixed',
    zIndex: 99999,
    visibility: 'hidden'
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const updatePosition = () => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const dropdownHeight = dropdownRef.current ? dropdownRef.current.offsetHeight : 240
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const placeAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow

    const style: React.CSSProperties = {
      position: 'fixed',
      left: align === 'right' ? 'auto' : `${rect.left}px`,
      right: align === 'right' ? `${window.innerWidth - rect.right}px` : 'auto',
      minWidth: `${Math.max(rect.width, 180)}px`,
      maxWidth: 'calc(100vw - 32px)',
      zIndex: 99999,
      visibility: 'visible'
    }

    if (placeAbove) {
      style.bottom = `${window.innerHeight - rect.top + 6}px`
      style.top = 'auto'
    } else {
      style.top = `${rect.bottom + 6}px`
      style.bottom = 'auto'
    }

    setMenuStyle(style)
  }

  const handleToggle = () => {
    if (disabled || isLocked) return
    if (!isOpen) {
      updatePosition()
    }
    setIsOpen((prev) => !prev)
  }

  // Single unified effect for positioning, outside click, and keyboard handling
  useEffect(() => {
    if (!isOpen) return

    updatePosition()
    const timer = requestAnimationFrame(updatePosition)

    const handleScrollOrResize = (e: Event) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) {
        return
      }
      updatePosition()
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      const isInsideButton = buttonRef.current && buttonRef.current.contains(target)
      const isInsideDropdown = dropdownRef.current && dropdownRef.current.contains(target)

      if (!isInsideButton && !isInsideDropdown) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('resize', handleScrollOrResize)
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      window.removeEventListener('resize', handleScrollOrResize)
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, align])

  const selectedOption = options.find((opt) => opt.value === value)
  const displayLabel = selectedOption ? selectedOption.label : placeholder

  const sizeClasses = {
    sm: 'px-3 py-1.5 rounded-xl text-xs font-semibold',
    md: 'px-3.5 py-2 rounded-xl text-xs font-semibold',
    lg: 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold'
  }

  const dropdownMenu = isOpen && !disabled && !isLocked && (
    <div
      ref={dropdownRef}
      style={menuStyle}
      className="fixed z-[99999] bg-white/95 backdrop-blur-xl border border-[#dce8f5] rounded-2xl shadow-xl shadow-[#0284c7]/10 p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 max-h-60 overflow-y-auto"
    >
      {options.length === 0 ? (
        <div className="p-3 text-center text-xs text-[#5b728a] font-medium">
          Không có lựa chọn nào.
        </div>
      ) : (
        options.map((opt) => {
          const isSelected = opt.value === value
          return (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value)
                setIsOpen(false)
              }}
              className={`p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-between ${
                isSelected
                  ? 'bg-[#0052cc]/10 text-[#0052cc] font-bold'
                  : 'hover:bg-sky-50/80 text-[#0b1f3a]'
              }`}
            >
              <div className="min-w-0 pr-2">
                <span className="block truncate">{opt.label}</span>
                {opt.subLabel && (
                  <span className="text-[11px] text-[#5b728a] font-medium block truncate mt-0.5">
                    {opt.subLabel}
                  </span>
                )}
              </div>
              {isSelected && <Check size={16} className="text-[#0052cc] shrink-0" />}
            </div>
          )
        })
      )}
    </div>
  )

  return (
    <div
      className={`space-y-1.5 relative ${
        className ? className : size === 'sm' ? 'w-full sm:w-44 min-w-[160px]' : 'w-full'
      } ${size === 'sm' && className.includes('w-auto') ? 'min-w-[170px]' : ''}`}
      ref={containerRef}
    >
      {label && (
        <label className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Trigger Button */}
        <button
          ref={buttonRef}
          type="button"
          disabled={disabled || isLocked}
          onClick={handleToggle}
          className={`w-full flex items-center justify-between gap-2 ${sizeClasses[size]} transition-all border shadow-2xs outline-none ${
            centerText ? 'text-center' : 'text-left'
          } ${
            disabled || isLocked
              ? 'bg-slate-100/70 text-slate-400 border-slate-200/80 cursor-not-allowed opacity-75'
              : isOpen
                ? 'bg-white text-[#0b1f3a] border-[#0284c7] ring-4 ring-sky-500/15 shadow-sm'
                : 'bg-white/85 backdrop-blur-md text-[#0b1f3a] border-[#dce8f5] hover:bg-white hover:border-[#0284c7]/60 focus:bg-white'
          } ${error ? 'border-rose-400 ring-4 ring-rose-500/10' : ''} cursor-pointer`}
        >
          <div
            className={`flex items-center gap-2 min-w-0 flex-1 overflow-hidden ${
              centerText ? 'justify-center' : ''
            }`}
          >
            {icon && <span className="text-[#0052cc] shrink-0">{icon}</span>}
            <span
              className={`block truncate ${centerText ? 'w-full text-center' : ''} ${
                !selectedOption && placeholder ? 'text-slate-400 font-medium' : 'text-[#0b1f3a]'
              }`}
            >
              {displayLabel}
            </span>
          </div>

          <div className="shrink-0 ml-1">
            {disabled || isLocked ? (
              <Lock size={16} className="text-slate-400" />
            ) : (
              <ChevronDown
                size={18}
                className={`text-[#0052cc] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            )}
          </div>
        </button>
      </div>

      {error ? (
        <p className="text-[11px] font-bold text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] font-medium text-slate-400">{helperText}</p>
      ) : null}

      {mounted && dropdownMenu && createPortal(dropdownMenu, document.body)}
    </div>
  )
}
