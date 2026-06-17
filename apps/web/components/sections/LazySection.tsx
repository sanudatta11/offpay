"use client"

import { useInView } from "@/lib/useInView"
import type { ReactNode } from "react"

export default function LazySection({
  children,
  className = "",
  fallback = <div className="w-full h-48 bg-white/5 rounded-xl animate-pulse" />,
  rootMargin = "200px",
}: {
  children: ReactNode
  className?: string
  fallback?: ReactNode
  rootMargin?: string
}) {
  const [ref, isInView] = useInView(rootMargin)

  return (
    <div ref={ref} className={className}>
      {isInView ? children : fallback}
    </div>
  )
}
