import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from 'baileys'
import pino from 'pino'
import { config } from './config.js'
import { handle, onParticipants } from './handler.js'

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ auth: state, version, logger: pino({ level: 'silent' }), markOnlineOnConnect: false, syncFullHistory: false })
  sock.ev.on('creds.update', saveCreds)
  let asked = false
  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !asked && !state.creds.registered) {
      asked = true
      if (!config.phone) { console.error('Set PHONE_NUMBER in .env (country code, digits only).'); process.exit(1) }
      const code = await sock.requestPairingCode(config.phone)
      console.log(`\n👑 Pairing code: ${code}\nWhatsApp > Linked devices > Link a device > Link with phone number\n`)
    }
    if (connection === 'open') console.log('🤫 BugBot is online')
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut) { console.error('Logged out. Delete the auth folder and pair again.'); process.exit(1) }
      setTimeout(() => start().catch(console.error), 3000)
    }
  })
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return
    for (const m of messages) await handle(sock, m).catch(console.error)
  })
  sock.ev.on('group-participants.update', e => onParticipants(sock, e).catch(console.error))
}
start().catch(e => { console.error(e); process.exit(1) })
