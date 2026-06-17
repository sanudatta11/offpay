"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import Aurora from "@/components/reactbits/Backgrounds/Aurora"
import BlurText from "@/components/reactbits/TextAnimations/BlurText"
import SplitText from "@/components/reactbits/TextAnimations/SplitText"
import ShinyText from "@/components/reactbits/TextAnimations/ShinyText"
import DecryptedText from "@/components/reactbits/TextAnimations/DecryptedText"
import SpotlightCard from "@/components/reactbits/Components/SpotlightCard"
import CountUp from "@/components/reactbits/TextAnimations/CountUp"
import LogoLoop from "@/components/reactbits/Components/LogoLoop"
import { bankLogos } from "@/lib/constants"
import { 
  Download, 
  LayoutDashboard, 
  Smartphone, 
  WifiOff, 
  QrCode, 
  Lock, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Camera, 
  PhoneCall, 
  ChevronDown, 
  Signal,
  CreditCard,
  Check
} from "lucide-react"

// Types for Simulator States
type SimState = 
  | "home" 
  | "send-vpa" 
  | "scan-qr" 
  | "amount-input" 
  | "dialing" 
  | "ussd-menu" 
  | "ussd-pin" 
  | "success"
  | "balance-check"
  | "balance-result"
  | "ivr-call"

