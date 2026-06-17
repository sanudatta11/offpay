"use client"

import dynamic from "next/dynamic"
import { bankLogos } from "@/lib/constants"

const LogoLoop = dynamic(() => import("@/components/reactbits/Components/LogoLoop"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-12 bg-white/5 rounded-xl animate-pulse" />
  ),
})

export default function LogoLoopSection() {
  return (
    <section className="relative z-10 border-y border-white/5 bg-black/40 py-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-6 text-center">
        <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-[0.25em]">
          Supported Banks & Financial Institutions
        </span>
      </div>
      <div className="w-full px-6">
        <LogoLoop logos={bankLogos} speed={50} className="w-full" logoHeight={32} gap={48} fadeOut scaleOnHover />
      </div>
    </section>
  )
}
