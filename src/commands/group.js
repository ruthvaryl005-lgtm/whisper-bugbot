import { add, need, UserError } from '../registry.js'
import { store } from '../store.js'

const admin = { group: true, admin: true }
const manage = { group: true, admin: true, botAdmin: true }
const tag = j => '@' + j.split('@')[0]
const toggle = key => ({ reply, chat, args }) => {
  const v = need(['on', 'off'].includes(args[0]) && args[0], `.${key} on|off`)
  store.group(chat)[key] = v === 'on'; store.save()
  return reply(`✅ ${key} is ${v}`)
}
const member = action => async ({ sock, chat, target, reply }) => {
  const who = need(target(), 'reply to or @mention a member')
  await sock.groupParticipantsUpdate(chat, [who], action)
  await reply('✅ Done')
}

add('group', 'kick', 'remove a member', member('remove'), manage)
add('group', 'promote', 'make admin', member('promote'), manage)
add('group', 'demote', 'remove admin', member('demote'), manage)
add('group', 'add', 'add a number', async ({ sock, chat, args, reply }) => {
  const n = need(args.join('').replace(/\D/g, ''), '.add 2547...')
  const [r] = await sock.groupParticipantsUpdate(chat, [n + '@s.whatsapp.net'], 'add')
  await reply(r?.status === '200' ? '✅ Added' : 'Could not add them (privacy settings). Send the group link instead.')
}, manage)
add('group', 'tagall', 'mention everyone', ({ sock, chat, meta, text }) => {
  const ids = meta.participants.map(p => p.id)
  return sock.sendMessage(chat, { text: `📢 ${text}\n\n${ids.map(tag).join('\n')}`, mentions: ids })
}, { ...admin, cooldown: 60 })
add('group', 'hidetag', 'notify everyone quietly', ({ sock, chat, meta, text }) =>
  sock.sendMessage(chat, { text: need(text, '.hidetag <message>'), mentions: meta.participants.map(p => p.id) }), { ...admin, cooldown: 60 })
add('group', 'mute', 'only admins can chat', async ({ sock, chat, reply }) => { await sock.groupSettingUpdate(chat, 'announcement'); await reply('🔒 Group closed') }, { ...manage, aliases: ['close'] })
add('group', 'unmute', 'everyone can chat', async ({ sock, chat, reply }) => { await sock.groupSettingUpdate(chat, 'not_announcement'); await reply('🔓 Group open') }, { ...manage, aliases: ['open'] })
add('group', 'setname', 'change group name', async ({ sock, chat, text, reply }) => { await sock.groupUpdateSubject(chat, need(text, '.setname <name>')); await reply('✅ Renamed') }, manage)
add('group', 'setdesc', 'change description', async ({ sock, chat, text, reply }) => { await sock.groupUpdateDescription(chat, need(text, '.setdesc <text>')); await reply('✅ Updated') }, manage)
add('group', 'link', 'group invite link', async ({ sock, chat, reply }) => reply('https://chat.whatsapp.com/' + await sock.groupInviteCode(chat)), manage)
add('group', 'revoke', 'reset invite link', async ({ sock, chat, reply }) => { await sock.groupRevokeInvite(chat); await reply('✅ Old link is dead') }, manage)
add('group', 'groupinfo', 'group details', ({ meta, reply }) => reply(`*${meta.subject}*\nMembers: ${meta.participants.length}\n\n${meta.desc || ''}`), { group: true })
add('group', 'admins', 'list admins', ({ sock, chat, meta }) => {
  const ids = meta.participants.filter(p => p.admin).map(p => p.id)
  return sock.sendMessage(chat, { text: '🛡️ Admins\n' + ids.map(tag).join('\n'), mentions: ids })
}, { group: true })
add('group', 'del', 'delete a replied message for moderation', ({ sock, chat, quoted }) => {
  if (!quoted) throw new UserError('Reply to the message to delete.')
  return sock.sendMessage(chat, { delete: quoted.key })
}, manage)
add('group', 'poll', 'poll: question | a | b', ({ sock, chat, text }) => {
  const [name, ...values] = text.split('|').map(s => s.trim()).filter(Boolean)
  if (values.length < 2 || values.length > 12) throw new UserError('Usage: .poll Question | Yes | No')
  return sock.sendMessage(chat, { poll: { name, values, selectableCount: 1 } })
}, { group: true })
add('group', 'antilink', 'delete links from members', toggle('antilink'), manage)
add('group', 'welcome', 'greet new members', toggle('welcome'), admin)
add('group', 'goodbye', 'say bye to leavers', toggle('goodbye'), admin)
add('group', 'setwelcome', 'custom greeting (@user @group)', ({ chat, text, reply }) => {
  store.group(chat).welcomeText = need(text, '.setwelcome Hi @user, welcome to @group'); store.save(); return reply('✅ Saved')
}, admin)
add('group', 'warn', 'warn a member (3 = kick)', async ({ sock, chat, target, reply, botIsAdmin }) => {
  const who = need(target(), 'reply to or @mention a member')
  const w = store.group(chat).warns
  w[who] = (w[who] || 0) + 1
  if (w[who] >= 3 && botIsAdmin) { await sock.groupParticipantsUpdate(chat, [who], 'remove'); delete w[who]; store.save(); return reply('🚫 3 warnings, removed.') }
  store.save()
  await reply(`⚠️ Warning ${w[who]}/3`)
}, admin)
add('group', 'warnings', 'check warnings', ({ chat, target, sender, reply }) => reply(`⚠️ ${store.group(chat).warns[target() || sender] || 0}/3`), { group: true })
add('group', 'resetwarn', 'clear warnings', ({ chat, target, reply }) => { delete store.group(chat).warns[need(target(), 'reply to or @mention a member')]; store.save(); return reply('✅ Cleared') }, admin)
