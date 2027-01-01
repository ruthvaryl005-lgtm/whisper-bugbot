import fs from 'node:fs'
import path from 'node:path'
import { WAMessageStubType } from 'baileys'

const LIMIT = 500
const MAX_TEXT = 4000
const BLOCKED = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage']

function hasKey(value, keys, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 8) return false
  for (const key of keys) if (Object.hasOwn(value, key)) return true
  return Object.values(value).some(child => hasKey(child, keys, depth + 1))
}

function messageText(message) {
  return (
    message?.conversation ||
    message?.extendedTextMessage?.text ||
    message?.imageMessage?.caption ||
    message?.videoMessage?.caption ||
    message?.documentMessage?.caption ||
    ''
  ).trim()
}

export function createArchiveStore(file) {
  const filename = path.resolve(file)
  let db = { enabled: false, entries: [] }
  try {
    const saved = JSON.parse(fs.readFileSync(filename, 'utf8'))
    db = {
      enabled: saved.enabled === true,
      entries: Array.isArray(saved.entries) ? saved.entries.slice(-LIMIT) : []
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  function save() {
    fs.mkdirSync(path.dirname(filename), { recursive: true, mode: 0o700 })
    const temporary = filename + '.tmp'
    fs.writeFileSync(temporary, JSON.stringify(db, null, 2), { mode: 0o600 })
    fs.renameSync(temporary, filename)
  }

  return {
    status() { return { enabled: db.enabled, count: db.entries.length } },
    setEnabled(enabled) { db.enabled = Boolean(enabled); save(); return db.enabled },
    archive(msg) {
      if (!db.enabled || !msg?.message || !msg.key?.id || msg.key.fromMe) return false
      const chat = msg.key.remoteJid || ''
      if (!chat.endsWith('@s.whatsapp.net') && !chat.endsWith('@lid')) return false
      if (hasKey(msg.message, BLOCKED) || hasKey(msg.message, ['expiration'])) return false
      const text = messageText(msg.message)
      if (!text || db.entries.some(entry => entry.id === msg.key.id)) return false
      db.entries.push({
        id: msg.key.id,
        chat,
        sender: msg.key.participant || chat,
        text: text.slice(0, MAX_TEXT),
        timestamp: Number(msg.messageTimestamp) || Math.floor(Date.now() / 1000),
        revoked: false
      })
      if (db.entries.length > LIMIT) db.entries.splice(0, db.entries.length - LIMIT)
      save()
      return true
    },
    search(query) {
      const q = String(query || '').trim().toLowerCase()
      if (!q) return []
      return db.entries.filter(entry =>
        entry.text.toLowerCase().includes(q) ||
        entry.chat.toLowerCase().includes(q) ||
        entry.sender.toLowerCase().includes(q)
      ).slice(-8).reverse()
    },
    clear() { db.entries = []; save() },
    async handleUpdates(sock, updates) {
      for (const item of updates || []) {
        if (item.update?.messageStubType !== WAMessageStubType.REVOKE) continue
        const entry = db.entries.find(candidate => candidate.id === item.key?.id)
        if (!entry || entry.revoked) continue
        entry.revoked = true
        entry.revokedAt = Date.now()
        save()
        try {
          if (sock.user?.id) await sock.sendMessage(sock.user.id, {
            text: [
              '⚠️ WHISPER BUGBOT — DELETION ALERT',
              '',
              'A previously archived message was revoked.',
              'Chat: ' + entry.chat,
              'Sender: ' + entry.sender,
              'Archived text: ' + entry.text.slice(0, 250)
            ].join('\n')
          })
        } catch (error) {
          console.error('[ARCHIVE] Could not send deletion alert:', error?.message || error)
        }
      }
    }
  }
}
