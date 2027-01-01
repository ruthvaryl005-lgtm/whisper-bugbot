import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createArchiveStore } from '../src/archive.js'
import { WAMessageStubType } from 'baileys'

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'whisper-archive-'))
try {
  const archive = createArchiveStore(path.join(root, 'archive.json'))
  assert.deepEqual(archive.status(), { enabled: false, count: 0, mediaEnabled: false, mediaCount: 0, mediaBytes: 0 })
  archive.setEnabled(true)
  const base = {
    key: { id: 'text-1', remoteJid: '254700000001@s.whatsapp.net', fromMe: false },
    messageTimestamp: 1700000000,
    message: { conversation: 'A test message for Whisper BugBot' }
  }
  assert.equal(archive.archive(base), true)
  assert.equal(archive.archive(base), false)
  assert.equal(archive.search('Whisper')[0].text, base.message.conversation)
  assert.equal(archive.archive({ ...base, key: { ...base.key, id: 'group', remoteJid: 'test@g.us' } }), false)
  assert.equal(archive.archive({ ...base, key: { ...base.key, id: 'view-once' }, message: { viewOnceMessage: { message: { imageMessage: {} } } } }), false)
  assert.equal(archive.archive({ ...base, key: { ...base.key, id: 'ephemeral' }, message: { ephemeralMessage: { message: { conversation: 'temporary' } } } }), false)
  assert.equal(await archive.archiveMedia({ ...base, key: { ...base.key, id: 'media-disabled' }, message: { imageMessage: { mimetype: 'image/jpeg', fileLength: 100 } } }), false)
  archive.setMediaEnabled(true)
  assert.equal(await archive.archiveMedia({ ...base, key: { ...base.key, id: 'group-media', remoteJid: 'group@g.us' }, message: { imageMessage: { mimetype: 'image/jpeg', fileLength: 100 } } }), false)
  assert.equal(archive.status().mediaEnabled, true)
  let alerts = []
  await archive.handleUpdates({
    user: { id: '254700000002@s.whatsapp.net' },
    sendMessage: async (chat, content) => alerts.push({ chat, content })
  }, [{ key: { id: 'text-1' }, update: { messageStubType: WAMessageStubType.REVOKE } }])
  assert.equal(alerts.length, 1)
  assert.match(alerts[0].content.text, /DELETION ALERT/)
  assert.equal(archive.search('Whisper')[0].revoked, true)
  archive.setEnabled(false)
  assert.equal(archive.archive({ ...base, key: { ...base.key, id: 'disabled' } }), false)
  const restored = createArchiveStore(path.join(root, 'archive.json'))
  assert.equal(restored.status().count, 1)
  assert.equal(restored.status().mediaEnabled, true)
  restored.clear()
  assert.equal(restored.status().count, 0)
  console.log('Archive tests passed.')
} finally {
  fs.rmSync(root, { recursive: true, force: true })
}
