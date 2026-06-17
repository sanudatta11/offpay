"use client"

import React, { useEffect, useState } from "react"

interface DecryptedTextProps {
  text: string
  speed?: number
  className?: string
}

export default function DecryptedText({ text, speed = 40, className = "" }: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState("")
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+{}:<>?"

  useEffect(() => {
    let iteration = 0
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let interval: any = null

    // Start with fully randomized text of same length
    setDisplayText(
      text
        .split("")
        .map((char) => (char === " " ? " " : chars[Math.floor(Math.random() * chars.length)]))
        .join("")
    )

    interval = setInterval(() => {
      setDisplayText(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " "
            if (index < iteration) {
              return text[index]
            }
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join("")
      )

      if (iteration >= text.length) {
        clearInterval(interval)
      }

      iteration += 1 / 3
    }, speed)

    return () => clearInterval(interval)
  }, [text, speed])

  return <span className={className}>{displayText}</span>
}
