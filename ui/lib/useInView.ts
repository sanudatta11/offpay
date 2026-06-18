"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export function useInView(rootMargin = "200px"): [React.RefCallback<HTMLDivElement>, boolean] {
  const [isInView, setIsInView] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const elRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    return () => {
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [])

  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect()
      elRef.current = node
      if (!node) return

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsInView(true)
            observerRef.current?.disconnect()
          }
        },
        { rootMargin }
      )
      observerRef.current.observe(node)
    },
    [rootMargin]
  )

  return [ref, isInView]
}
