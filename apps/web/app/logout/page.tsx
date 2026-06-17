"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import DecryptedText from "@/components/reactbits/TextAnimations/DecryptedText"
import { api } from "@/lib/api"

const Aurora = dynamic(() => import("@/components/reactbits/Backgrounds/Aurora"), {
  ssr: false,
  loading: () => null,
})

export default function Logout() {
  const router = useRouter()

  useEffect(() => {
    api.clearSession()
    const timeout = setTimeout(() => router.replace("/login"), 1200)
    return () => clearTimeout(timeout)
  }, [router])

  return (
    <main className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-30 mix-blend-screen">
        <Aurora
          colorStops={["#C5F542", "#0E0F12", "#000000"]}
          amplitude={1.0}
          blend={0.5}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Spinner */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-offpay-lime/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-offpay-lime animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-offpay-lime/60 animate-spin [animation-duration:0.6s] [animation-direction:reverse]" />
          <div className="absolute inset-4 rounded-full bg-offpay-lime/10 animate-ping" />
        </div>

        <div className="text-center space-y-2">
          <DecryptedText
            text="Signing out"
            speed={60}
            className="text-lg font-semibold text-white"
          />
          <p className="text-xs text-neutral-500 font-mono">Clearing session...</p>
        </div>
      </div>
    </main>
  )
}
