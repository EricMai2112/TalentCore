'use client'

import React, { createContext, useContext, useState, useMemo, useCallback } from 'react'

interface SidebarContextType {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void
  collapse: () => void
  expand: () => void
  toggle: () => void
  isMobileOpen: boolean
  openMobile: () => void
  closeMobile: () => void
  toggleMobile: () => void
}

const SidebarContext = createContext<SidebarContextType>({
  isCollapsed: false,
  setIsCollapsed: () => {},
  collapse: () => {},
  expand: () => {},
  toggle: () => {},
  isMobileOpen: false,
  openMobile: () => {},
  closeMobile: () => {},
  toggleMobile: () => {},
})

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const collapse = useCallback(() => setIsCollapsed(true), [])
  const expand = useCallback(() => setIsCollapsed(false), [])
  const toggle = useCallback(() => setIsCollapsed((prev) => !prev), [])

  const openMobile = useCallback(() => setIsMobileOpen(true), [])
  const closeMobile = useCallback(() => setIsMobileOpen(false), [])
  const toggleMobile = useCallback(() => setIsMobileOpen((prev) => !prev), [])

  const value = useMemo(
    () => ({
      isCollapsed,
      setIsCollapsed,
      collapse,
      expand,
      toggle,
      isMobileOpen,
      openMobile,
      closeMobile,
      toggleMobile,
    }),
    [isCollapsed, collapse, expand, toggle, isMobileOpen, openMobile, closeMobile, toggleMobile]
  )

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  )
}

export const useSidebar = () => useContext(SidebarContext)
