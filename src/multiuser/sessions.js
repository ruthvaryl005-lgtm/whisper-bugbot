import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import makeWASocket, { useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } from 'baileys'
import pino from 'pino'
import { createTenantStore } from '../store.js'
import { createArchiveStore } from '../archive.js'
import { handle, onParticipants } from '../handler.js'

const sessions = new Map()
const launching = new Map()
const root = process.env.AUTH_ROOT || '/var/data/whatsapp-auth'
const settingsRoot = process.env.SETTINGS_ROOT || '/var/data/user-settings'
const archiveRoot = process.env.ARCHIVE_ROOT || '/var/data/user-archives'
const logger = pino({ level: 'silent' })
const safeId = uid => crypto.createHash('sha256').update(uid).digest('hex')
const masked = value => value ? `${'*'.repeat(Math.max(0, value.length - 4))}${value.slice(-4)}` : null
let admin

export function configureSessionAdmin(client) { admin = client }

async function saveStatus(uid, patch) {
  if (!admin) return
  const { error } = await admin.from('whatsapp_connections').upsert({
    user_id: uid, ...patch, updated_at: new Date().toISOString()
  }, { onConflict: 'user_id' })
  if (error) console.error('Connection metadata update failed:', error.message)
}

function deferred() {
  let resolve, reject
  const promise = new Promise((a, b) => { resolve = a; reject = b })
  return { promise, resolve, reject }
}

async function launch(uid, phone = null) {
  const active = sessions.get(uid)
  if (active) { if (phone) active.phone = phone; return active }
  if (launching.has(uid)) {
    const pending = await launching.get(uid)
    if (phone) pending.phone = phone
    return pending
  }
  const pending = createSession(uid, phone)
  launching.set(uid, pending)
  try { return await pending } finally { launching.delete(uid) }
}

async function createSession(uid, phone = null) {
  const id = safeId(uid)
  const folder = path.join(root, id)
  const settingsFile = path.join(settingsRoot, id + '.json')
  const archive = createArchiveStore(path.join(archiveRoot, id + '.json'))
  await fs.mkdir(folder, { recursive: true, mode: 0o700 })
  await fs.mkdir(settingsRoot, { recursive: true, mode: 0o700 })
  await fs.mkdir(archiveRoot, { recursive: true, mode: 0o700 })
  const { state, saveCreds } = await useMultiFileAuthState(folder)
  const { version } = await fetchLatestBaileysVersion()
  const pair = deferred()
  const tenantStore = createTenantStore(settingsFile)
  const entry = { uid, folder, sock: null, tenantStore, archive, phone, pair, pairIssued: false, reconnectTimer: null, closed: false }

  const sock = makeWASocket({
    auth: state, version, logger, markOnlineOnConnect: false,
    syncFullHistory: false, shouldSyncHistoryMessage: () => false
  })
  entry.sock = sock
  sessions.set(uid, entry)
  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && entry.phone && !state.creds.registered && !entry.pairIssued) {
      entry.pairIssued = true
      try {
        const code = await sock.requestPairingCode(entry.phone)
        pair.resolve(code)
        await saveStatus(uid, { status: 'pairing', phone_masked: masked(entry.phone), last_error: null })
      } catch (error) {
        pair.reject(new Error('WhatsApp could not issue a pairing code. Try again shortly.'))
        await saveStatus(uid, { status: 'error', last_error: 'Pairing code request failed' })
      }
    }
    if (connection === 'open') {
      pair.resolve(null)
      await saveStatus(uid, { status: 'connected', phone_masked: masked(entry.phone), display_name: sock.user?.name || null, last_connected_at: new Date().toISOString(), last_error: null })
    }
    if (connection === 'close' && !entry.closed) {
      const status = lastDisconnect?.error?.output?.statusCode
      if (status === DisconnectReason.loggedOut) {
        sessions.delete(uid)
        await saveStatus(uid, { status: 'logged_out', last_error: 'WhatsApp session logged out. Reconnect from the dashboard.' })
        return
      }
      await saveStatus(uid, { status: 'reconnecting', last_error: null })
      if (!entry.reconnectTimer) entry.reconnectTimer = setTimeout(async () => {
        entry.reconnectTimer = null
        if (entry.closed) return
        sessions.delete(uid)
        try { await launch(uid) } catch (error) {
          await saveStatus(uid, { status: 'error', last_error: 'Reconnect failed' })
          console.error('Session reconnect failed:', error.message)
        }
      }, 4000)
    }
  })
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' || entry.closed) return
    for (const message of messages) {
      try { archive.archive(message) }
      catch (error) { console.error('[ARCHIVE] Could not store message:', error?.message || error) }
      await handle(sock, message, tenantStore, archive).catch(error => console.error('Tenant message handler failed:', error.message))
    }
  })
  sock.ev.on('messages.update', updates => {
    archive.handleUpdates(sock, updates).catch(error => console.error('[ARCHIVE] Update handler failed:', error?.message || error))
  })
  sock.ev.on('group-participants.update', event => {
    onParticipants(sock, event, tenantStore).catch(error => console.error('Tenant group event failed:', error.message))
  })
  return entry
}

export async function connectUser(uid, phone) {
  let current = sessions.get(uid)
  if (current?.sock?.user) return { status: 'connected' }
  if (current?.pairIssued) {
    current.closed = true
    if (current.reconnectTimer) clearTimeout(current.reconnectTimer)
    try { current.sock.end(new Error('Refreshing pairing request')) } catch {}
    sessions.delete(uid)
    await fs.rm(current.folder, { recursive: true, force: true })
    current = null
  }
  const entry = current || await launch(uid, phone)
  if (current) entry.phone = phone
  if (entry.sock.user) return { status: 'connected' }
  let timer
  try {
    const code = await Promise.race([
      entry.pair.promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Pairing took too long. Retry Connect.')), 25000) })
    ])
    return code ? { status: 'pairing', pairingCode: code } : { status: 'connected' }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export async function restoreSessions() {
  if (!admin) return
  const { data, error } = await admin.from('whatsapp_connections').select('user_id').in('status', ['connected', 'reconnecting'])
  if (error) throw error
  for (const row of data || []) {
    try { await launch(row.user_id) }
    catch (error) { console.error('Could not restore a WhatsApp session:', error.message) }
  }
}

export async function disconnectUser(uid) {
  const entry = sessions.get(uid)
  if (entry) {
    entry.closed = true
    if (entry.reconnectTimer) clearTimeout(entry.reconnectTimer)
    sessions.delete(uid)
    try { await entry.sock.logout() } catch { try { entry.sock.end(new Error('User disconnected')) } catch {} }
  }
  const id = safeId(uid)
  await fs.rm(path.join(root, id), { recursive: true, force: true })
  await fs.rm(path.join(archiveRoot, id + '.json'), { force: true })
  await saveStatus(uid, { status: 'disconnected', phone_masked: null, display_name: null, last_error: null })
  return { status: 'disconnected' }
}

export async function shutdownSessions() {
  const active = [...sessions.values()]
  for (const entry of active) {
    entry.closed = true
    if (entry.reconnectTimer) clearTimeout(entry.reconnectTimer)
    try { entry.sock.end(new Error('Server is shutting down')) } catch {}
  }
  sessions.clear()
}
