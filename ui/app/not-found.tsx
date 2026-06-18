"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import DecryptedText from "@/components/reactbits/TextAnimations/DecryptedText"
import BlurText from "@/components/reactbits/TextAnimations/BlurText"
import ShinyText from "@/components/reactbits/TextAnimations/ShinyText"
import Magnet from "@/components/reactbits/Animations/Magnet"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

const Aurora = dynamic(() => import("@/components/reactbits/Backgrounds/Aurora"), {
  ssr: false,
  loading: () => null,
})

export default function NotFound() {
  return (
    <main className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-25 mix-blend-screen">
        <Aurora
          colorStops={["#C5F542", "#0E0F12", "#000000"]}
          amplitude={1.5}
          blend={0.6}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-lg">
        {/* Decorative line */}
        <div className="w-16 h-[1px] bg-offpay-lime/40 mb-10" />

        {/* 404 */}
        <h1 className="mb-2">
          <DecryptedText
            text="404"
            speed={80}
            className="text-[8rem] sm:text-[10rem] font-black leading-none tracking-tighter text-white"
          />
        </h1>

        {/* Subtitle */}
        <div className="mb-8">
          <BlurText
            text="Page not found"
            delay={150}
            animateBy="words"
            direction="top"
            className="text-lg sm:text-xl text-offpay-text-secondary"
          />
        </div>

        {/* Divider */}
        <div className="w-12 h-0.5 bg-offpay-lime/30 rounded-full mb-8" />

        {/* Description card */}
        <div className="mb-10 space-y-1">
          <p className="text-sm text-neutral-500 font-mono">
            <ShinyText text="The URL you're looking for doesn't exist" speed={6} />
          </p>
          <p className="text-xs text-neutral-600 font-mono">
            Or it was moved without leaving a forwarding address.
          </p>
        </div>

        {/* Go Home */}
        <Link href="/">
          <Magnet padding={50} magnetStrength={4}>
            <Button
              className="bg-offpay-lime text-black hover:bg-offpay-lime-dark font-bold px-8 py-5 rounded-xl text-xs uppercase tracking-wider transition-all duration-200"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Magnet>
        </Link>

        {/* Decorative line */}
        <div className="w-16 h-[1px] bg-offpay-lime/40 mt-16" />
      </div>
    </main>
  )
}
