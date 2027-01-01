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

add('owner', 'archive', 'on|off|status|search <word>|clear confirm', async ({ args, reply, tenantArchive }) => {
  if (!tenantArchive) return reply('Archive is unavailable in this session.')
  const action = (args[0] || 'status').toLowerCase()
  if (action === 'on') {
    tenantArchive.setEnabled(true)
    return reply('✅ Private text archive enabled. Only eligible new direct messages are stored. Disappearing and view-once messages are excluded.')
  }
  if (action === 'off') {
    tenantArchive.setEnabled(false)
    return reply('✅ Archive disabled. Existing archived entries are retained until you clear them.')
  }
  if (action === 'status') {
    const state = tenantArchive.status()
    return reply('Archive: ' + (state.enabled ? 'ON' : 'OFF') + '\\nSaved entries: ' + state.count + '\\nOnly eligible new direct text messages are archived.')
  }
  if (action === 'search') {
    const results = tenantArchive.search(args.slice(1).join(' '))
    if (!results.length) return reply('No matching archived messages.')
    return reply(results.map((entry, index) => (index + 1) + '. ' + new Date(entry.timestamp * 1000).toLocaleString() + '\\n' + entry.sender + '\\n' + entry.text + (entry.revoked ? '\\n[Message later revoked]' : '')).join('\\n\\n'))
  }
  if (action === 'clear') {
    if (args[1] !== 'confirm') return reply('This permanently clears your local archive. Run .archive clear confirm to continue.')
    tenantArchive.clear()
    return reply('✅ Archive cleared.')
  }
  return reply('Usage: .archive on|off|status|search <word>|clear confirm')
}, owner)
