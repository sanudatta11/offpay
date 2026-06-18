/* eslint-disable @typescript-eslint/no-explicit-any */

const API_URL = process.env.NEXT_PUBLIC_API_URL || ""

const TOKEN_KEY = "offpay_session_token"
const USER_KEY = "offpay_session_user"

const ssrSafeStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === "undefined") return null
    return localStorage.getItem(key)
  },
  setItem: (key: string, value: string) => {
    if (typeof window === "undefined") return
    localStorage.setItem(key, value)
  },
  removeItem: (key: string) => {
    if (typeof window === "undefined") return
    localStorage.removeItem(key)
  },
}

export const isLiveMode = (): boolean => {
  return API_URL !== ""
}

export interface PayeeSyncItem {
  id: string
  name: string
  vpa: string
  createdAt: string
}

export interface TransactionSyncItem {
  id: string
  amount: number
  vpa: string
  note: string
  status: string
  carrier: string
  refId: string
  createdAt: string
}

async function fetchWithTimeout(input: RequestInfo, init: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(input, { ...init, signal: controller.signal })
    return response
  } finally {
    clearTimeout(timeoutId)
  }
}

export interface TransactionResponseItem {
  id: string
  vpa: string
  amount: number
  note: string | null
  status: string
  carrierText: string | null
  refId: string | null
  createdAt: string
}

export interface PayeeResponseItem {
  id: string
  name: string
  vpa: string
  createdAt: string
}

const getAuthHeaders = (): Record<string, string> => {
  const token = ssrSafeStorage.getItem(TOKEN_KEY)
  if (!token) return {}
  return { "Authorization": `Bearer ${token}` }
}

export const api = {
  getToken: (): string | null => {
    return ssrSafeStorage.getItem(TOKEN_KEY)
  },

  setToken: (token: string, user: any) => {
    ssrSafeStorage.setItem(TOKEN_KEY, token)
    ssrSafeStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  clearSession: () => {
    ssrSafeStorage.removeItem(TOKEN_KEY)
    ssrSafeStorage.removeItem(USER_KEY)
  },

  getUser: (): any | null => {
    const user = ssrSafeStorage.getItem(USER_KEY)
    return user ? JSON.parse(user) : null
  },

  sendOtp: async (phone: string): Promise<{ success: boolean; code?: string; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 600))
      return { success: true, code: "1234" }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/auth/phone/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to send OTP" }
      }
      return { success: true, code: data.code }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  verifyOtp: async (phone: string, code: string): Promise<{ success: boolean; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 400))
      api.setToken("mock-jwt-token", { phone, id: "mock-uid-123" })
      return { success: true }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/auth/phone/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Verification failed" }
      }
      if (data.token) {
        api.setToken(data.token, data.user)
        return { success: true }
      }
      return { success: false, error: "No token returned from server" }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  syncPayees: async (payees: PayeeSyncItem[]): Promise<{ success: boolean; count?: number; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 300))
      return { success: true, count: payees.length }
    }

    const token = api.getToken()
    if (!token) {
      return { success: false, error: "Unauthorized session" }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/sync/payees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ payees }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Payee sync failed" }
      }
      return { success: true, count: data.count }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  syncTransactions: async (transactions: TransactionSyncItem[]): Promise<{ success: boolean; count?: number; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 300))
      return { success: true, count: transactions.length }
    }

    const token = api.getToken()
    if (!token) {
      return { success: false, error: "Unauthorized session" }
    }

    const formattedTransactions = transactions.map(t => ({
      id: t.id,
      amount: t.amount,
      vpa: t.vpa,
      note: t.note,
      status: t.status,
      carrierText: t.carrier,
      refId: t.refId,
      createdAt: t.createdAt,
    }))

    try {
      const res = await fetchWithTimeout(`${API_URL}/sync/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ transactions: formattedTransactions }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Transaction sync failed" }
      }
      return { success: true, count: data.count }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  fetchTransactions: async (): Promise<{ success: boolean; transactions?: TransactionResponseItem[]; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 200))
      return { success: true, transactions: [] }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/sync/transactions`, {
        method: "GET",
        headers: { ...getAuthHeaders() },
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to fetch transactions" }
      }
      return { success: true, transactions: data.transactions }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  fetchPayees: async (): Promise<{ success: boolean; payees?: PayeeResponseItem[]; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 200))
      return { success: true, payees: [] }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/sync/payees`, {
        method: "GET",
        headers: { ...getAuthHeaders() },
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to fetch payees" }
      }
      return { success: true, payees: data.payees }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },

  exportPdf: async (): Promise<{ success: boolean; error?: string }> => {
    if (!isLiveMode()) {
      await new Promise((r) => setTimeout(r, 400))
      return { success: true }
    }

    const token = api.getToken()
    if (!token) {
      return { success: false, error: "Unauthorized session" }
    }

    try {
      const res = await fetchWithTimeout(`${API_URL}/export/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Export failed" }
      }
      return { success: true }
    } catch (e: any) {
      if (e.name === "AbortError") return { success: false, error: "Request timed out" }
      return { success: false, error: e.message || "Network error" }
    }
  },
}
