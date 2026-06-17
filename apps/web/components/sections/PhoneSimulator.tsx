"use client"

import React, { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useCarrier } from "./CarrierContext"
import {
  Smartphone,
  QrCode,
  ArrowLeft,
  Camera,
  CreditCard,
  Check,
  PhoneCall,
  Signal,
  ShieldCheck,
} from "lucide-react"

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

const formatDuration = (sec: number) => {
  const mins = Math.floor(sec / 60).toString().padStart(2, "0")
  const secs = (sec % 60).toString().padStart(2, "0")
  return `${mins}:${secs}`
}

export default function PhoneSimulator() {
  const { checkedCarrier } = useCarrier()

  const [simState, setSimState] = useState<SimState>("home")
  const [upiId, setUpiId] = useState("")
  const [amount, setAmount] = useState("500")
  const [pin, setPin] = useState("")
  const [simFlow, setSimFlow] = useState<"payment" | "balance">("payment")
  const [ivrStep, setIvrStep] = useState(0)
  const [callDuration, setCallDuration] = useState(0)

  const resetSimulator = useCallback(() => {
    setSimState("home")
    setUpiId("")
    setAmount("500")
    setPin("")
    setSimFlow("payment")
    setIvrStep(0)
    setCallDuration(0)
  }, [])

  const runAutoSimulation = useCallback(
    (flow: SimState) => {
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
    },
    [checkedCarrier]
  )

  const handleVpaSubmit = useCallback(() => {
    if (!upiId) return
    setSimState("amount-input")
  }, [upiId])

  const handleAmountSubmit = useCallback(() => {
    setSimState("dialing")
    setTimeout(() => {
      if (checkedCarrier === "Jio") {
        setSimState("ivr-call")
      } else {
        setSimState("ussd-pin")
      }
    }, 1500)
  }, [checkedCarrier])

  const handleUssdMenuSubmit = useCallback(() => {
    setSimState("ussd-pin")
  }, [])

  const handlePinSubmit = useCallback(() => {
    setSimState("success")
  }, [])

  useEffect(() => {
    let timer: NodeJS.Timeout
    let durationTimer: NodeJS.Timeout

    if (simState === "ivr-call") {
      setIvrStep(0)
      setCallDuration(1)

      durationTimer = setInterval(() => {
        setCallDuration((prev) => prev + 1)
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

  return (
    <div className="md:col-span-5 flex justify-center items-center w-full py-4 overflow-hidden" id="demo">
      <div className="scale-[0.82] min-[375px]:scale-90 sm:scale-100 origin-center py-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative w-[320px] h-[640px] rounded-[48px] border-[12px] border-neutral-800 bg-[#0E0F12] shadow-2xl overflow-hidden flex flex-col lime-glow"
        >
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/0 via-white/5 to-white/0 z-40 rounded-[36px]" />

          <div className="h-7 bg-[#0E0F12] flex items-center justify-between px-6 z-30 select-none border-b border-white/5">
            <span className="text-[10px] font-medium text-neutral-400">9:41</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-offpay-lime font-mono">
                {checkedCarrier} • {checkedCarrier === "Jio" ? "LTE" : "GSM"}
              </span>
              <Signal className="h-3 w-3 text-offpay-lime" />
            </div>
          </div>

          <div className="flex-1 overflow-hidden relative flex flex-col text-left">
            <AnimatePresence mode="wait">
              {simState === "home" && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-5 flex flex-col h-full bg-[#0E0F12]"
                >
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-lg font-black text-white">
                      Off<span className="text-offpay-lime">Pay</span>
                    </span>
                    <div className="h-2 w-2 rounded-full bg-offpay-lime animate-ping" />
                  </div>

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

              {simState === "scan-qr" && (
                <motion.div
                  key="scan-qr"
                  initial={{ x: 300, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -300, opacity: 0 }}
                  className="flex flex-col h-full bg-black relative"
                >
                  <div className="absolute inset-0 flex flex-col justify-between p-5 z-20">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={resetSimulator}
                        className="text-white/80 hover:text-white bg-black/40 backdrop-blur-md p-1.5 rounded-full"
                      >
                        <ArrowLeft className="h-4.5 w-4.5" />
                      </button>
                      <span className="text-xs font-bold text-white bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-full">
                        Scanning UPI QR Code
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 flex items-center justify-center relative p-6 overflow-hidden">
                    <div className="w-[180px] h-[180px] border-2 border-dashed border-offpay-lime rounded-2xl relative z-10 flex items-center justify-center bg-black/10">
                      <Camera className="h-8 w-8 text-offpay-lime opacity-40 animate-pulse" />
                      <motion.div
                        animate={{ y: [-80, 80] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        className="absolute left-0 right-0 h-0.5 bg-offpay-lime shadow-[0_0_8px_#C5F542]"
                      />
                    </div>
                    <div className="absolute bottom-8 left-0 right-0 text-center px-4">
                      <span className="text-[10px] text-neutral-400 bg-neutral-900/80 px-3 py-1.5 rounded-full inline-block">
                        Bypasses internet, scanning local QR
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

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
                      : simFlow === "payment"
                      ? "*99*1*3#"
                      : "*99*3#"}
                  </div>
                  <div className="text-xs text-neutral-500 max-w-[200px] leading-relaxed">
                    {checkedCarrier === "Jio"
                      ? "Calling UPI 123PAY IVR secure lines. Please wait..."
                      : "Converting request into GSM voice channel signals. Please wait..."}
                  </div>
                </motion.div>
              )}

              {simState === "ussd-menu" && (
                <motion.div
                  key="ussd-menu"
                  className="h-full bg-[#0E0F12] relative flex flex-col justify-end p-4"
                >
                  <div className="absolute inset-0 p-4 opacity-10 flex flex-col gap-4 pointer-events-none">
                    <div className="h-6 w-1/3 bg-white rounded" />
                    <div className="h-24 w-full bg-white rounded" />
                  </div>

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
                      <button onClick={resetSimulator} className="px-2 py-1 hover:bg-white/5 rounded">
                        CANCEL
                      </button>
                      <button onClick={handleUssdMenuSubmit} className="px-2 py-1 hover:bg-white/5 rounded">
                        SEND
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {simState === "ussd-pin" && (
                <motion.div
                  key="ussd-pin"
                  className="h-full bg-[#0E0F12] relative flex flex-col justify-end p-4"
                >
                  <div className="absolute inset-0 p-4 opacity-10 flex flex-col gap-4 pointer-events-none">
                    <div className="h-6 w-1/3 bg-white rounded" />
                  </div>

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
                      <button onClick={resetSimulator} className="px-2 py-1 hover:bg-white/5 rounded">
                        CANCEL
                      </button>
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

              {simState === "success" && (
                <motion.div
                  key="success"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-5 flex flex-col justify-between h-full bg-[#0E0F12]"
                >
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 150, damping: 12 }}
                      className="w-16 h-16 rounded-full bg-offpay-lime/15 border-2 border-offpay-lime flex items-center justify-center mb-6"
                    >
                      <Check className="h-8 w-8 text-offpay-lime stroke-[3]" />
                    </motion.div>

                    <span className="text-[10px] font-bold text-offpay-lime uppercase tracking-widest mb-1">
                      TRANSACTION SECURED
                    </span>
                    <h3 className="text-lg font-black text-white mb-6">Payment Success!</h3>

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

                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">
                      SBI ACCOUNT BALANCE
                    </span>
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

                    <div className="w-full p-4 rounded-2xl bg-neutral-900 border border-white/5 min-h-[72px] flex items-center justify-center text-left">
                      <p className="text-[10px] leading-relaxed text-neutral-200 font-sans">
                        {ivrStep === 0 && (
                          <span className="animate-pulse">
                            🔊 &quot;Welcome to UPI 123PAY. Press 1 to transfer money or 2 to check balance...&quot;
                          </span>
                        )}
                        {ivrStep === 1 && (
                          <span>
                            {simFlow === "payment"
                              ? `🔊 &quot;Paying ₹${amount} to merchant@upi. Please enter your 4-digit UPI PIN to confirm.&quot;`
                              : '🔊 &quot;Selected: State Bank of India. Please enter your 4-digit UPI PIN to confirm.&quot;'}
                          </span>
                        )}
                        {ivrStep === 2 && (
                          <span className="text-offpay-lime font-semibold flex items-center gap-1.5">
                            <span>🔑 &quot;Entering PIN securely:&quot;</span>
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

          <div className="h-10 bg-[#0E0F12] border-t border-white/5 flex justify-around items-center px-4 select-none">
            <div onClick={resetSimulator} className="cursor-pointer p-2 flex flex-col items-center text-neutral-500 hover:text-white">
              <span className="h-1 w-8 rounded bg-neutral-700" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
