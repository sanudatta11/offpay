"use client"

import ScrollReveal from "@/components/reactbits/Animations/ScrollReveal"

const steps = [
  {
    number: "1",
    title: "Initiate Offline Action",
    description:
      "Scan a vendor QR code or manually enter a recipient UPI VPA. The OffPay application parses the metadata variables entirely on your local CPU.",
  },
  {
    number: "2",
    title: "Translate into USSD String",
    description: (
      <>
        OffPay automatically builds the structured telecom instructions (e.g.{" "}
        <span className="text-white font-mono">*99*1*3#</span>) bypassing standard internet routers.
      </>
    ),
  },
  {
    number: "3",
    title: "Submit to Secure NPCI Gateway",
    description:
      "Your local phone carrier relays the USSD packets securely to NPCI. You authorize the transaction by entering your UPI PIN directly on the screen.",
  },
  {
    number: "4",
    title: "Encrypted Receipts Sync",
    description:
      "OffPay records the transaction in encrypted local storage and will sync records seamlessly once connectivity returns to secure cloud backups.",
  },
]

export default function HowItWorks() {
  return (
    <section
      className="relative z-10 max-w-6xl mx-auto px-6 py-24 border-t border-white/5"
      id="how-it-works"
    >
      <div className="text-center max-w-2xl mx-auto mb-20">
        <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">
          Visualizing The Process
        </h2>
        <h3 className="text-3xl font-extrabold text-white">How Offline Transactions Travel</h3>
      </div>

      <div className="relative border-l border-white/10 ml-4 md:ml-32 space-y-12 max-w-3xl md:mx-auto">
        {steps.map((step, index) => (
          <ScrollReveal key={step.number} delay={index * 0.15}>
            <div className="relative pl-8">
              <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
                <span className="text-[10px] font-bold text-offpay-lime font-mono">{step.number}</span>
              </div>
              <h4 className="text-base font-bold text-white">{step.title}</h4>
              <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed">
                {step.description}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}
