import { commands, UserError } from './registry.js'
import { config } from './config.js'
import { store, runWithStore } from './store.js'
import './commands/main.js'
import './commands/group.js'
import './commands/media.js'
import './commands/text.js'
import './commands/tools.js'
import './commands/fun.js'
import './commands/owner.js'
import './commands/life.js'
import './commands/learning.js'
import './commands/developer.js'
import './commands/knowledge.js'
import './commands/science.js'
import './commands/productivity.js'

const sent = new Set()
const cooldowns = new Map()
const LINK = /(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/)\S+/i
const bare = j => j?.replace(/:\d+(?=@)/, '')
const content = m => m?.ephemeralMessage?.message || m
const textOf = m => m?.conversation || m?.extendedTextMessage?.text || m?.imageMessage?.caption || m?.videoMessage?.caption || ''
const same = (p, ids) => [p.id, p.lid, p.phoneNumber, p.jid].some(x => x && ids.includes(bare(x)))

export async function handle(rawSock, msg, tenantStore, tenantArchive) {
  return runWithStore(tenantStore, async () => {
    if (!msg.message || msg.key.remoteJid === 'status@broadcast' || sent.has(msg.key.id)) return
    const sock = new Proxy(rawSock, { get: (t, k) => k !== 'sendMessage' ? (typeof t[k] === 'function' ? t[k].bind(t) : t[k]) : async (...a) => {
      const r = await t.sendMessage(...a)
      if (r?.key?.id) { sent.add(r.key.id); if (sent.size > 1000) sent.delete(sent.values().next().value) }
      return r
    } })
    const message = content(msg.message), chat = msg.key.remoteJid
    const isGroup = chat.endsWith('@g.us'), fromMe = !!msg.key.fromMe
    const sender = bare(fromMe ? rawSock.user.id : msg.key.participant || chat)
    const senderIds = [sender, bare(fromMe ? rawSock.user.lid : msg.key.participantAlt || msg.key.remoteJidAlt)].filter(Boolean)
    const body = textOf(message).trim(), prefix = store.db.prefix || config.prefix
    const reply = text => sock.sendMessage(chat, { text }, { quoted: msg })
    let meta, isAdmin = false, botIsAdmin = false
    const loadGroup = async () => {
      meta ||= await sock.groupMetadata(chat)
      const bot = [bare(rawSock.user.id), bare(rawSock.user.lid)].filter(Boolean)
      isAdmin = meta.participants.some(p => p.admin && same(p, senderIds))
      botIsAdmin = meta.participants.some(p => p.admin && same(p, bot))
    }
    if (isGroup && !fromMe && LINK.test(body) && store.db.groups[chat]?.antilink) {
      await loadGroup()
      if (!isAdmin && botIsAdmin) return void await sock.sendMessage(chat, { delete: msg.key })
    }
    if (!body.startsWith(prefix)) return
    const [word = '', ...args] = body.slice(prefix.length).trim().split(/\s+/)
    const cmd = commands.get(word.toLowerCase())
    if (!cmd) return
    if (store.db.mode === 'private' && !fromMe) return
    if (cmd.owner && !fromMe) return void await reply('🔐 Owner only.')
    if (cmd.group && !isGroup) return void await reply('Use this in a group.')
    if (isGroup && (cmd.group || cmd.admin)) await loadGroup()
    if (cmd.admin && !isAdmin && !fromMe) return void await reply('🛡️ Group admins only.')
    if (cmd.botAdmin && !botIsAdmin) return void await reply('Make me a group admin first.')
    if (!fromMe) {
      const key = sender + (cmd.cooldown ? cmd.name + chat : ''), wait = (cmd.cooldown || 2) * 1000
      if (Date.now() - (cooldowns.get(key) || 0) < wait) return
      cooldowns.set(key, Date.now())
    }
    const info = message.extendedTextMessage?.contextInfo || message.imageMessage?.contextInfo
    const quoted = info?.quotedMessage && {
      key: { remoteJid: chat, id: info.stanzaId, participant: info.participant, fromMe: [bare(rawSock.user.id), bare(rawSock.user.lid)].includes(bare(info.participant)) },
      message: content(info.quotedMessage)
    }
    const target = () => info?.mentionedJid?.[0] || info?.participant
    const text = body.slice(prefix.length).trim().slice(word.length).trim()
    try {
      await cmd.run({ sock, msg, chat, sender, isGroup, args, text, reply, prefix, quoted, quotedText: textOf(quoted?.message), target, meta, botIsAdmin, tenantArchive })
    } catch (e) {
      if (!(e instanceof UserError)) console.error(cmd.name, e)
      await reply(e instanceof UserError ? e.message : '❌ Something went wrong.')
    }
  })
}
export async function onParticipants(sock, event, tenantStore) {
  return runWithStore(tenantStore, async () => {
    const { id, participants, action } = event, g = store.db.groups[id]
    if (!g || !((action === 'add' && g.welcome) || (action === 'remove' && g.goodbye))) return
    const meta = await sock.groupMetadata(id)
    for (const p of participants) {
      const jid = typeof p === 'string' ? p : p.id
      const template = action === 'add' ? g.welcomeText : 'Bye @user 👋'
      await sock.sendMessage(id, { text: template.replaceAll('@user', '@' + jid.split('@')[0]).replaceAll('@group', meta.subject), mentions: [jid] })
    }
  })
}

import './commands/writing.js'
import './commands/networking.js'
import './commands/reference.js'