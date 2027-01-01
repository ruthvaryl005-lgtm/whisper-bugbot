import fs from 'node:fs'
import { add, list, commands, need } from '../registry.js'
import { config } from '../config.js'

const ICONS = { main: '👑', life: '🌱', learning: '📚', developer: '💻', knowledge: '🧠', science: '🔬', productivity: '⏱️', writing: '✍️', networking: '🌐', reference: '📖', group: '🛡️', media: '🖼️', fonts: '✒️', text: '📝', convert: '🔁', tools: '🧰', fun: '🎀', owner: '🔐' }
const uptime = () => { const s = Math.floor(process.uptime()); return `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s` }

add('main', 'menu', 'show all commands', async ({ reply, sock, chat, msg, prefix }) => {
  let text = `╭━━━ 👑 *BUGBOT* 👑 ━━━╮\n  _Dangerous Bugbot_ 🤫\n  ▸ Detect ▸ Block ▸ Destroy\n╰━━━━━━━━━━━━━━━╯\n${list.length} commands • prefix ${prefix}\n`
  for (const [cat, icon] of Object.entries(ICONS)) {
    text += `\n${icon} *${cat.toUpperCase()}*\n` + list.filter(c => c.category === cat).map(c => `│ ${prefix}${c.name}`).join('\n') + '\n'
  }
  text += `\n♡ _${config.credit}_ ♡`
  const banner = 'assets/banner.jpg'
  if (fs.existsSync(banner)) await sock.sendMessage(chat, { image: fs.readFileSync(banner), caption: text }, { quoted: msg })
  else await reply(text)
}, { aliases: ['start'] })
add('main', 'help', 'explain one command', ({ reply, args, prefix }) => {
  const c = commands.get(need(args[0], '.help <command>').replace(prefix, '').toLowerCase())
  return reply(c ? `*${prefix}${c.name}* — ${c.desc}` : 'No such command.')
})
add('main', 'ping', 'response speed', async ({ reply, msg }) => reply(`🏓 Pong! ${Math.max(0, Date.now() - Number(msg.messageTimestamp) * 1000)}ms`))
add('main', 'alive', 'is the bot on?', ({ reply }) => reply(`🤫 BugBot is awake.\n♡ ${config.credit}`))
add('main', 'uptime', 'time since start', ({ reply }) => reply('⏱️ ' + uptime()))
add('main', 'repo', 'source code', ({ reply }) => reply(config.repo))
add('main', 'id', 'show chat and sender ID', ({ reply, chat, sender }) => reply(`Chat: ${chat}\nYou: ${sender}`))
add('main', 'botinfo', 'runtime info', ({ reply }) => reply(`👑 ${config.name}\nNode ${process.version}\nRAM ${(process.memoryUsage().rss / 1048576).toFixed(0)}MB\nUp ${uptime()}`))
