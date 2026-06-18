import { Hono } from 'hono'
import { jwt, sign } from 'hono/jwt'
import { drizzle } from 'drizzle-orm/d1'
import { eq, and, gt } from 'drizzle-orm'
import * as schema from './db/schema'

export type Env = {
  DB: D1Database
  ENVIRONMENT: string
  RESEND_API_KEY?: string
  SMS_PROVIDER_KEY?: string
  JWT_SECRET: string
}

const app = new Hono<{ Bindings: Env }>()

// Health status check
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    environment: c.env.ENVIRONMENT || 'development',
    timestamp: new Date().toISOString()
  })
})

// Authentication: Generate and Send Phone OTP
app.post('/auth/phone/send-otp', async (c) => {
  const { phone } = await c.req.json<{ phone?: string }>()
  if (!phone || phone.trim().length < 10) {
    return c.json({ error: 'Valid phone number required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  
  // Generate a random 4-digit code
  const code = Math.floor(1000 + Math.random() * 9000).toString()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes expiry

  try {
    await db.insert(schema.otpSessions).values({
      id: crypto.randomUUID(),
      target: phone.trim(),
      channel: 'phone',
      code,
      expiresAt,
      verified: false
    })

    // In production, trigger Firebase Auth / MSG91.
    // For development, we return the generated code in the response for test flow capability.
    return c.json({
      message: 'OTP sent successfully',
      phone,
      code, 
      provider: 'mock-sms'
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to generate OTP', details: error.message }, 500)
  }
})

// Authentication: Verify Phone OTP and return JWT session token
app.post('/auth/phone/verify', async (c) => {
  const { phone, code } = await c.req.json<{ phone?: string; code?: string }>()
  if (!phone || !code) {
    return c.json({ error: 'Phone and code are required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const cleanPhone = phone.trim()

  try {
    // Find active non-expired OTP session
    const session = await db.query.otpSessions.findFirst({
      where: and(
        eq(schema.otpSessions.target, cleanPhone),
        eq(schema.otpSessions.code, code.trim()),
        gt(schema.otpSessions.expiresAt, new Date()),
        eq(schema.otpSessions.verified, false)
      )
    })

    if (!session) {
      return c.json({ error: 'Invalid or expired verification code' }, 401)
    }

    // Mark code as verified
    await db.update(schema.otpSessions)
      .set({ verified: true })
      .where(eq(schema.otpSessions.id, session.id))

    // Find or create user
    let user = await db.query.users.findFirst({
      where: eq(schema.users.phone, cleanPhone)
    })

    if (!user) {
      const newUserId = crypto.randomUUID()
      await db.insert(schema.users).values({
        id: newUserId,
        phone: cleanPhone,
        email: null,
        emailVerified: false
      })
      user = await db.query.users.findFirst({
        where: eq(schema.users.id, newUserId)
      })
    }

    if (!user) {
      return c.json({ error: 'Failed to initialize user session' }, 500)
    }

    // Sign JWT session token (valid for 30 days)
    const token = await sign({
      userId: user.id,
      phone: user.phone,
      exp: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60)
    }, c.env.JWT_SECRET)

    return c.json({
      message: 'OTP verified successfully',
      token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        emailVerified: user.emailVerified
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Verification failed', details: error.message }, 500)
  }
})

// Authentication: Generate and Send Email OTP
app.post('/auth/email/send-otp', async (c) => {
  const { email } = await c.req.json<{ email?: string }>()
  if (!email || !email.includes('@')) {
    return c.json({ error: 'Valid email required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const code = Math.floor(1000 + Math.random() * 9000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes expiry

  try {
    await db.insert(schema.otpSessions).values({
      id: crypto.randomUUID(),
      target: email.trim(),
      channel: 'email',
      code,
      expiresAt,
      verified: false
    })

    // In production, trigger Resend Email provider.
    return c.json({ message: 'Email OTP sent successfully', email, code })
  } catch (error: any) {
    return c.json({ error: 'Failed to send email OTP', details: error.message }, 500)
  }
})

// Authentication: Verify Email OTP
app.post('/auth/email/verify', async (c) => {
  const { email, code } = await c.req.json<{ email?: string; code?: string }>()
  if (!email || !code) {
    return c.json({ error: 'Email and code are required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const cleanEmail = email.trim()

  try {
    const session = await db.query.otpSessions.findFirst({
      where: and(
        eq(schema.otpSessions.target, cleanEmail),
        eq(schema.otpSessions.code, code.trim()),
        gt(schema.otpSessions.expiresAt, new Date()),
        eq(schema.otpSessions.verified, false)
      )
    })

    if (!session) {
      return c.json({ error: 'Invalid or expired email OTP' }, 401)
    }

    await db.update(schema.otpSessions)
      .set({ verified: true })
      .where(eq(schema.otpSessions.id, session.id))

    return c.json({ message: 'Email verified successfully', email: cleanEmail })
  } catch (error: any) {
    return c.json({ error: 'Email verification failed', details: error.message }, 500)
  }
})

// Configure JWT Middleware protection for synchronization and exports routes
app.use('/sync/*', async (c, next) => {
  const authMiddleware = jwt({ secret: c.env.JWT_SECRET })
  return authMiddleware(c, next)
})

app.use('/export/*', async (c, next) => {
  const authMiddleware = jwt({ secret: c.env.JWT_SECRET })
  return authMiddleware(c, next)
})

// Get all payees for the current user
app.get('/sync/payees', async (c) => {
  const db = drizzle(c.env.DB, { schema })
  const payload = c.get('jwtPayload') as { userId: string }

  try {
    const payeesList = await db.query.payees.findMany({
      where: eq(schema.payees.userId, payload.userId)
    })
    return c.json({ payees: payeesList })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch payees', details: error.message }, 500)
  }
})

// Get all transactions for the current user
app.get('/sync/transactions', async (c) => {
  const db = drizzle(c.env.DB, { schema })
  const payload = c.get('jwtPayload') as { userId: string }

  try {
    const txList = await db.query.transactions.findMany({
      where: eq(schema.transactions.userId, payload.userId),
      orderBy: (tx, { desc }) => [desc(tx.createdAt)]
    })
    return c.json({ transactions: txList })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch transactions', details: error.message }, 500)
  }
})

// Sync Payees list
app.post('/sync/payees', async (c) => {
  const { payees: payeesList } = await c.req.json<{ payees?: any[] }>()
  if (!payeesList || !Array.isArray(payeesList)) {
    return c.json({ error: 'Invalid payees list' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const payload = c.get('jwtPayload') as { userId: string }
  const userId = payload.userId

  try {
    for (const payee of payeesList) {
      await db.insert(schema.payees)
        .values({
          id: payee.id,
          userId,
          name: payee.name,
          vpa: payee.vpa,
          createdAt: payee.createdAt ? new Date(payee.createdAt) : new Date()
        })
        .onConflictDoUpdate({
          target: schema.payees.id,
          set: {
            name: payee.name,
            vpa: payee.vpa
          }
        })
    }
    return c.json({ message: 'Payees synchronized successfully', count: payeesList.length })
  } catch (error: any) {
    return c.json({ error: 'Failed to sync payees', details: error.message }, 500)
  }
})

// Sync Transactions history list
app.post('/sync/transactions', async (c) => {
  const { transactions: txList } = await c.req.json<{ transactions?: any[] }>()
  if (!txList || !Array.isArray(txList)) {
    return c.json({ error: 'Invalid transactions list' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const payload = c.get('jwtPayload') as { userId: string }
  const userId = payload.userId

  try {
    for (const tx of txList) {
      await db.insert(schema.transactions)
        .values({
          id: tx.id,
          userId,
          amount: tx.amount,
          vpa: tx.vpa,
          note: tx.note,
          status: tx.status,
          carrierText: tx.carrierText,
          refId: tx.refId,
          createdAt: tx.createdAt ? new Date(tx.createdAt) : new Date()
        })
        .onConflictDoUpdate({
          target: schema.transactions.id,
          set: {
            amount: tx.amount,
            status: tx.status,
            carrierText: tx.carrierText,
            note: tx.note
          }
        })
    }
    return c.json({ message: 'Transactions synchronized successfully', count: txList.length })
  } catch (error: any) {
    return c.json({ error: 'Failed to sync transactions', details: error.message }, 500)
  }
})

// Submit USSD quirk/carrier response logs for debugging
app.post('/reports/ussd', async (c) => {
  const body = await c.req.json<{ deviceId?: string; type?: string; payload?: string; anonymizedCarrierText?: string }>()
  if (!body.deviceId || !body.type) {
    return c.json({ error: 'DeviceId and type required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const id = crypto.randomUUID()
  
  try {
    await db.insert(schema.reports).values({
      id,
      deviceId: body.deviceId,
      type: body.type,
      payload: body.payload || null,
      anonymizedCarrierText: body.anonymizedCarrierText || null
    })
    return c.json({ message: 'Report received', id })
  } catch (error: any) {
    return c.json({ error: 'Failed to record report', details: error.message }, 500)
  }
})

// Submit crash reports
app.post('/reports/crash', async (c) => {
  const body = await c.req.json<{ deviceId?: string; type?: string; payload?: string }>()
  if (!body.deviceId || !body.type) {
    return c.json({ error: 'DeviceId and type required' }, 400)
  }

  const db = drizzle(c.env.DB, { schema })
  const id = crypto.randomUUID()

  try {
    await db.insert(schema.reports).values({
      id,
      deviceId: body.deviceId,
      type: body.type,
      payload: body.payload || null,
      anonymizedCarrierText: null
    })
    return c.json({ message: 'Crash report received', id })
  } catch (error: any) {
    return c.json({ error: 'Failed to log crash report', details: error.message }, 500)
  }
})

// Email transaction report
app.post('/export/email', async (c) => {
  const payload = c.get('jwtPayload') as { userId: string; phone: string }
  const db = drizzle(c.env.DB, { schema })

  try {
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, payload.userId)
    })

    if (!user || !user.email) {
      return c.json({ error: 'User does not have a verified email linked' }, 400)
    }

    // In production, use Resend integration to compile transaction logs and email them.
    return c.json({ message: 'Transaction statement exported and emailed via Resend', recipient: user.email })
  } catch (error: any) {
    return c.json({ error: 'Export failed', details: error.message }, 500)
  }
})

app.get('/', (c) => c.text('OffPay Cloudflare Edge Worker API'))

export default app
