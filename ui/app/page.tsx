import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Download, LayoutDashboard, Smartphone, QrCode, Lock, ShieldCheck } from "lucide-react"
import DemoProvider from "@/components/sections/DemoProvider"
import AuroraBackground from "@/components/sections/AuroraBackground"
import HeroTextAnimations from "@/components/sections/HeroTextAnimations"
import PhoneSimulator from "@/components/sections/PhoneSimulator"
import LogoLoopSection from "@/components/sections/LogoLoopSection"
import CarrierChecker from "@/components/sections/CarrierChecker"
import FaqAccordion from "@/components/sections/FaqAccordion"

import SpotlightCard from "@/components/reactbits/Components/SpotlightCard"
import ShinyText from "@/components/reactbits/TextAnimations/ShinyText"
import CountUp from "@/components/reactbits/TextAnimations/CountUp"

export const metadata: Metadata = {
  title: "OffPay — UPI payments without internet (*99#)",
  description: "Send money, check bank balances, scan QR codes completely offline using the secure NPCI *99# USSD channel. No mobile data or Wi-Fi required.",
  keywords: ["UPI offline", "USSD UPI", "*99# payments", "OffPay", "offline payments India", "no internet UPI"],
  openGraph: {
    title: "OffPay — UPI payments without internet (*99#)",
    description: "Send money, check bank balances, scan QR codes completely offline using the secure NPCI *99# USSD channel.",
    type: "website",
  },
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white selection:bg-offpay-lime selection:text-black font-sans">
      <AuroraBackground />

      {/* Floating Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 backdrop-blur-md px-4 sm:px-6 py-3 md:py-4 animate-fade-slide-down">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight text-white flex items-center gap-1">
              Off<span className="text-offpay-lime font-light">Pay</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-offpay-lime/10 text-offpay-lime border border-offpay-lime/20">
              v1.0 Live
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-offpay-text-secondary">
            <a href="#features" className="hover:text-white transition-colors duration-200">Features</a>
            <a href="#demo" className="hover:text-white transition-colors duration-200">App Demo</a>
            <a href="#carrier-check" className="hover:text-white transition-colors duration-200">Compatibility</a>
            <a href="#how-it-works" className="hover:text-white transition-colors duration-200">How it Works</a>
            <a href="#faq" className="hover:text-white transition-colors duration-200">FAQs</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-offpay-text-secondary hover:text-white hover:bg-white/5 font-medium hidden sm:inline-flex"
              >
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Web Dashboard
              </Button>
            </Link>
            <a href="/downloads/offpay.apk" download>
              <Button
                size="sm"
                className="bg-offpay-lime text-black hover:bg-offpay-lime-dark hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 font-bold px-3 py-1.5 sm:px-4 sm:py-2 text-[10px] sm:text-xs uppercase tracking-wider"
              >
                <Download className="mr-1.5 h-3.5 w-3.5 sm:mr-2 sm:h-4 sm:w-4" />
                Download APK
              </Button>
            </a>
          </div>
        </div>
      </header>

      <DemoProvider>
        {/* Hero Section */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 md:py-32 grid md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-offpay-lime mb-6">
              <span className="inline-flex h-2 w-2 rounded-full bg-offpay-lime shadow-[0_0_6px_rgba(197,245,66,0.5)]" />
              <span>100% Offline UPI Solution</span>
            </div>

            <HeroTextAnimations />

            <div className="flex flex-wrap gap-4">
              <a href="/downloads/offpay.apk" download>
                <Button
                  size="lg"
                  className="bg-offpay-lime text-black hover:bg-offpay-lime-dark hover:scale-[1.02] active:scale-[0.98] font-extrabold px-8 py-6 text-base tracking-wide lime-glow-strong transition-all duration-200"
                >
                  <Download className="mr-2.5 h-5.5 w-5.5" />
                  Download APK (Offline App)
                </Button>
              </a>

              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/10 hover:border-white/20 text-white bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] px-8 py-6 text-base font-semibold transition-all duration-200"
                >
                  <LayoutDashboard className="mr-2.5 h-5.5 w-5.5" />
                  Launch Dashboard
                </Button>
              </Link>
            </div>

            {/* Metrics */}
            <div className="flex flex-wrap gap-8 sm:gap-12 mt-16">
              <div>
                <ShinyText
                  text="0 KB"
                  disabled={false}
                  speed={5}
                  className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
                />
                <p className="text-[11px] text-offpay-text-secondary mt-1">App Size on Device</p>
              </div>
              <div>
                <div className="inline-flex items-baseline gap-0.5">
                  <CountUp
                    from={0}
                    to={83}
                    delay={0.6}
                    className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
                  />
                  <span className="text-sm font-semibold text-offpay-lime font-sans">+</span>
                </div>
                <p className="text-[11px] text-offpay-text-secondary mt-1">Supported Banks</p>
              </div>
              <div>
                <div className="inline-flex items-baseline gap-0.5">
                  <CountUp
                    from={0}
                    to={100}
                    delay={0.8}
                    className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
                  />
                  <span className="text-sm font-semibold text-offpay-lime font-sans">%</span>
                </div>
                <p className="text-[11px] text-offpay-text-secondary mt-1">Service Uptime</p>
              </div>
            </div>
          </div>

          <PhoneSimulator />
        </section>

        <LogoLoopSection />

        {/* Feature Grid */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/5" id="features">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Engineered for Resilience</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">Full-Featured UPI. Zero Web Connection.</h3>
            <p className="mt-4 text-offpay-text-secondary">
              Traditional payments fail when signals drop. OffPay ensures you stay connected directly to banking portals via operator towers.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
              <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
                <Smartphone className="h-5 w-5 text-offpay-lime" />
              </div>
              <h4 className="text-base font-bold text-white">VPA Payments</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Send payments instantly to any virtual payment address (VPA) or mobile number without any active GPRS connection.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
              <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
                <QrCode className="h-5 w-5 text-offpay-lime" />
              </div>
              <h4 className="text-base font-bold text-white">Scan & Pay QR</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                OffPay scans QR codes using local computer vision models, extracts UPI payload variables, and initiates the payment sequence offline.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
              <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-offpay-lime" />
              </div>
              <h4 className="text-base font-bold text-white">SQLCipher Security</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Your PIN is never cached. Transaction logs are encrypted locally using industrial-grade SQLCipher derived from biometric prompts.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
              <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-offpay-lime" />
              </div>
              <h4 className="text-base font-bold text-white">Smart Mode Auto</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Our background Accessibility service automates dial-prompts to complete checkouts in under 3 seconds. Prefilled dialer fallback is always ready.
              </p>
            </SpotlightCard>
          </div>
        </section>

        <CarrierChecker />

        {/* UPI 123PAY Section */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/5" id="123pay-channels">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Instant Payments on Any Phone</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">UPI 123PAY Alternatives</h3>
            <p className="mt-4 text-offpay-text-secondary leading-relaxed">
              UPI 123PAY is an instant payment system by NPCI for feature phone and offline users, allowing secure transactions via four technology channels.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
              <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">01. IVR VOICE</span>
              <h4 className="text-lg font-bold text-white">Interactive Voice Response</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Dial a secure IVR payment number (e.g. 08045163666). Complete onboarding, check balance, and make payments via voice prompts and DTMF menu selections.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
              <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">02. APP IN PHONE</span>
              <h4 className="text-lg font-bold text-white">Feature Phone Apps</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Utilize native Java or KaiOS applications (like JioPay) running on feature phones to perform secure visual UPI checkouts without standard internet connections.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
              <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">03. MISSED CALL</span>
              <h4 className="text-lg font-bold text-white">Missed Call Verification</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Give a missed call to a merchant&apos;s phone number. Receive an automated callback prompt instantly requesting your UPI PIN to authorize and complete the transfer.
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
              <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">04. SOUND WAVES</span>
              <h4 className="text-lg font-bold text-white">Proximity Sound Payments</h4>
              <p className="text-xs text-offpay-text-secondary leading-relaxed">
                Make contactless offline payments using secure proximity sound wave frequencies transmitted between devices, enabling fast merchant checkouts.
              </p>
            </SpotlightCard>
          </div>
        </section>

        {/* How it Works */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 py-24 border-t border-white/5" id="how-it-works">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Visualizing The Process</h2>
            <h3 className="text-3xl font-extrabold text-white">How Offline Transactions Travel</h3>
          </div>

          <div className="relative border-l border-white/10 ml-4 md:ml-32 space-y-12 max-w-3xl md:mx-auto">
            <div className="relative pl-8">
              <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
                <span className="text-[10px] font-bold text-offpay-lime font-mono">1</span>
              </div>
              <h4 className="text-base font-bold text-white">Initiate Offline Action</h4>
              <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed">
                Scan a vendor QR code or manually enter a recipient UPI VPA. The OffPay application parses the metadata variables entirely on your local CPU.
              </p>
            </div>

            <div className="relative pl-8">
              <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
                <span className="text-[10px] font-bold text-offpay-lime font-mono">2</span>
              </div>
              <h4 className="text-base font-bold text-white">Translate into USSD String</h4>
              <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed">
                OffPay automatically builds the structured telecom instructions (e.g. <span className="text-white font-mono">*99*1*3#</span>) bypassing standard internet routers.
              </p>
            </div>

            <div className="relative pl-8">
              <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
                <span className="text-[10px] font-bold text-offpay-lime font-mono">3</span>
              </div>
              <h4 className="text-base font-bold text-white">Submit to Secure NPCI Gateway</h4>
              <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed">
                Your local phone carrier relays the USSD packets securely to NPCI. You authorize the transaction by entering your UPI PIN directly on the screen.
              </p>
            </div>

            <div className="relative pl-8">
              <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
                <span className="text-[10px] font-bold text-offpay-lime font-mono">4</span>
              </div>
              <h4 className="text-base font-bold text-white">Encrypted Receipts Sync</h4>
              <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed">
                The response confirms in seconds. OffPay records the history log in local SQLCipher storage, offering optional cloud sync once connection restores.
              </p>
            </div>
          </div>
        </section>

        {/* Demo Video */}
        <section className="relative z-10 max-w-5xl mx-auto px-6 py-24 border-t border-white/5 text-center" id="demo-video">
          <div className="max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Video Walkthrough</h2>
            <h3 className="text-3xl font-extrabold text-white">See OffPay in Action</h3>
            <p className="mt-4 text-offpay-text-secondary text-sm leading-relaxed">
              Watch a quick demonstration of how OffPay initiates payments and synchronizes logs without cellular mobile data.
            </p>
          </div>

          <div className="relative group max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/10 bg-neutral-950/80 shadow-2xl aspect-video flex items-center justify-center cursor-pointer lime-glow">
            <Image
              src="/demo_video_thumbnail.png"
              alt="OffPay App Demo Video Preview"
              fill
              className="object-cover opacity-60 group-hover:scale-[1.02] transition-transform duration-700 ease-out"
              sizes="(max-width: 1024px) 100vw, 1024px"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/20 z-10" />
            <div className="relative z-20 flex flex-col items-center gap-4">
              <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-offpay-lime text-black flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-white transition-all duration-300 ease-out">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 ml-1">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <span className="text-xs sm:text-sm font-bold tracking-widest uppercase text-white drop-shadow-md">
                Watch Demo (1:30)
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 z-20 flex items-center justify-between text-neutral-400 text-[10px] font-mono bg-gradient-to-t from-black to-transparent pointer-events-none">
              <div className="flex items-center gap-3">
                <span>0:00 / 1:30</span>
                <div className="w-24 sm:w-48 h-1 bg-white/20 rounded-full overflow-hidden">
                  <div className="w-0 h-full bg-offpay-lime" />
                </div>
              </div>
              <div className="flex gap-4">
                <span>HD</span>
                <span>100% Offline</span>
              </div>
            </div>
          </div>
        </section>

        <FaqAccordion />
      </DemoProvider>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 bg-black px-6 py-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-white">Off<span className="text-offpay-lime font-light">Pay</span></span>
            <span className="text-[10px] text-neutral-500 font-mono">&copy; 2026. MIT License.</span>
          </div>
          <div className="flex gap-8 text-[11px] font-medium text-offpay-text-secondary">
            <a href="/docs/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="/docs/terms-of-use" className="hover:text-white transition-colors">Terms of Use</a>
            <a href="https://github.com/offpay-org/offpay" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub Repository</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
