"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import SpotlightCard from "@/components/reactbits/Components/SpotlightCard"
import ShinyText from "@/components/reactbits/TextAnimations/ShinyText"
import { api } from "@/lib/api"
import { 
  CreditCard, 
  LogOut, 
  Mail, 
  Plus, 
  RefreshCw, 
  Search, 
  ShieldCheck, 
  Trash2, 
  User, 
  Users, 
  Wifi 
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface DashboardTransaction {
  id: string
  vpa: string
  amount: number
  note: string
  status: string
  carrier: string
  refId: string
  createdAt: string
}

interface DashboardPayee {
  id: string
  name: string
  vpa: string
  createdAt: string
}

export default function Dashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"transactions" | "payees">("transactions")
  const [transactions, setTransactions] = useState<DashboardTransaction[]>([])
  const [payees, setPayees] = useState<DashboardPayee[]>([])

  // Search query states
  const [txSearch, setTxSearch] = useState("")
  const [payeeSearch, setPayeeSearch] = useState("")

  // Add payee modal/form states
  const [showAddPayee, setShowAddPayee] = useState(false)
  const [newPayeeName, setNewPayeeName] = useState("")
  const [newPayeeVpa, setNewPayeeVpa] = useState("")

  // Sync animation states
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState("Loading...")

  // Report notification state
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMsg, setNotificationMsg] = useState("")

  const [userPhone, setUserPhone] = useState("")

  // Fetch data on mount
  useEffect(() => {
    const token = api.getToken()
    if (!token) {
      router.push("/login")
      return
    }
    const user = api.getUser()
    if (user && user.phone) {
      setUserPhone(`+91 ${user.phone}`)
    }
    loadData()
  }, [router])

  const loadData = async () => {
    const [txRes, payeeRes] = await Promise.all([
      api.fetchTransactions(),
      api.fetchPayees(),
    ])
    if (txRes.success && txRes.transactions) {
      setTransactions(txRes.transactions.map((t) => ({
        id: t.id,
        vpa: t.vpa,
        amount: t.amount,
        note: t.note || "",
        status: t.status === "Success" ? "Success" : t.status,
        carrier: t.carrierText || "",
        refId: t.refId || "",
        createdAt: t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "",
      })))
      setSyncStatus(`Synced ${txRes.transactions.length} records`)
    }
    if (payeeRes.success && payeeRes.payees) {
      setPayees(payeeRes.payees.map((p) => ({
        id: p.id,
        name: p.name,
        vpa: p.vpa,
        createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : "",
      })))
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    
    // Sync local lists to D1 backend endpoints
    const payeeRes = await api.syncPayees(payees)
    const txRes = await api.syncTransactions(transactions)
    
    setIsSyncing(false)
    if (payeeRes.success && txRes.success) {
      setSyncStatus("Synced just now")
      triggerNotification("E2E encrypted synchronization completed successfully!")
    } else {
      const errorMsg = payeeRes.error || txRes.error || "Synchronization partially failed"
      triggerNotification(`Sync failed: ${errorMsg}`)
    }
  }

  const triggerNotification = (msg: string) => {
    setNotificationMsg(msg)
    setShowNotification(true)
    setTimeout(() => {
      setShowNotification(false)
    }, 4000)
  }

  const handleAddPayee = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPayeeName || !newPayeeVpa) return
    
    const newPayee = {
      id: `p-${Date.now()}`,
      name: newPayeeName,
      vpa: newPayeeVpa,
      createdAt: new Date().toISOString().split("T")[0]
    }
    
    setPayees([newPayee, ...payees])
    setNewPayeeName("")
    setNewPayeeVpa("")
    setShowAddPayee(false)
    triggerNotification(`Payee "${newPayee.name}" added to cloud sync checklist.`)
  }

  const handleDeletePayee = (id: string) => {
    const deleted = payees.find(p => p.id === id)
    setPayees(payees.filter(p => p.id !== id))
    if (deleted) {
      triggerNotification(`Payee "${deleted.name}" removed from local sync cache.`)
    }
  }

  const handleExportPdf = async () => {
    triggerNotification("Compiling transaction history and sending via email...")
    const res = await api.exportPdf()
    if (res.success) {
      triggerNotification("Transaction history compiled into PDF and emailed via Resend!")
    } else {
      triggerNotification(`Export failed: ${res.error || "Unknown error"}`)
    }
  }

  const handleLogout = () => {
    api.clearSession()
    router.push("/logout")
  }

  // Filters
  const filteredTransactions = transactions.filter(t => 
    t.vpa.toLowerCase().includes(txSearch.toLowerCase()) || 
    t.note.toLowerCase().includes(txSearch.toLowerCase()) ||
    t.refId.toLowerCase().includes(txSearch.toLowerCase())
  )

  const filteredPayees = payees.filter(p => 
    p.name.toLowerCase().includes(payeeSearch.toLowerCase()) ||
    p.vpa.toLowerCase().includes(payeeSearch.toLowerCase())
  )

  return (
    <main className="min-h-screen bg-black text-white font-sans flex flex-col relative">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-6 left-1/2 -translate-x-1/2 z-50 glass-panel border border-offpay-lime/20 px-6 py-3.5 rounded-2xl flex items-center gap-3 shadow-2xl"
          >
            <ShieldCheck className="h-5 w-5 text-offpay-lime" />
            <span className="text-xs font-semibold text-white">{notificationMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dashboard Top Header */}
      <header className="w-full glass-panel border-b border-white/5 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xl font-black text-white hover:opacity-90">
              Off<span className="text-offpay-lime font-light">Pay</span>
            </Link>
            <span className="text-[10px] bg-neutral-900 border border-white/10 px-2 py-0.5 rounded text-neutral-400 font-mono">
              Web Dashboard
            </span>
          </div>

          <div className="flex items-center gap-6">
            {/* Sync status widget */}
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[10px] text-neutral-400 font-mono">
                {isSyncing ? (
                  <ShinyText text="Synchronizing..." speed={3} />
                ) : (
                  <span>{syncStatus}</span>
                )}
              </span>
              <button 
                onClick={handleSync}
                disabled={isSyncing}
                className="p-1.5 rounded-lg hover:bg-white/5 border border-white/5 text-neutral-400 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-offpay-lime" : ""}`} />
              </button>
            </div>

             {/* Profile Menu */}
            <div className="flex items-center gap-3 border-l border-white/10 pl-6">
              <div className="flex items-center gap-2 text-right">
                <span className="hidden md:block text-xs font-bold text-white">{userPhone}</span>
                <div className="h-8 w-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-offpay-lime" />
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-neutral-900/80 text-neutral-400 hover:text-danger hover:border hover:border-danger/10 transition-colors"
                title="Logout"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 grid md:grid-cols-12 gap-8">
        
        {/* Sidebar / Statistics Panel */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Menu Selection */}
          <div className="p-2 rounded-2xl bg-[#0E0F12] border border-white/5 space-y-1">
            <button
              onClick={() => setActiveTab("transactions")}
              className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                activeTab === "transactions"
                  ? "bg-offpay-lime text-black"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4" />
                Transactions
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono bg-black/10">
                {transactions.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("payees")}
              className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                activeTab === "payees"
                  ? "bg-offpay-lime text-black"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4" />
                Saved Payees
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono bg-black/10">
                {payees.length}
              </span>
            </button>
          </div>

          {/* Sync Stats Summary */}
          <SpotlightCard className="p-5 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">SYNC ENGINE</span>
              <Wifi className="h-4 w-4 text-offpay-lime" />
            </div>

            <div className="space-y-3 text-left">
              <div>
                <span className="text-[10px] text-neutral-500 block">ENCRYPTION PROTOCOL</span>
                <span className="text-xs font-mono text-white font-bold">End-to-End E2EE</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">DIAGNOSTIC TELEMETRY</span>
                <span className="text-xs text-white font-semibold">Opted-Out (Private)</span>
              </div>
              <div className="pt-2">
                <Button 
                  onClick={handleSync}
                  className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-bold py-3.5 h-auto rounded-xl flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-offpay-lime" : ""}`} />
                  Sync Device Cache
                </Button>
              </div>
            </div>
          </SpotlightCard>

        </div>

        {/* Contents Column */}
        <div className="md:col-span-9">
          
          <AnimatePresence mode="wait">
            
            {/* TAB A: TRANSACTION HISTORY */}
            {activeTab === "transactions" && (
              <motion.div
                key="tx-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Search & Export options */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-neutral-500" />
                    <input
                      type="text"
                      placeholder="Search payee VPA, note..."
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      className="w-full bg-[#0E0F12] border border-white/5 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-offpay-lime text-white"
                    />
                  </div>

                  <Button
                    onClick={handleExportPdf}
                    className="w-full sm:w-auto bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-bold py-2.5 h-auto rounded-xl flex items-center justify-center gap-2"
                  >
                    <Mail className="h-4 w-4 text-offpay-lime" />
                    Email History PDF
                  </Button>
                </div>

                {/* Desktop History Table */}
                <div className="rounded-2xl border border-white/5 bg-[#0E0F12] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 bg-neutral-900/50 text-neutral-400 font-bold">
                          <th className="p-4">Payee VPA</th>
                          <th className="p-4">Reference ID</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Carrier</th>
                          <th className="p-4">Note</th>
                          <th className="p-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.length > 0 ? (
                          filteredTransactions.map((tx) => (
                            <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-4 font-mono font-bold text-white">{tx.vpa}</td>
                              <td className="p-4 font-mono text-neutral-400">{tx.refId}</td>
                              <td className="p-4 text-neutral-400">{tx.createdAt}</td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 border border-white/10 text-offpay-lime">
                                  {tx.carrier}
                                </span>
                              </td>
                              <td className="p-4 text-neutral-400">{tx.note}</td>
                              <td className="p-4 text-right font-mono font-extrabold text-white">₹{tx.amount.toFixed(2)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-12 text-center text-neutral-500 font-semibold">
                              No synced transaction logs match search parameters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB B: SAVED PAYEES */}
            {activeTab === "payees" && (
              <motion.div
                key="payees-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Search & Actions */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-neutral-500" />
                    <input
                      type="text"
                      placeholder="Search name or VPA..."
                      value={payeeSearch}
                      onChange={(e) => setPayeeSearch(e.target.value)}
                      className="w-full bg-[#0E0F12] border border-white/5 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-offpay-lime text-white"
                    />
                  </div>

                  <Button
                    onClick={() => setShowAddPayee(!showAddPayee)}
                    className="w-full sm:w-auto bg-offpay-lime text-black hover:bg-offpay-lime-dark text-xs font-bold py-2.5 h-auto rounded-xl flex items-center justify-center gap-2"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    Add Sync Payee
                  </Button>
                </div>

                {/* Add Payee Panel Form */}
                <AnimatePresence>
                  {showAddPayee && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <form onSubmit={handleAddPayee} className="p-5 rounded-2xl border border-white/5 bg-[#0E0F12] space-y-4 max-w-md">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">NEW SYNC PAYEE</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-1">Name</label>
                            <input 
                              type="text" 
                              required
                              value={newPayeeName}
                              onChange={(e) => setNewPayeeName(e.target.value)}
                              placeholder="e.g. Rahul"
                              className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:border-offpay-lime"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-1">UPI VPA</label>
                            <input 
                              type="text" 
                              required
                              value={newPayeeVpa}
                              onChange={(e) => setNewPayeeVpa(e.target.value)}
                              placeholder="rahul@upi"
                              className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:border-offpay-lime"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 text-xs">
                          <button 
                            type="button" 
                            onClick={() => setShowAddPayee(false)} 
                            className="px-4 py-2 border border-white/10 hover:bg-white/5 rounded-xl"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="bg-offpay-lime text-black hover:bg-offpay-lime-dark font-bold px-4 py-2 rounded-xl"
                          >
                            Add Payee
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Payees Table */}
                <div className="rounded-2xl border border-white/5 bg-[#0E0F12] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 bg-neutral-900/50 text-neutral-400 font-bold">
                          <th className="p-4">Payee Name</th>
                          <th className="p-4">UPI VPA</th>
                          <th className="p-4">Date Added</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPayees.length > 0 ? (
                          filteredPayees.map((payee) => (
                            <tr key={payee.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-4 font-bold text-white">{payee.name}</td>
                              <td className="p-4 font-mono text-neutral-400">{payee.vpa}</td>
                              <td className="p-4 text-neutral-400">{payee.createdAt}</td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleDeletePayee(payee.id)}
                                  className="p-2 rounded-lg hover:bg-white/5 text-neutral-500 hover:text-danger transition-colors"
                                  title="Delete Payee"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="p-12 text-center text-neutral-500 font-semibold">
                              No synced payees found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>
    </main>
  )
}
