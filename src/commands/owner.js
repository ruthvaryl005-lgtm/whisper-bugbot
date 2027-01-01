import { add, need } from '../registry.js'
import { store } from '../store.js'
const owner = { owner: true }
add('owner', 'mode', 'public or private', ({ args, reply }) => {
  store.db.mode = need(['public', 'private'].includes(args[0]) && args[0], '.mode public|private'); store.save(); return reply('✅ Mode: ' + store.db.mode)
}, owner)
add('owner', 'setprefix', 'change prefix', ({ args, reply }) => {
  store.db.prefix = need(/^[.!#/$]$/.test(args[0] || '') && args[0], '.setprefix !'); store.save(); return reply('✅ Prefix: ' + args[0])
}, owner)
add('owner', 'block', 'block a contact', async ({ sock, target, reply }) => { await sock.updateBlockStatus(need(target(), 'reply or @mention'), 'block'); await reply('✅ Blocked') }, owner)
add('owner', 'unblock', 'unblock a contact', async ({ sock, target, reply }) => { await sock.updateBlockStatus(need(target(), 'reply or @mention'), 'unblock'); await reply('✅ Unblocked') }, owner)

add('owner', 'archive', 'on|off|status|search <word>|media on|off|list|get <n>|clear confirm', async ({ args, reply, sock, chat, msg, tenantArchive }) => {
  if (!tenantArchive) return reply('Archive is unavailable in this session.')
  const action = (args[0] || 'status').toLowerCase()
  if (action === 'on') {
    tenantArchive.setEnabled(true)
    return reply('✅ Private text archive enabled. Only eligible new direct messages are stored. Disappearing and view-once messages are excluded.')
  }
  if (action === 'off') {
    tenantArchive.setEnabled(false)
    return reply('✅ Text archive disabled. Existing entries are retained until you clear them.')
  }
  if (action === 'status') {
    const state = tenantArchive.status()
    return reply(
      'Text archive: ' + (state.enabled ? 'ON' : 'OFF') +
      '\nSaved text entries: ' + state.count +
      '\nMedia archive: ' + (state.mediaEnabled ? 'ON' : 'OFF') +
      '\nSaved media files: ' + state.mediaCount +
      '\nMedia storage: ' + (state.mediaBytes / (1024 * 1024)).toFixed(1) + ' MB'
    )
  }
  if (action === 'search') {
    const results = tenantArchive.search(args.slice(1).join(' '))
    if (!results.length) return reply('No matching archived messages.')
    return reply(results.map((entry, index) => (index + 1) + '. ' + new Date(entry.timestamp * 1000).toLocaleString() + '\n' + entry.sender + '\n' + entry.text + (entry.revoked ? '\n[Message later revoked]' : '')).join('\n\n'))
  }
  if (action === 'media') {
    const sub = (args[1] || 'status').toLowerCase()
    if (sub === 'on') {
      tenantArchive.setMediaEnabled(true)
      return reply('✅ Media archive enabled. Only supported direct-message attachments up to 5 MB each are saved. View-once and disappearing messages are excluded; total storage is capped at 50 MB.')
    }
    if (sub === 'off') {
      tenantArchive.setMediaEnabled(false)
      return reply('✅ Media archive disabled. Existing archived files are retained until you clear the archive.')
    }
    if (sub === 'list') {
      const items = tenantArchive.listMedia()
      if (!items.length) return reply('No archived media files.')
      return reply(items.map((item, index) =>
        (index + 1) + '. ' + item.type + ' · ' + item.mimetype + ' · ' +
        (item.size / 1024).toFixed(0) + ' KB · ' +
        new Date(item.timestamp * 1000).toLocaleString() +
        (item.revoked ? ' · later revoked' : '')
      ).join('\n'))
    }
    if (sub === 'get') {
      const number = Number(args[2])
      if (!Number.isInteger(number) || number < 1 || number > 8) return reply('Usage: .archive media get <1-8> (1 is the newest file)')
      const item = tenantArchive.getMedia(number - 1)
      if (!item) return reply('That archived media file is unavailable.')
      await sock.sendMessage(chat, {
        document: item.buffer,
        mimetype: item.mimetype,
        fileName: 'whisper-archive-' + item.filename
      }, { quoted: msg })
      return
    }
    return reply('Media archive: ' + (tenantArchive.status().mediaEnabled ? 'ON' : 'OFF') + '\nUse .archive media on|off|list|get <1-8>')
  }
  if (action === 'clear') {
    if (args[1] !== 'confirm') return reply('This permanently clears your text and media archive. Run .archive clear confirm to continue.')
    tenantArchive.clear()
    return reply('✅ Text and media archive cleared.')
  }
  return reply('Usage: .archive on|off|status|search <word>|media on|off|list|get <n>|clear confirm')
}, owner)
