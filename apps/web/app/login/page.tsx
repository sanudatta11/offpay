"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import Aurora from "@/components/reactbits/Backgrounds/Aurora"
import SpotlightCard from "@/components/reactbits/Components/SpotlightCard"
import ShinyText from "@/components/reactbits/TextAnimations/ShinyText"
import { ArrowLeft, KeyRound, Smartphone } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

export default function Login() {
  const router = useRouter()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [debugCode, setDebugCode] = useState("")

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phoneNumber.length < 10) return
    setIsLoading(true)
    setError("")
    setDebugCode("")
    
    const res = await api.sendOtp(phoneNumber)
    setIsLoading(false)
    if (res.success) {
      setStep("otp")
      if (res.code) {
        setDebugCode(res.code)
      }
    } else {
      setError(res.error || "Failed to send verification code")
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length < 4) return
    setIsLoading(true)
    setError("")
    
    const res = await api.verifyOtp(phoneNumber, otp)
    setIsLoading(false)
    if (res.success) {
      router.push("/dashboard")
    } else {
      setError(res.error || "Invalid or expired OTP code")
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white flex items-center justify-center font-sans p-6">
      
      {/* Background shader */}
      <div className="absolute inset-0 pointer-events-none opacity-30 mix-blend-screen">
        <Aurora
          colorStops={["#C5F542", "#0E0F12", "#000000"]}
          amplitude={1.2}
          blend={0.6}
        />
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md z-10"
      >
        <SpotlightCard className="p-8 rounded-3xl border border-white/5 shadow-2xl relative w-full bg-[#0E0F12]/80 backdrop-blur-md">
          {/* Back Link */}
          <div className="mb-6">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>

          <div className="text-center mb-8">
            <span className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-1 mb-2">
              <ShinyText text="OffPay" speed={4.5} />
            </span>
            <h2 className="text-xl font-bold text-white">Access Web Dashboard</h2>
            <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
              Sync your transactions and manage saved payees offline.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-950/40 border border-red-500/20 text-red-200 rounded-xl text-xs text-center font-medium">
              {error}
            </div>
          )}

          {debugCode && (
            <div className="mb-6 p-3 bg-offpay-lime/10 border border-offpay-lime/20 text-offpay-lime rounded-xl text-xs text-center font-bold">
              OTP Code (Demo Mode): <span className="font-mono">{debugCode}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.form
                key="phone-step"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleSendOtp}
                className="space-y-5"
              >
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 block mb-1.5 uppercase tracking-wider">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-xs text-neutral-500 font-mono">+91</span>
                    <input
                      type="tel"
                      required
                      placeholder="Enter 10-digit number"
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-neutral-900 border border-white/10 rounded-xl pl-12 pr-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-offpay-lime text-white"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={phoneNumber.length !== 10 || isLoading}
                  className="w-full bg-offpay-lime text-black hover:bg-offpay-lime-dark font-bold py-5 rounded-xl text-xs uppercase"
                >
                  {isLoading ? "Sending OTP..." : "Get OTP Code"}
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="otp-step"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleVerifyOtp}
                className="space-y-5"
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-bold text-neutral-400 block uppercase tracking-wider">
                      Verification Code
                    </label>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="text-[10px] text-offpay-lime hover:underline font-bold"
                    >
                      Change Number
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-2.5 h-4 w-4 text-neutral-500" />
                    <input
                      type="text"
                      required
                      maxLength={4}
                      placeholder="Enter 4-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-neutral-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-offpay-lime text-white font-mono tracking-widest text-center"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-neutral-500">Sent code to +91 {phoneNumber}</span>
                  <button
                    type="button"
                    className="text-neutral-400 hover:text-white font-bold transition-colors"
                  >
                    Resend OTP
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={otp.length !== 4 || isLoading}
                  className="w-full bg-offpay-lime text-black hover:bg-offpay-lime-dark font-bold py-5 rounded-xl text-xs uppercase"
                >
                  {isLoading ? "Verifying..." : "Verify & Continue"}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Security badge */}
          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-[10px] text-neutral-500">
            <Smartphone className="h-4.5 w-4.5 text-neutral-400" />
            <span>Device-bound security active</span>
          </div>
        </SpotlightCard>
      </motion.div>
    </main>
  )
}

