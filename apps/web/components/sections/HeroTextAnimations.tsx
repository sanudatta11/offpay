"use client"

import dynamic from "next/dynamic"
import { motion } from "framer-motion"

const BlurText = dynamic(() => import("@/components/reactbits/TextAnimations/BlurText"), {
  ssr: false,
})
const SplitText = dynamic(() => import("@/components/reactbits/TextAnimations/SplitText"), {
  ssr: false,
})
const ShinyText = dynamic(() => import("@/components/reactbits/TextAnimations/ShinyText"), {
  ssr: false,
})
const CountUp = dynamic(() => import("@/components/reactbits/TextAnimations/CountUp"), {
  ssr: false,
})

export default function HeroTextAnimations() {
  return (
    <>
      <div className="mb-6 select-none">
        <BlurText
          text="Pay over UPI."
          className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-white"
          delay={100}
          animateBy="words"
          direction="top"
        />
        <BlurText
          text="Zero internet."
          className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-offpay-lime"
          delay={350}
          animateBy="words"
          direction="top"
        />
      </div>

      <div className="text-offpay-text-secondary text-lg md:text-xl leading-relaxed max-w-xl mb-10 min-h-[56px]">
        <SplitText
          text="OffPay leverages secure NPCI voice channels (*99#) to transfer money, check balances, and scan QR codes without mobile data."
          delay={0.6}
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="mt-16 grid grid-cols-3 gap-6 sm:gap-10 border-t border-white/5 pt-8 w-full max-w-lg"
      >
        <div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">
            <ShinyText text="0 KB" speed={4.5} />
          </p>
          <p className="text-xs text-offpay-text-secondary mt-1 uppercase tracking-wider">Data Required</p>
        </div>
        <div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white flex items-baseline gap-0.5">
            <CountUp to={83} duration={1.5} delay={0.6} />
            <span className="text-sm font-semibold text-offpay-lime font-sans">+</span>
          </p>
          <p className="text-xs text-offpay-text-secondary mt-1 uppercase tracking-wider">Banks Supported</p>
        </div>
        <div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white flex items-baseline gap-0.5">
            <CountUp to={100} duration={1.5} delay={0.8} />
            <span className="text-sm font-semibold text-offpay-lime font-sans">%</span>
          </p>
          <p className="text-xs text-offpay-text-secondary mt-1 uppercase tracking-wider">Encrypted Sync</p>
        </div>
      </motion.div>
    </>
  )
}
