"use client"

import Aurora from "@/components/reactbits/Backgrounds/Aurora"

export default function AuroraBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen">
      <Aurora colorStops={["#C5F542", "#8AAB2C", "#000000"]} amplitude={1.0} blend={0.5} />
    </div>
  )
}
