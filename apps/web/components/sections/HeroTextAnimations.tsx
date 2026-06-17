"use client"

import dynamic from "next/dynamic"

const BlurText = dynamic(() => import("@/components/reactbits/TextAnimations/BlurText"), {
  ssr: false,
})
const SplitText = dynamic(() => import("@/components/reactbits/TextAnimations/SplitText"), {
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
    </>
  )
}
