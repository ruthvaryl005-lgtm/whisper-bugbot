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
