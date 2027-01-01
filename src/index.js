import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} from 'baileys'
import pino from 'pino'
import path from 'node:path'
import { config } from './config.js'
import { createTenantStore } from './store.js'
import { createArchiveStore } from './archive.js'
import { handle, onParticipants } from './handler.js'

const tenantStore = createTenantStore(config.dataFile)
const archiveFile = process.env.ARCHIVE_FILE || path.join('data', 'archive.json')
const tenantArchive = createArchiveStore(archiveFile)

let activeSocket
let activeSaveCreds
let reconnectTimer
let stopping = false

async function start() {
  if (stopping) return

  const { state, saveCreds } = await useMultiFileAuthState(config.authDir)
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    auth: state,
    version,
    logger: pino({ level: 'silent' }),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false
  })
  activeSocket = sock
  activeSaveCreds = saveCreds

  sock.ev.on('creds.update', saveCreds)

  let pairingRequested = false
  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !pairingRequested && !state.creds.registered) {
      pairingRequested = true
      if (!config.phone) {
        console.error('Set PHONE_NUMBER in your private .env file (country code and digits only).')
        process.exitCode = 1
        sock.end(new Error('PHONE_NUMBER is missing'))
        return
      }

      try {
        const code = await sock.requestPairingCode(config.phone)
        console.log('\\nWhatsApp pairing code:', code)
        console.log('Enter it in WhatsApp > Linked devices > Link a device > Link with phone number.')
        console.log('Do not share this code with anyone.\\n')
      } catch (error) {
        pairingRequested = false
        console.error('Could not request a WhatsApp pairing code:', error?.message || error)
      }
    }

    if (connection === 'open') {
      console.log('Whisper BugBot is connected to WhatsApp.')
    }

    if (connection === 'close' && !stopping) {
      const status = lastDisconnect?.error?.output?.statusCode
      if (status === DisconnectReason.loggedOut) {
        console.error('WhatsApp logged this session out. Re-pair your own account from a trusted device.')
        process.exitCode = 1
        return
      }
      if (!reconnectTimer) {
        console.warn('WhatsApp connection closed. Reconnecting in 4 seconds...')
        reconnectTimer = setTimeout(() => {
          reconnectTimer = undefined
          start().catch(error => {
            console.error('Reconnect failed:', error?.message || error)
            process.exitCode = 1
          })
        }, 4000)
      }
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' || stopping) return
    for (const message of messages) {
      try {
        tenantArchive.archive(message)
        await tenantArchive.archiveMedia(message)
      } catch (error) {
        console.error('[ARCHIVE] Could not store message:', error?.message || error)
      }
      await handle(sock, message, tenantStore, tenantArchive)
        .catch(error => console.error('Message handler error:', error?.message || error))
    }
  })

  sock.ev.on('messages.update', updates => {
    tenantArchive.handleUpdates(sock, updates).catch(error =>
      console.error('[ARCHIVE] Update handler error:', error?.message || error)
    )
  })

  sock.ev.on('group-participants.update', event => {
    onParticipants(sock, event, tenantStore).catch(error =>
      console.error('Group event error:', error?.message || error)
    )
  })
}

async function shutdown(signal) {
  if (stopping) return
  stopping = true
  if (reconnectTimer) clearTimeout(reconnectTimer)
  console.log(`Received ${signal}; closing WhatsApp connection safely.`)
  try {
    await activeSaveCreds?.()
    activeSocket?.end(new Error('Process is shutting down'))
  } catch (error) {
    console.error('Socket shutdown warning:', error?.message || error)
  }
  process.exit(0)
}

process.once('SIGTERM', () => shutdown('SIGTERM'))
process.once('SIGINT', () => shutdown('SIGINT'))

start().catch(error => {
  console.error('Bot startup failed:', error?.message || error)
  process.exitCode = 1
})
