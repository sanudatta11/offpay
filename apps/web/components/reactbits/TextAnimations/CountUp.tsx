"use client"

import { useEffect, useRef } from "react"
import { useInView, useMotionValue, useSpring } from "framer-motion"

interface CountUpProps {
  to: number
  from?: number
  duration?: number // duration in seconds
  delay?: number // delay in seconds
  className?: string
}

export default function CountUp({
  to,
  from = 0,
  duration = 2,
  delay = 0,
  className = ""
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionValue = useMotionValue(from)
  
  // Spring settings to control the animation feel
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 60,
  })
  
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        motionValue.set(to)
      }, delay * 1000)
      return () => clearTimeout(timer)
    }
  }, [isInView, to, delay, motionValue])

  useEffect(() => {
    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = Math.floor(latest).toLocaleString()
      }
    })
  }, [springValue])

  return (
    <span ref={ref} className={className}>
      {from}
    </span>
  )
}
