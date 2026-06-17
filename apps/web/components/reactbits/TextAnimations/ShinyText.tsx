"use client"

import React from "react"

interface ShinyTextProps {
  text: string
  disabled?: boolean
  speed?: number
  className?: string
}

export default function ShinyText({
  text,
  disabled = false,
  speed = 5,
  className = "",
}: ShinyTextProps) {
  const animationDuration = `${speed}s`

  return (
    <span
      className={`inline-block ${
        disabled ? "" : "animate-shiny"
      } text-transparent bg-clip-text bg-[length:200%_100%] ${className}`}
      style={{
        animationDuration: disabled ? undefined : animationDuration,
        backgroundImage: "linear-gradient(120deg, rgba(255, 255, 255, 0.1) 35%, rgba(255, 255, 255, 0.9) 50%, rgba(255, 255, 255, 0.1) 65%)",
        WebkitBackgroundClip: "text",
      }}
    >
      {text}
    </span>
  )
}
