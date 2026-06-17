"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

export default function Logout() {
  const router = useRouter()

  useEffect(() => {
    api.clearSession()
    router.replace("/login")
  }, [router])

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 rounded-full border-2 border-offpay-lime border-t-transparent animate-spin" />
        <span className="text-xs text-neutral-500 font-mono">Signing out...</span>
      </div>
    </div>
  )
}
