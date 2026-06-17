/**
 * OffPay API Client Layer
 * Links the Next.js Frontend Dashboard and Login screens to the Cloudflare Workers + D1 backend database.
 * If NEXT_PUBLIC_API_URL is undefined, it falls back to mock simulation mode.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || ""

export const isLiveMode = (): boolean => {
  return API_URL !== ""
}

// Local Storage Helper keys
const TOKEN_KEY = "offpay_session_token"
const USER_KEY = "offpay_session_user"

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

export const api = {
  // Get active session token
  getToken: (): string | null => {
    if (typeof window === "undefined") return null
    return localStorage.getItem(TOKEN_KEY)
  },

  // Set active session token
  setToken: (token: string, user: any) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  // Clear active session
  clearSession: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  // Get active user info
  getUser: (): any | null => {
    if (typeof window === "undefined") return null
    const user = localStorage.getItem(USER_KEY)
    return user ? JSON.parse(user) : null
  },

  // Send Phone OTP code
  sendOtp: async (phone: string): Promise<{ success: boolean; code?: string; error?: string }> => {
    if (!isLiveMode()) {
      // Mock mode fallback
      return { success: true, code: "1234" }
    }

    try {
      const res = await fetch(`${API_URL}/auth/phone/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to send OTP" }
      }
      // Return the mock code in development/testing mode
      return { success: true, code: data.code }
    } catch (e: any) {
      return { success: false, error: e.message || "Network error" }
    }
  },

  // Verify Phone OTP code
  verifyOtp: async (phone: string, code: string): Promise<{ success: boolean; error?: string }> => {
    if (!isLiveMode()) {
      // Mock mode fallback
      api.setToken("mock-jwt-token", { phone, id: "mock-uid-123" })
      return { success: true }
    }

    try {
      const res = await fetch(`${API_URL}/auth/phone/verify`, {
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
      return { success: false, error: e.message || "Network error" }
    }
  },

  // Synchronize local payees with the D1 cloud database
  syncPayees: async (payees: PayeeSyncItem[]): Promise<{ success: boolean; count?: number; error?: string }> => {
    if (!isLiveMode()) {
      return { success: true, count: payees.length }
    }

    const token = api.getToken()
    if (!token) {
      return { success: false, error: "Unauthorized session" }
    }

    try {
      const res = await fetch(`${API_URL}/sync/payees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ payees }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Payee sync failed" }
      }
      return { success: true, count: data.count }
    } catch (e: any) {
      return { success: false, error: e.message || "Network error" }
    }
  },

  // Synchronize local transactions with the D1 cloud database
  syncTransactions: async (transactions: TransactionSyncItem[]): Promise<{ success: boolean; count?: number; error?: string }> => {
    if (!isLiveMode()) {
      return { success: true, count: transactions.length }
    }

    const token = api.getToken()
    if (!token) {
      return { success: false, error: "Unauthorized session" }
    }

    // Format transaction payload to match D1 DB schema naming ('carrierText' in backend)
    const formattedTransactions = transactions.map(t => ({
      id: t.id,
      amount: t.amount,
      vpa: t.vpa,
      note: t.note,
      status: t.status,
      carrierText: t.carrier,
      refId: t.refId,
      createdAt: t.createdAt
    }))

    try {
      const res = await fetch(`${API_URL}/sync/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ transactions: formattedTransactions }),
      })
      const data = await res.json() as any
      if (!res.ok) {
        return { success: false, error: data.error || "Transaction sync failed" }
      }
      return { success: true, count: data.count }
    } catch (e: any) {
      return { success: false, error: e.message || "Network error" }
    }
  }
}
