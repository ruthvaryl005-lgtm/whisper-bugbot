import fs from 'node:fs'
if (fs.existsSync('.env')) process.loadEnvFile('.env')
import express from 'express'
import helmet from 'helmet'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import { configureSessionAdmin, connectUser, disconnectUser, restoreSessions, shutdownSessions } from './multiuser/sessions.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
process.umask(0o077)
const port = Number(process.env.PORT || 3000)
const supabaseUrl = process.env.SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const ownerEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase()
const admin = supabaseUrl && serviceKey ? createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null
const authClient = supabaseUrl && anonKey ? createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null
if (admin) configureSessionAdmin(admin)
if (!supabaseUrl || !anonKey || !serviceKey) console.warn('Supabase environment is incomplete; set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.')
if (!ownerEmail) console.warn('OWNER_EMAIL is not configured. Dashboard API access is locked until it is set.')

app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'", "https://cdn.jsdelivr.net"], styleSrc: ["'self'", "'unsafe-inline'"],
  connectSrc: ["'self'", "https://*.supabase.co", "wss://*.supabase.co"], imgSrc: ["'self'", "data:"]
} } }))
app.use(express.json({ limit: '16kb' }))
app.get('/healthz', (_req, res) => res.json({ ok: true, service: 'whisper-bugbot' }))
app.get('/config.js', (_req, res) => {
  res.type('application/javascript').set('Cache-Control', 'no-store')
    .send(`window.WHISPER_CONFIG = ${JSON.stringify({ url: supabaseUrl || '', anonKey: anonKey || '' })};`)
})
app.use(express.static(path.join(__dirname, '../public'), { index: 'index.html', maxAge: '1h' }))

const attempts = new Map()
function rateLimit(req, res, next) {
  const key = req.user.id
  const now = Date.now(), previous = attempts.get(key) || []
  const recent = previous.filter(t => now - t < 60000)
  if (recent.length >= 60) return res.status(429).json({ error: 'Too many requests. Wait one minute and try again.' })
  recent.push(now); attempts.set(key, recent); next()
}
function pairingRateLimit(req, res, next) {
  const key = 'pair:' + req.user.id
  const now = Date.now(), previous = attempts.get(key) || []
  const recent = previous.filter(t => now - t < 60000)
  if (recent.length >= 3) return res.status(429).json({ error: 'Too many pairing requests. Wait one minute and try again.' })
  recent.push(now); attempts.set(key, recent); next()
}
async function requireUser(req, res, next) {
  try {
    if (!authClient) return res.status(503).json({ error: 'Authentication is not configured yet.' })
    if (!ownerEmail) return res.status(503).json({ error: 'Owner access is locked. Configure OWNER_EMAIL in the server environment.' })
    const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '')
    if (!token) return res.status(401).json({ error: 'Sign in required.' })
    const { data, error } = await authClient.auth.getUser(token)
    if (error || !data.user) return res.status(401).json({ error: 'Your session expired. Sign in again.' })
    if ((data.user.email || '').trim().toLowerCase() !== ownerEmail) {
      return res.status(403).json({ error: 'This Whisper BugBot instance is currently private to its owner.' })
    }
    req.user = data.user
    next()
  } catch { res.status(401).json({ error: 'Authentication failed.' }) }
}
function requireAdmin(res) {
  if (!admin) { res.status(503).json({ error: 'Server setup is incomplete. Ask the administrator to finish environment variables.' }); return false }
  return true
}
app.get('/api/me', requireUser, (req, res) => res.json({ id: req.user.id, email: req.user.email }))
app.get('/api/whatsapp/status', requireUser, rateLimit, async (req, res) => {
  if (!requireAdmin(res)) return
  const { data, error } = await admin.from('whatsapp_connections').select('status,phone_masked,display_name,last_connected_at,last_error').eq('user_id', req.user.id).maybeSingle()
  if (error) return res.status(500).json({ error: 'Could not load connection status.' })
  res.json(data || { status: 'disconnected' })
})
app.post('/api/whatsapp/connect', requireUser, pairingRateLimit, async (req, res) => {
  if (!requireAdmin(res)) return
  const phone = String(req.body?.phone || '').replace(/[^0-9]/g, '')
  if (!/^\\d{8,15}$/.test(phone)) return res.status(400).json({ error: 'Enter your own WhatsApp number with country code, digits only.' })
  try {
    const result = await connectUser(req.user.id, phone)
    res.json(result)
  } catch (error) {
    res.status(502).json({ error: error.message || 'Could not start WhatsApp pairing.' })
  }
})
app.post('/api/whatsapp/disconnect', requireUser, rateLimit, async (req, res) => {
  if (!requireAdmin(res)) return
  try { res.json(await disconnectUser(req.user.id)) }
  catch { res.status(500).json({ error: 'Could not disconnect this WhatsApp session.' }) }
})
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found.' })
  res.sendFile(path.join(__dirname, '../public/index.html'), error => { if (error) next(error) })
})
app.use((error, _req, res, _next) => {
  console.error('HTTP error:', error.message)
  res.status(500).json({ error: 'Unexpected server error.' })
})

async function restoreOwnerSession() {
  if (!admin || !ownerEmail) return
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    const owner = (data.users || []).find(user => (user.email || '').trim().toLowerCase() === ownerEmail)
    if (owner) {
      await restoreSessions(owner.id)
      return
    }
    if (!data.users || data.users.length < 1000) return
  }
}
restoreOwnerSession().catch(error => console.error('Owner session restore failed:', error.message))
const server = app.listen(port, '0.0.0.0', () => console.log(`Whisper BugBot dashboard listening on port ${port}`))
let shuttingDown = false
async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`Received ${signal}; closing tenant sessions.`)
  await shutdownSessions()
  server.close(() => process.exit(0))
  const forceExit = setTimeout(() => process.exit(1), 10000)
  forceExit.unref()
}
process.once('SIGTERM', () => shutdown('SIGTERM'))
process.once('SIGINT', () => shutdown('SIGINT'))
