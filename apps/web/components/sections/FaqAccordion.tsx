"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown } from "lucide-react"

const faqs = [
  {
    q: "How does OffPay operate without internet?",
    a: "OffPay leverages the official *99# USSD channel created by the National Payments Corporation of India (NPCI). This channel runs over the GSM voice network, allowing transactions to complete via simple cellular signals, even when mobile data or Wi-Fi is entirely unavailable.",
  },
  {
    q: "Are there any hidden transaction charges?",
    a: "Telecom operators charge a minimal fee for USSD sessions (typically ₹0.50 per session, capped by TRAI at ₹0.50). OffPay itself is completely free, open-source, and does not charge any service fees.",
  },
  {
    q: "Is it secure to enter my UPI PIN?",
    a: "Yes. Your UPI PIN is entered directly in the secure telecom USSD prompt, which goes directly to your bank via NPCI. OffPay never sees, stores, or transmits your UPI PIN. Your transaction history is stored locally on your device in a database encrypted with SQLCipher.",
  },
  {
    q: "Can I use OffPay on a Jio SIM?",
    a: "No, Jio is a 4G/5G data-only network and does not support standard GSM USSD voice channels. OffPay will detect if you are on Jio and prompt you to select a secondary SIM (Airtel, Vi, or BSNL) if available.",
  },
]

export default function FaqAccordion() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null)

  return (
    <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/5" id="faq">
      <div className="text-center mb-16">
        <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Have Questions?</h2>
        <h3 className="text-3xl font-extrabold text-white">Frequently Asked Questions</h3>
      </div>

      <div className="space-y-4 max-w-2xl mx-auto">
        {faqs.map((faq, index) => (
          <div key={index} className="border border-white/5 rounded-2xl overflow-hidden glass-panel">
            <button
              onClick={() => setActiveFaq(activeFaq === index ? null : index)}
              className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none hover:bg-white/5 transition-colors"
            >
              <span className="text-xs font-bold text-white hover:text-offpay-lime transition-colors">{faq.q}</span>
              <ChevronDown
                className={`h-4 w-4 text-neutral-400 transition-transform duration-200 ${
                  activeFaq === index ? "rotate-180 text-offpay-lime" : ""
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {activeFaq === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="px-6 pb-5 pt-1 text-xs text-offpay-text-secondary leading-relaxed border-t border-white/5 font-indic">
                    {faq.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  )
}
