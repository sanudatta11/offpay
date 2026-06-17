"use client"

import dynamic from "next/dynamic"
import { AnimatePresence, motion } from "framer-motion"
import { useCarrier } from "./CarrierContext"
import { CheckCircle2, WifiOff } from "lucide-react"

const SpotlightCard = dynamic(() => import("@/components/reactbits/Components/SpotlightCard"), {
  ssr: false,
})

const carriers = ["Airtel", "Vi", "BSNL", "Jio"] as const

export default function CarrierChecker() {
  const { checkedCarrier, setCheckedCarrier } = useCarrier()

  return (
    <section
      className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/5 text-center"
      id="carrier-check"
    >
      <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Operator Support</h2>
      <h3 className="text-3xl font-extrabold text-white mb-6">Check Network Compatibility</h3>
      <p className="text-offpay-text-secondary max-w-xl mx-auto mb-10 text-sm">
        Select your network provider below to see if your carrier supports the secure *99# USSD channel:
      </p>

      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {carriers.map((carrierName) => (
          <button
            key={carrierName}
            onClick={() => setCheckedCarrier(carrierName)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-200 border ${
              checkedCarrier === carrierName
                ? "bg-offpay-lime text-black border-offpay-lime"
                : "bg-white/5 text-offpay-text-secondary border-white/10 hover:text-white"
            }`}
          >
            {carrierName}
          </button>
        ))}
      </div>

      <div className="relative overflow-hidden min-h-[140px] flex justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={checkedCarrier}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            className="w-full max-w-md"
          >
            <SpotlightCard className="p-6 text-left w-full h-full">
              {checkedCarrier !== "Jio" ? (
                <div>
                  <div className="flex items-center gap-2 mb-2 text-offpay-lime font-bold text-sm">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Carrier fully supported</span>
                  </div>
                  <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
                    {checkedCarrier} fully hosts the NUUP service. Standard session cost is ₹0.50 (TRAI-capped),
                    charged by your operator. OffPay works seamlessly with dialer prefixes.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold text-sm">
                      <WifiOff className="h-5 w-5" />
                      <span>Jio does not support USSD (*99#)</span>
                    </div>
                    <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
                      Jio operates as a pure 4G/5G data network and lacks GSM USSD control channels. However, **Jio
                      users can pay completely offline using the UPI 123PAY IVR channel**.
                    </p>
                  </div>

                  <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                    <span className="text-[10px] font-bold text-offpay-lime uppercase tracking-widest block border-b border-white/5 pb-1.5">
                      Jio Offline Option: UPI 123PAY IVR Call
                    </span>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 text-center flex flex-col justify-between">
                        <span className="text-[10px] font-black text-white block mb-1">1. CALL KARO</span>
                        <span className="text-[9px] text-neutral-400 leading-snug">Dial IVR Number 08045163666</span>
                      </div>
                      <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 text-center flex flex-col justify-between">
                        <span className="text-[10px] font-black text-white block mb-1">2. CHOOSE KARO</span>
                        <span className="text-[9px] text-neutral-400 leading-snug">Select transaction option</span>
                      </div>
                      <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 text-center flex flex-col justify-between">
                        <span className="text-[10px] font-black text-white block mb-1">3. PAY KARO</span>
                        <span className="text-[9px] text-neutral-400 leading-snug">Enter UPI PIN to authorize</span>
                      </div>
                    </div>

                    <div className="text-[9px] text-neutral-500 font-medium text-center">
                      Multiple languages available. Multiple banks support IVR routing.
                    </div>
                  </div>
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
