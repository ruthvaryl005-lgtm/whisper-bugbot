import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { WAMessageStubType, downloadMediaMessage } from 'baileys'

const LIMIT = 500
const MEDIA_LIMIT = 100
const MAX_TEXT = 4000
const MAX_MEDIA_BYTES = 5 * 1024 * 1024
const MAX_MEDIA_TOTAL = 50 * 1024 * 1024
const BLOCKED = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage']
const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker'
}
const ALLOWED_MIME = new Set([
  'image/jpeg', 'image/png', 'image/webp',
  'video/mp4',
  'audio/ogg', 'audio/mpeg', 'audio/mp4',
  'application/pdf'
])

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

function mediaExtension(mime) {
  return ({
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'application/pdf': 'pdf'
  })[mime] || 'bin'
}

export function createArchiveStore(file) {
  const filename = path.resolve(file)
  const mediaDir = filename + '.media'
  let db = { enabled: false, entries: [], mediaEnabled: false, mediaEntries: [] }
  try {
    const saved = JSON.parse(fs.readFileSync(filename, 'utf8'))
    db = {
      enabled: saved.enabled === true,
      entries: Array.isArray(saved.entries) ? saved.entries.slice(-LIMIT) : [],
      mediaEnabled: saved.mediaEnabled === true,
      mediaEntries: Array.isArray(saved.mediaEntries) ? saved.mediaEntries.slice(-MEDIA_LIMIT) : []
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

  function mediaTotal() {
    return db.mediaEntries.reduce((sum, item) => sum + (Number(item.size) || 0), 0)
  }

  function trimMedia() {
    while (db.mediaEntries.length > MEDIA_LIMIT || mediaTotal() > MAX_MEDIA_TOTAL) {
      const removed = db.mediaEntries.shift()
      if (removed?.filename) {
        try { fs.rmSync(path.join(mediaDir, removed.filename), { force: true }) } catch {}
      }
    }
  }

  function eligible(msg) {
    if (!msg?.message || !msg.key?.id || msg.key.fromMe) return false
    const chat = msg.key.remoteJid || ''
    if (!chat.endsWith('@s.whatsapp.net') && !chat.endsWith('@lid')) return false
    if (hasKey(msg.message, BLOCKED) || hasKey(msg.message, ['expiration'])) return false
    return true
  }

  return {
    status() {
      return {
        enabled: db.enabled,
        count: db.entries.length,
        mediaEnabled: db.mediaEnabled,
        mediaCount: db.mediaEntries.length,
        mediaBytes: mediaTotal()
      }
    },
    setEnabled(enabled) { db.enabled = Boolean(enabled); save(); return db.enabled },
    setMediaEnabled(enabled) { db.mediaEnabled = Boolean(enabled); save(); return db.mediaEnabled },
    archive(msg) {
      if (!db.enabled || !eligible(msg)) return false
      const chat = msg.key.remoteJid || ''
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
    async archiveMedia(msg) {
      if (!db.mediaEnabled || !eligible(msg)) return false
      if (db.mediaEntries.some(entry => entry.id === msg.key.id)) return false
      let media, mediaType
      for (const [key, type] of Object.entries(MEDIA_TYPES)) {
        if (msg.message[key]) { media = msg.message[key]; mediaType = type; break }
      }
      if (!media) return false
      const mime = String(media.mimetype || '').toLowerCase().split(';')[0].trim()
      const size = Number(media.fileLength)
      if (!ALLOWED_MIME.has(mime) || !Number.isFinite(size) || size <= 0 || size > MAX_MEDIA_BYTES) return false
      let buffer
      try { buffer = await downloadMediaMessage(msg, 'buffer', {}) }
      catch (error) {
        console.error('[ARCHIVE] Media download failed:', error?.message || error)
        return false
      }
      if (!Buffer.isBuffer(buffer) || buffer.length === 0 || buffer.length > MAX_MEDIA_BYTES) return false
      fs.mkdirSync(mediaDir, { recursive: true, mode: 0o700 })
      const extension = mediaExtension(mime)
      const storedName = crypto.createHash('sha256').update(String(msg.key.id)).digest('hex') + '.' + extension
      fs.writeFileSync(path.join(mediaDir, storedName), buffer, { mode: 0o600 })
      db.mediaEntries.push({
        id: msg.key.id,
        chat: msg.key.remoteJid,
        sender: msg.key.participant || msg.key.remoteJid,
        filename: storedName,
        mimetype: mime,
        type: mediaType,
        size: buffer.length,
        caption: String(media.caption || '').slice(0, 1000),
        timestamp: Number(msg.messageTimestamp) || Math.floor(Date.now() / 1000),
        revoked: false
      })
      trimMedia()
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
    listMedia() { return db.mediaEntries.slice(-8).reverse() },
    getMedia(index) {
      const entry = db.mediaEntries.slice(-8).reverse()[index]
      if (!entry) return null
      const mediaPath = path.join(mediaDir, entry.filename)
      if (!fs.existsSync(mediaPath)) return null
      return { ...entry, buffer: fs.readFileSync(mediaPath) }
    },
    clear() {
      db.entries = []
      db.mediaEntries = []
      try { fs.rmSync(mediaDir, { recursive: true, force: true }) } catch {}
      save()
    },
    async handleUpdates(sock, updates) {
      for (const item of updates || []) {
        if (item.update?.messageStubType !== WAMessageStubType.REVOKE) continue
        const id = item.key?.id
        const entry = db.entries.find(candidate => candidate.id === id)
        const mediaEntry = db.mediaEntries.find(candidate => candidate.id === id)
        if ((!entry || entry.revoked) && (!mediaEntry || mediaEntry.revoked)) continue
        if (entry) { entry.revoked = true; entry.revokedAt = Date.now() }
        if (mediaEntry) { mediaEntry.revoked = true; mediaEntry.revokedAt = Date.now() }
        save()
        try {
          if (sock.user?.id) await sock.sendMessage(sock.user.id, {
            text: [
              '⚠️ WHISPER BUGBOT — DELETION ALERT',
              '',
              'A previously archived message was revoked.',
              'Chat: ' + (entry?.chat || mediaEntry.chat),
              'Sender: ' + (entry?.sender || mediaEntry.sender),
              entry ? 'Archived text: ' + entry.text.slice(0, 250) : 'An archived media attachment was revoked.'
            ].join('\n')
          })
        } catch (error) {
          console.error('[ARCHIVE] Could not send deletion alert:', error?.message || error)
        }
      }
    }
  }
}