export default function Home() {
  // Simulator state
  const [simState, setSimState] = useState<SimState>("home")
  const [upiId, setUpiId] = useState("")
  const [amount, setAmount] = useState("500")
  const [pin, setPin] = useState("")
  
  // Tracks if the simulator is executing a payment flow or a balance flow
  const [simFlow, setSimFlow] = useState<"payment" | "balance">("payment")
  
  // Selected carrier for the compatibility checker widget
  const [checkedCarrier, setCheckedCarrier] = useState<"Airtel" | "Jio" | "Vi" | "BSNL">("Airtel")
  
  // Active FAQ index
  const [activeFaq, setActiveFaq] = useState<number | null>(null)

  // IVR call specific states
  const [ivrStep, setIvrStep] = useState(0)
  const [callDuration, setCallDuration] = useState(0)

  // Dynamic voice call duration formatter
  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, "0")
    const secs = (sec % 60).toString().padStart(2, "0")
    return `${mins}:${secs}`
  }

  // Handle IVR step timing and auto-advancing
  React.useEffect(() => {
    let timer: NodeJS.Timeout
    let durationTimer: NodeJS.Timeout

    if (simState === "ivr-call") {
      setIvrStep(0)
      setCallDuration(1)

      durationTimer = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)

      timer = setTimeout(() => {
        setIvrStep(1)
        
        timer = setTimeout(() => {
          setIvrStep(2)
          
          timer = setTimeout(() => {
            if (simFlow === "payment") {
              setSimState("success")
            } else {
              setSimState("balance-result")
            }
          }, 2500)
        }, 3000)
      }, 3000)
    }

    return () => {
      clearTimeout(timer)
      clearInterval(durationTimer)
    }
  }, [simState, simFlow])

  // Auto-simulate actions inside the phone mockup
  const runAutoSimulation = (flow: SimState) => {
    if (flow === "send-vpa") {
      setSimFlow("payment")
      setSimState("send-vpa")
      setUpiId("")
      setAmount("500")
    } else if (flow === "scan-qr") {
      setSimFlow("payment")
      setSimState("scan-qr")
      setTimeout(() => {
        setSimState("amount-input")
        setUpiId("merchant@upi")
      }, 2000)
    } else if (flow === "balance-check") {
      setSimFlow("balance")
      setSimState("dialing")
      setTimeout(() => {
        if (checkedCarrier === "Jio") {
          setSimState("ivr-call")
        } else {
          setSimState("ussd-pin")
        }
      }, 1500)
    }
  }

  const handleVpaSubmit = () => {
    if (!upiId) return
    setSimState("amount-input")
  }

  const handleAmountSubmit = () => {
    setSimState("dialing")
    setTimeout(() => {
      if (checkedCarrier === "Jio") {
        setSimState("ivr-call")
      } else {
        setSimState("ussd-pin")
      }
    }, 1500)
  }

  const handleUssdMenuSubmit = () => {
    setSimState("ussd-pin")
  }

  const handlePinSubmit = () => {
    setSimState("success")
  }

  const resetSimulator = () => {
    setSimState("home")
    setUpiId("")
    setAmount("500")
    setPin("")
    setSimFlow("payment")
    setIvrStep(0)
    setCallDuration(0)
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white selection:bg-offpay-lime selection:text-black font-sans">
      
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen">
        <Aurora
          colorStops={["#C5F542", "#8AAB2C", "#000000"]}
          amplitude={1.0}
          blend={0.5}
        />
      </div>

      {/* Floating Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 backdrop-blur-md px-4 sm:px-6 py-3 md:py-4"
        id="navbar"
      >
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
            <a href="/login">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-offpay-text-secondary hover:text-white hover:bg-white/5 font-medium hidden sm:inline-flex"
                id="btn-nav-dashboard"
              >
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Web Dashboard
              </Button>
            </a>
            <a href="/downloads/offpay.apk" download>
              <Button 
                size="sm" 
                className="bg-offpay-lime text-black hover:bg-offpay-lime-dark hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 font-bold px-3 py-1.5 sm:px-4 sm:py-2 text-[10px] sm:text-xs uppercase tracking-wider"
                id="btn-nav-download"
              >
                <Download className="mr-1.5 h-3.5 w-3.5 sm:mr-2 sm:h-4 sm:w-4" />
                Download APK
              </Button>
            </a>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 md:py-32 grid md:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Copy */}
        <div className="md:col-span-7 flex flex-col items-start text-left">
          
          {/* Live Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-offpay-lime mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-offpay-lime opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-offpay-lime"></span>
            </span>
            <span>100% Offline UPI Solution</span>
          </div>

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

          {/* ReactBits SplitText subtitle */}
          <div className="text-offpay-text-secondary text-lg md:text-xl leading-relaxed max-w-xl mb-10 min-h-[56px]">
            <SplitText
              text="OffPay leverages secure NPCI voice channels (*99#) to transfer money, check balances, and scan QR codes without mobile data."
              delay={0.6}
            />
          </div>

          {/* Simplified Premium CTA Buttons (No Magnet wrapping) */}
          <div className="flex flex-wrap gap-4">
            <a href="/downloads/offpay.apk" download>
              <Button 
                size="lg" 
                className="bg-offpay-lime text-black hover:bg-offpay-lime-dark hover:scale-[1.02] active:scale-[0.98] font-extrabold px-8 py-6 text-base tracking-wide lime-glow-strong transition-all duration-200"
                id="btn-hero-download"
              >
                <Download className="mr-2.5 h-5.5 w-5.5" />
                Download APK (Offline App)
              </Button>
            </a>

            <a href="/login">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-white/10 hover:border-white/20 text-white bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] px-8 py-6 text-base font-semibold transition-all duration-200"
                id="btn-hero-dashboard"
              >
                <LayoutDashboard className="mr-2.5 h-5.5 w-5.5" />
                Launch Dashboard
              </Button>
            </a>
          </div>

          {/* Quick Metrics with ReactBits CountUp & ShinyText */}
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
        </div>


        {/* Right Column: Interactive CSS Phone Mockup / App Demo */}
        <div className="md:col-span-5 flex justify-center items-center w-full py-4 overflow-hidden" id="demo">
          <div className="scale-[0.82] min-[375px]:scale-90 sm:scale-100 origin-center py-2">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-[320px] h-[640px] rounded-[48px] border-[12px] border-neutral-800 bg-[#0E0F12] shadow-2xl overflow-hidden flex flex-col lime-glow"
            >
            {/* Reflective Sheen Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/0 via-white/5 to-white/0 z-40 rounded-[36px]" />

            {/* Mobile Status Bar */}
            <div className="h-7 bg-[#0E0F12] flex items-center justify-between px-6 z-30 select-none border-b border-white/5">
              <span className="text-[10px] font-medium text-neutral-400">9:41</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-offpay-lime font-mono">
                  {checkedCarrier} • {checkedCarrier === "Jio" ? "LTE" : "GSM"}
                </span>
                <Signal className="h-3 w-3 text-offpay-lime" />
              </div>
            </div>

            {/* Phone Screen Contents */}
            <div className="flex-1 overflow-hidden relative flex flex-col text-left">
              <AnimatePresence mode="wait">
                
                {/* 1. MOCK PHONE HOME SCREEN */}
                {simState === "home" && (
                  <motion.div 
                    key="home"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col h-full bg-[#0E0F12]"
                  >
                    {/* Simulated App Title Bar */}
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-lg font-black text-white">Off<span className="text-offpay-lime">Pay</span></span>
                      <div className="h-2 w-2 rounded-full bg-offpay-lime animate-ping" />
                    </div>

                    {/* Balance Account Card */}
                    <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 mb-6 shadow-md">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-mono tracking-wider text-neutral-400">OFFLINE ACCOUNT</span>
                        <CreditCard className="h-4 w-4 text-offpay-lime" />
                      </div>
                      <div className="text-[13px] font-medium text-white mb-2">State Bank of India •••• 1234</div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-neutral-500 font-mono">UPI ID: user@sbi</span>
                        <Button 
                          onClick={() => runAutoSimulation("balance-check")}
                          size="sm" 
                          className="bg-white/5 hover:bg-white/10 text-offpay-lime border border-offpay-lime/20 h-6 text-[10px] font-bold px-2 rounded-lg"
                        >
                          Check Balance
                        </Button>
                      </div>
                    </div>

                    {/* Simulation Options Grid */}
                    <span className="text-[10px] font-bold tracking-wider text-neutral-400 mb-2 uppercase">QUICK ACTIONS</span>
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      <button 
                        onClick={() => runAutoSimulation("send-vpa")}
                        className="p-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/5 flex flex-col items-center gap-1.5 transition-colors group text-center"
                      >
                        <Smartphone className="h-5 w-5 text-offpay-lime group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] font-bold text-white">Send Money</span>
                      </button>
                      <button 
                        onClick={() => runAutoSimulation("scan-qr")}
                        className="p-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/5 flex flex-col items-center gap-1.5 transition-colors group text-center"
                      >
                        <QrCode className="h-5 w-5 text-offpay-lime group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] font-bold text-white">Scan QR Code</span>
                      </button>
                    </div>

                    {/* Simulated History Logs */}
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">OFFLINE TRANSACTIONS</span>
                      <span className="text-[9px] text-neutral-500 font-mono">200-row cap</span>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                      <div className="p-2.5 rounded-lg bg-neutral-900/50 border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="text-[11px] font-bold text-white">Paid to shop@upi</div>
                          <div className="text-[9px] text-neutral-500 font-mono">16 Jun • Via Airtel</div>
                        </div>
                        <div className="text-[11px] font-mono text-offpay-lime font-bold">-₹150.00</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-neutral-900/50 border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="text-[11px] font-bold text-white">Paid to rahul@ybl</div>
                          <div className="text-[9px] text-neutral-500 font-mono">15 Jun • Via Airtel</div>
                        </div>
                        <div className="text-[11px] font-mono text-offpay-lime font-bold">-₹1,200.00</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. SEND VPA ENTER SCREEN */}
                {simState === "send-vpa" && (
                  <motion.div 
                    key="send-vpa"
                    initial={{ x: 300, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -300, opacity: 0 }}
                    className="p-5 flex flex-col h-full bg-[#0E0F12]"
                  >
                    <div className="flex items-center gap-2 mb-6">
                      <button onClick={resetSimulator} className="text-neutral-400 hover:text-white p-1">
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold text-white">Send Money</span>
                    </div>

                    <div className="space-y-4 flex-1">
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">RECIPIENT UPI ID</label>
                        <input 
                          type="text" 
                          placeholder="e.g. name@upi" 
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-offpay-lime text-white font-mono"
                        />
                      </div>
                      
                      {/* Auto-fill buttons to guide mockup usage */}
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setUpiId("friend@okaxis")}
                          className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] text-neutral-400 hover:text-white"
                        >
                          + friend@okaxis
                        </button>
                        <button 
                          onClick={() => setUpiId("store@okicici")}
                          className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] text-neutral-400 hover:text-white"
                        >
                          + store@okicici
                        </button>
                      </div>
                    </div>

                    <Button 
                      onClick={handleVpaSubmit}
                      disabled={!upiId}
                      className="bg-offpay-lime text-black hover:bg-offpay-lime-dark font-extrabold w-full py-5 rounded-xl text-xs uppercase"
                    >
                      Proceed to Pay
                    </Button>
                  </motion.div>
                )}

                {/* 3. SCAN QR SCREEN */}
                {simState === "scan-qr" && (
                  <motion.div 
                    key="scan-qr"
                    initial={{ x: 300, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -300, opacity: 0 }}
                    className="flex flex-col h-full bg-black relative"
                  >
                    {/* Scanning camera box simulation */}
                    <div className="absolute inset-0 flex flex-col justify-between p-5 z-20">
                      <div className="flex items-center gap-2">
                        <button onClick={resetSimulator} className="text-white/80 hover:text-white bg-black/40 backdrop-blur-md p-1.5 rounded-full">
                          <ArrowLeft className="h-4.5 w-4.5" />
                        </button>
                        <span className="text-xs font-bold text-white bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-full">Scanning UPI QR Code</span>
                      </div>
                    </div>

                    <div className="flex-1 flex items-center justify-center relative p-6 overflow-hidden">
                      {/* Scanning Guideline frame */}
                      <div className="w-[180px] h-[180px] border-2 border-dashed border-offpay-lime rounded-2xl relative z-10 flex items-center justify-center bg-black/10">
                        <Camera className="h-8 w-8 text-offpay-lime opacity-40 animate-pulse" />
                        
                        {/* Glow Line Animation */}
                        <motion.div 
                          animate={{ y: [-80, 80] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                          className="absolute left-0 right-0 h-0.5 bg-offpay-lime shadow-[0_0_8px_#C5F542]"
                        />
                      </div>
                      
                      {/* Sub text explaining automatic detection */}
                      <div className="absolute bottom-8 left-0 right-0 text-center px-4">
                        <span className="text-[10px] text-neutral-400 bg-neutral-900/80 px-3 py-1.5 rounded-full inline-block">
                          Bypasses internet, scanning local QR
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. AMOUNT INPUT SCREEN */}
                {simState === "amount-input" && (
                  <motion.div 
                    key="amount-input"
                    initial={{ x: 300, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -300, opacity: 0 }}
                    className="p-5 flex flex-col h-full bg-[#0E0F12]"
                  >
                    <div className="flex items-center gap-2 mb-6">
                      <button onClick={resetSimulator} className="text-neutral-400 hover:text-white p-1">
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold text-white">Enter Amount</span>
                    </div>

                    <div className="space-y-4 flex-1">
                      <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-bold text-neutral-400 block mb-0.5">PAYING TO</span>
                          <span className="text-xs font-mono font-bold text-white">{upiId}</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">AMOUNT (INR)</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1.5 text-lg font-bold text-white font-mono">₹</span>
                          <input 
                            type="number" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl pl-8 pr-3.5 py-2.5 text-base font-bold font-mono focus:outline-none focus:border-offpay-lime text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <Button 
                      onClick={handleAmountSubmit}
                      disabled={!amount || parseFloat(amount) <= 0}
                      className="bg-offpay-lime text-black hover:bg-offpay-lime-dark font-extrabold w-full py-5 rounded-xl text-xs uppercase"
                    >
                      {checkedCarrier === "Jio" ? "Send Offline via IVR Call" : "Send Offline via USSD"}
                    </Button>
                  </motion.div>
                )}

                {/* 5. DIALING DIALER SIMULATOR */}
                {simState === "dialing" && (
                  <motion.div 
                    key="dialing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col justify-center items-center h-full bg-black/95 relative text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center mb-6">
                      <PhoneCall className="h-7 w-7 text-offpay-lime animate-bounce" />
                    </div>
                    <div className="text-base font-black text-white mb-2">
                      {checkedCarrier === "Jio" ? "Calling IVR" : "Dialing Code"}
                    </div>
                    <div className="text-lg font-mono text-offpay-lime font-bold mb-4">
                      {checkedCarrier === "Jio" 
                        ? "08045163666" 
                        : (simFlow === "payment" ? "*99*1*3#" : "*99*3#")}
                    </div>
                    <div className="text-xs text-neutral-500 max-w-[200px] leading-relaxed">
                      {checkedCarrier === "Jio" 
                        ? "Calling UPI 123PAY IVR secure lines. Please wait..."
                        : "Converting request into GSM voice channel signals. Please wait..."}
                    </div>
                  </motion.div>
                )}

                {/* 6. USSD DIALOG MENU MODAL */}
                {simState === "ussd-menu" && (
                  <motion.div 
                    key="ussd-menu"
                    className="h-full bg-[#0E0F12] relative flex flex-col justify-end p-4"
                  >
                    <div className="absolute inset-0 p-4 opacity-10 flex flex-col gap-4 pointer-events-none">
                      <div className="h-6 w-1/3 bg-white rounded" />
                      <div className="h-24 w-full bg-white rounded" />
                    </div>

                    {/* USSD Modal overlay container */}
                    <motion.div 
                      initial={{ y: 200, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="bg-[#1C1D22] border border-white/10 rounded-2xl p-4 shadow-2xl space-y-4"
                    >
                      <div className="text-xs font-mono text-neutral-200 whitespace-pre-line leading-relaxed">
                        {`Welcome to NUUP (*99#)
1. Send Money
2. Request Money
3. Check Balance
4. My Profile
5. Pending Requests`}
                      </div>

                      <div className="border-b border-neutral-700 pb-1">
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 font-mono mb-1">
                          <span>ENTER RESPONSE</span>
                          <span className="text-offpay-lime font-bold">Auto-entering &quot;1&quot;</span>
                        </div>
                        <input 
                          type="text" 
                          value="1" 
                          disabled
                          className="w-full bg-transparent border-none focus:outline-none text-xs font-mono text-white p-0 h-6"
                        />
                      </div>

                      <div className="flex justify-end gap-3 text-xs font-bold text-offpay-lime">
                        <button onClick={resetSimulator} className="px-2 py-1 hover:bg-white/5 rounded">CANCEL</button>
                        <button onClick={handleUssdMenuSubmit} className="px-2 py-1 hover:bg-white/5 rounded">SEND</button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}

                {/* 7. USSD SECURE UPI PIN INPUT */}
                {simState === "ussd-pin" && (
                  <motion.div 
                    key="ussd-pin"
                    className="h-full bg-[#0E0F12] relative flex flex-col justify-end p-4"
                  >
                    <div className="absolute inset-0 p-4 opacity-10 flex flex-col gap-4 pointer-events-none">
                      <div className="h-6 w-1/3 bg-white rounded" />
                    </div>

                    {/* USSD Modal */}
                    <motion.div 
                      initial={{ y: 200, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="bg-[#1C1D22] border border-white/10 rounded-2xl p-4 shadow-2xl space-y-4"
                    >
                      <div className="text-xs font-mono text-neutral-200 leading-relaxed font-sans">
                        {simFlow === "payment" 
                          ? `Enter 4-digit UPI PIN to pay merchant@upi ₹${amount}.00:` 
                          : `Enter 4-digit UPI PIN for State Bank of India:`}
                      </div>

                      <div className="border-b border-neutral-700 pb-1">
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 font-mono mb-1">
                          <span>ENTER PIN (SECURE TELECOM PROMPT)</span>
                          <span className="text-offpay-lime font-bold">Auto-entering</span>
                        </div>
                        <input 
                          type="password" 
                          value="••••" 
                          disabled
                          className="w-full bg-transparent border-none focus:outline-none text-xs font-mono tracking-widest text-white p-0 h-6"
                        />
                      </div>

                      <div className="flex justify-end gap-3 text-xs font-bold text-offpay-lime">
                        <button onClick={resetSimulator} className="px-2 py-1 hover:bg-white/5 rounded">CANCEL</button>
                        <button 
                          onClick={() => {
                            if (simFlow === "payment") {
                              handlePinSubmit()
                            } else {
                              setSimState("balance-result")
                            }
                          }} 
                          className="px-2 py-1 hover:bg-white/5 rounded"
                        >
                          SEND
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}

                {/* 8. PAYMENT SUCCESS RECEIPT SCREEN */}
                {simState === "success" && (
                  <motion.div 
                    key="success"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col justify-between h-full bg-[#0E0F12]"
                  >
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                      {/* Animated Check */}
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 150, damping: 12 }}
                        className="w-16 h-16 rounded-full bg-offpay-lime/15 border-2 border-offpay-lime flex items-center justify-center mb-6"
                      >
                        <Check className="h-8 w-8 text-offpay-lime stroke-[3]" />
                      </motion.div>

                      <span className="text-[10px] font-bold text-offpay-lime uppercase tracking-widest mb-1">TRANSACTION SECURED</span>
                      <h3 className="text-lg font-black text-white mb-6">Payment Success!</h3>

                      {/* Receipt Card */}
                      <div className="w-full p-3.5 rounded-xl bg-neutral-900 border border-white/5 space-y-2.5 text-left text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Sent to:</span>
                          <span className="font-mono font-semibold text-white">{upiId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Amount paid:</span>
                          <span className="font-bold text-white">₹{amount}.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Channel:</span>
                          <span className="text-offpay-lime font-mono">*99# (Offline Voice)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Telecom fee:</span>
                          <span className="text-neutral-300">₹0.50</span>
                        </div>
                      </div>
                    </div>

                    <Button 
                      onClick={resetSimulator}
                      className="bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold w-full py-5 rounded-xl text-xs uppercase"
                    >
                      Back to Home
                    </Button>
                  </motion.div>
                )}

                {/* 9. BALANCE RESULT SCREEN */}
                {simState === "balance-result" && (
                  <motion.div 
                    key="balance-result"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col justify-between h-full bg-[#0E0F12]"
                  >
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                      <div className="w-14 h-14 rounded-full bg-neutral-900 border border-white/5 flex items-center justify-center mb-6">
                        <ShieldCheck className="h-7 w-7 text-offpay-lime" />
                      </div>
                      
                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">SBI ACCOUNT BALANCE</span>
                      <div className="text-3xl font-black font-mono text-white mb-2">₹12,450.00</div>
                      <div className="text-[10px] text-neutral-500">Fetched offline via USSD (*99#)</div>
                    </div>

                    <Button 
                      onClick={resetSimulator}
                      className="bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold w-full py-5 rounded-xl text-xs uppercase"
                    >
                      Back to Home
                    </Button>
                  </motion.div>
                )}

                {/* 10. IVR CALL SCREEN FOR JIO FALLBACK */}
                {simState === "ivr-call" && (
                  <motion.div 
                    key="ivr-call"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col justify-between h-full bg-[#0E0F12] text-center"
                  >
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-offpay-lime/10 border border-offpay-lime/30 flex items-center justify-center mb-2 animate-pulse">
                        <PhoneCall className="h-7 w-7 text-offpay-lime" />
                      </div>
                      
                      <h4 className="text-sm font-bold text-white mb-0.5">UPI 123PAY IVR</h4>
                      <p className="text-[10px] text-neutral-400 font-mono mb-6">080-4516-3666</p>
                      
                      <div className="text-xs font-mono text-offpay-lime mb-8 font-bold">
                        {formatDuration(callDuration)}
                      </div>

                      {/* Mock Call Keypad Grid */}
                      <div className="grid grid-cols-3 gap-y-4 gap-x-8 text-neutral-400 text-xs mb-8">
                        <div className="flex flex-col items-center opacity-40">
                          <span className="p-2.5 rounded-full bg-white/5 font-sans">🎤</span>
                          <span className="text-[9px] mt-1">Mute</span>
                        </div>
                        <div className="flex flex-col items-center text-offpay-lime">
                          <span className="p-2.5 rounded-full bg-offpay-lime/10 border border-offpay-lime/20 font-bold font-sans">📱</span>
                          <span className="text-[9px] mt-1">Keypad</span>
                        </div>
                        <div className="flex flex-col items-center text-offpay-lime">
                          <span className="p-2.5 rounded-full bg-offpay-lime/10 border border-offpay-lime/20 font-sans">🔊</span>
                          <span className="text-[9px] mt-1">Speaker</span>
                        </div>
                      </div>

                      {/* Live Dynamic Audio Subtitle/Script box */}
                      <div className="w-full p-4 rounded-2xl bg-neutral-900 border border-white/5 min-h-[72px] flex items-center justify-center text-left">
                        <p className="text-[10px] leading-relaxed text-neutral-200 font-sans">
                          {ivrStep === 0 && (
                            <span className="animate-pulse">🔊 "Welcome to UPI 123PAY. Press 1 to transfer money or 2 to check balance..."</span>
                          )}
                          {ivrStep === 1 && (
                            <span>
                              {simFlow === "payment" 
                                ? `🔊 "Paying ₹${amount} to merchant@upi. Please enter your 4-digit UPI PIN to confirm."`
                                : '🔊 "Selected: State Bank of India. Please enter your 4-digit UPI PIN to confirm."'}
                            </span>
                          )}
                          {ivrStep === 2 && (
                            <span className="text-offpay-lime font-semibold flex items-center gap-1.5">
                              <span>🔑 "Entering PIN securely:"</span>
                              <span className="font-mono text-xs tracking-widest text-white">••••</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <Button 
                      onClick={resetSimulator}
                      className="bg-red-600/90 hover:bg-red-700 text-white font-bold w-full py-4 rounded-xl text-xs uppercase flex items-center justify-center gap-2"
                    >
                      <span className="text-sm font-sans">❌</span> End Call
                    </Button>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
            
            {/* Mock Bottom Navigation Bar inside phone */}
            <div className="h-10 bg-[#0E0F12] border-t border-white/5 flex justify-around items-center px-4 select-none">
              <div onClick={resetSimulator} className="cursor-pointer p-2 flex flex-col items-center text-neutral-500 hover:text-white">
                <span className="h-1 w-8 rounded bg-neutral-700" />
              </div>
            </div>
          </motion.div>
          </div>
        </div>
      </section>

      {/* Infinite Scrolling Supported Banks Reel */}
      <section className="relative z-10 border-y border-white/5 bg-black/40 py-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-6 text-center">
          <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-[0.25em]">
            Supported Banks & Financial Institutions
          </span>
        </div>
        <div className="w-full px-6">
          <LogoLoop logos={bankLogos} speed={50} className="w-full" logoHeight={32} gap={48} fadeOut scaleOnHover />
        </div>
      </section>

      {/* Feature Grid Section wrapped in Spotlight Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/5" id="features">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Engineered for Resilience</h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white">Full-Featured UPI. Zero Web Connection.</h3>
          <p className="mt-4 text-offpay-text-secondary">
            Traditional payments fail when signals drop. OffPay ensures you stay connected directly to banking portals via operator towers.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Offline Payments */}
          <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
              <Smartphone className="h-5 w-5 text-offpay-lime" />
            </div>
            <h4 className="text-base font-bold text-white">VPA Payments</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed">
              Send payments instantly to any virtual payment address (VPA) or mobile number without any active GPRS connection.
            </p>
          </SpotlightCard>

          {/* Card 2: Scan QR */}
          <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
              <QrCode className="h-5 w-5 text-offpay-lime" />
            </div>
            <h4 className="text-base font-bold text-white">Scan & Pay QR</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed">
              OffPay scans QR codes using local computer vision models, extracts UPI payload variables, and initiates the payment sequence offline.
            </p>
          </SpotlightCard>

          {/* Card 3: SQLCipher encryption */}
          <SpotlightCard className="p-6 text-left space-y-4 hover:border-offpay-lime/20 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-offpay-lime/10 flex items-center justify-center">
              <Lock className="h-5 w-5 text-offpay-lime" />
            </div>
            <h4 className="text-base font-bold text-white">SQLCipher Security</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed">
              Your PIN is never cached. Transaction logs are encrypted locally using industrial-grade SQLCipher derived from biometric prompts.
            </p>
          </SpotlightCard>

          {/* Card 4: Auto & Manual Modes */}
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

      {/* Network Compatibility Tool Section wrapped in Spotlight Card */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/5 text-center" id="carrier-check">
        <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Operator Support</h2>
        <h3 className="text-3xl font-extrabold text-white mb-6">Check Network Compatibility</h3>
        <p className="text-offpay-text-secondary max-w-xl mx-auto mb-10 text-sm">
          Select your network provider below to see if your carrier supports the secure *99# USSD channel:
        </p>

        {/* Carrier Select Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {(["Airtel", "Vi", "BSNL", "Jio"] as const).map((carrierName) => (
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

        {/* Compatibility Output Panel */}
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
                      {checkedCarrier} fully hosts the NUUP service. Standard session cost is ₹0.50 (TRAI-capped), charged by your operator. OffPay works seamlessly with dialer prefixes.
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
                        Jio operates as a pure 4G/5G data network and lacks GSM USSD control channels. However, **Jio users can pay completely offline using the UPI 123PAY IVR channel**.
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

      {/* UPI 123PAY Technologies alternatives Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/5" id="123pay-channels">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Instant Payments on Any Phone</h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white">UPI 123PAY Alternatives</h3>
          <p className="mt-4 text-offpay-text-secondary leading-relaxed">
            UPI 123PAY is an instant payment system by NPCI for feature phone and offline users, allowing secure transactions via four technology channels.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Channel 1: IVR calling */}
          <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
            <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">01. IVR VOICE</span>
            <h4 className="text-lg font-bold text-white">Interactive Voice Response</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
              Dial a secure IVR payment number (e.g. 08045163666). Complete onboarding, check balance, and make payments via voice prompts and DTMF menu selections.
            </p>
          </SpotlightCard>

          {/* Channel 2: App Functionality */}
          <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
            <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">02. APP IN PHONE</span>
            <h4 className="text-lg font-bold text-white">Feature Phone Apps</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
              Utilize native Java or KaiOS applications (like JioPay) running on feature phones to perform secure visual UPI checkouts without standard internet connections.
            </p>
          </SpotlightCard>

          {/* Channel 3: Missed Call */}
          <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
            <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">03. MISSED CALL</span>
            <h4 className="text-lg font-bold text-white">Missed Call Verification</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
              Give a missed call to a merchant's phone number. Receive an automated callback prompt instantly requesting your UPI PIN to authorize and complete the transfer.
            </p>
          </SpotlightCard>

          {/* Channel 4: Sound based */}
          <SpotlightCard className="p-6 text-left space-y-4 border border-white/5 hover:border-offpay-lime/20 transition-all duration-300">
            <span className="text-[10px] font-mono font-bold text-offpay-lime tracking-widest uppercase">04. SOUND WAVES</span>
            <h4 className="text-lg font-bold text-white">Proximity Sound Payments</h4>
            <p className="text-xs text-offpay-text-secondary leading-relaxed font-indic">
              Make contactless offline payments using secure proximity sound wave frequencies transmitted between devices, enabling fast merchant checkouts.
            </p>
          </SpotlightCard>
        </div>
      </section>

      {/* Step by Step Timeline ("How it Works") */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-24 border-t border-white/5" id="how-it-works">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Visualizing The Process</h2>
          <h3 className="text-3xl font-extrabold text-white">How Offline Transactions Travel</h3>
        </div>

        <div className="relative border-l border-white/10 ml-4 md:ml-32 space-y-12 max-w-3xl md:mx-auto">
          
          {/* Step 1 */}
          <div className="relative pl-8">
            <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
              <span className="text-[10px] font-bold text-offpay-lime font-mono">1</span>
            </div>
            <h4 className="text-base font-bold text-white">Initiate Offline Action</h4>
            <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed font-indic">
              Scan a vendor QR code or manually enter a recipient UPI VPA. The OffPay application parses the metadata variables entirely on your local CPU.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative pl-8">
            <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
              <span className="text-[10px] font-bold text-offpay-lime font-mono">2</span>
            </div>
            <h4 className="text-base font-bold text-white">Translate into USSD String</h4>
            <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed font-indic">
              OffPay automatically builds the structured telecom instructions (e.g. <span className="text-white font-mono">*99*1*3#</span>) bypassing standard internet routers.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative pl-8">
            <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
              <span className="text-[10px] font-bold text-offpay-lime font-mono">3</span>
            </div>
            <h4 className="text-base font-bold text-white">Submit to Secure NPCI Gateway</h4>
            <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed font-indic">
              Your local phone carrier relays the USSD packets securely to NPCI. You authorize the transaction by entering your UPI PIN directly on the screen.
            </p>
          </div>

          {/* Step 4 */}
          <div className="relative pl-8">
            <div className="absolute -left-3 top-1.5 h-6 w-6 rounded-full bg-black border-2 border-offpay-lime flex items-center justify-center">
              <span className="text-[10px] font-bold text-offpay-lime font-mono">4</span>
            </div>
            <h4 className="text-base font-bold text-white">Encrypted Receipts Sync</h4>
            <p className="text-xs text-offpay-text-secondary mt-1 max-w-xl leading-relaxed font-indic">
              The response confirms in seconds. OffPay records the history log in local SQLCipher storage, offering optional cloud sync once connection restores.
            </p>
          </div>

        </div>
      </section>

      {/* Demo Video Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-24 border-t border-white/5 text-center" id="demo-video">
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Video Walkthrough</h2>
          <h3 className="text-3xl font-extrabold text-white">See OffPay in Action</h3>
          <p className="mt-4 text-offpay-text-secondary text-sm leading-relaxed">
            Watch a quick demonstration of how OffPay initiates payments and synchronizes logs without cellular mobile data.
          </p>
        </div>

        {/* Video Player Mockup */}
        <div className="relative group max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/10 bg-neutral-950/80 shadow-2xl aspect-video flex items-center justify-center cursor-pointer lime-glow">
          {/* Blurred Background Video Frame */}
          <img 
            src="/demo_video_thumbnail.png" 
            alt="OffPay App Demo Video Preview" 
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-[1.02] transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/20 z-10" />

          {/* Interactive Play Button */}
          <div className="relative z-20 flex flex-col items-center gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-offpay-lime text-black flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-white transition-all duration-300 ease-out">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="currentColor" 
                className="h-8 w-8 ml-1"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <span className="text-xs sm:text-sm font-bold tracking-widest uppercase text-white drop-shadow-md">
              Watch Demo (1:30)
            </span>
          </div>

          {/* Mock Player Control Overlay */}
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

      {/* FAQ Accordion Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/5" id="faq">
        <div className="text-center mb-16">
          <h2 className="text-xs uppercase tracking-widest font-mono text-offpay-lime mb-3">Have Questions?</h2>
          <h3 className="text-3xl font-extrabold text-white">Frequently Asked Questions</h3>
        </div>

        <div className="space-y-4 max-w-2xl mx-auto">
          {[
            {
              q: "How does OffPay operate without internet?",
              a: "OffPay leverages the official *99# USSD channel created by the National Payments Corporation of India (NPCI). This channel runs over the GSM voice network, allowing transactions to complete via simple cellular signals, even when mobile data or Wi-Fi is entirely unavailable."
            },
            {
              q: "Are there any hidden transaction charges?",
              a: "Telecom operators charge a minimal fee for USSD sessions (typically ₹0.50 per session, capped by TRAI at ₹0.50). OffPay itself is completely free, open-source, and does not charge any service fees."
            },
            {
              q: "Is it secure to enter my UPI PIN?",
              a: "Yes. Your UPI PIN is entered directly in the secure telecom USSD prompt, which goes directly to your bank via NPCI. OffPay never sees, stores, or transmits your UPI PIN. Your transaction history is stored locally on your device in a database encrypted with SQLCipher."
            },
            {
              q: "Can I use OffPay on a Jio SIM?",
              a: "No, Jio is a 4G/5G data-only network and does not support standard GSM USSD voice channels. OffPay will detect if you are on Jio and prompt you to select a secondary SIM (Airtel, Vi, or BSNL) if available."
            }
          ].map((faq, index) => (
            <div 
              key={index}
              className="border border-white/5 rounded-2xl overflow-hidden glass-panel"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none hover:bg-white/5 transition-colors"
              >
                {/* FAQ questions with subtle text sweep on hover */}
                <span className="text-xs font-bold text-white hover:text-offpay-lime transition-colors">
                  {faq.q}
                </span>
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

      {/* Footer Section */}
      <footer className="relative z-10 border-t border-white/5 bg-black px-6 py-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-white">Off<span className="text-offpay-lime font-light">Pay</span></span>
            <span className="text-[10px] text-neutral-500 font-mono">© 2026. MIT License.</span>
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
