import crypto from 'node:crypto'
import { add, need, num, UserError } from '../registry.js'

// Small arithmetic parser (no eval)
export function calc(src) {
  const t = src.replace(/\s/g, '').match(/\d+(\.\d+)?|\*\*|[-+*/%^()]|./g) || []
  let i = 0, depth = 0
  const bad = () => { throw new UserError('Usage: .calc (2+3)*4') }
  const atom = () => {
    if (++depth > 100) bad()
    const x = t[i++]
    let v
    if (x === '-') v = -power()
    else if (x === '(') { v = expr(); if (t[i++] !== ')') bad() }
    else if (/^\d/.test(x || '')) v = Number(x)
    else bad()
    depth--
    return v
  }
  const power = () => { const b = atom(); if (t[i] === '^' || t[i] === '**') { i++; return b ** power() } return b }
  const term = () => { let v = power(); while ('*/%'.includes(t[i] || ' ') && t[i] !== '**') { const o = t[i++], r = power(); v = o === '*' ? v * r : o === '/' ? v / r : v % r } return v }
  const expr = () => { let v = term(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + term() : v - term(); return v }
  const out = expr()
  if (i !== t.length || !Number.isFinite(out)) bad()
  return out
}
const round = n => Math.round(n * 100) / 100
const tool = (name, desc, fn, opts) => add('tools', name, desc, async ctx => ctx.reply(String(await fn(ctx))), opts)
const unit = (name, desc, fn) => tool(name, desc, ({ args }) => `${round(fn(num(args[0], `.${name} 10`)))}`)
const date = s => { const d = new Date(need(/^\d{4}-\d\d-\d\d$/.test(s || '') && s, 'date as YYYY-MM-DD') + 'T00:00:00Z'); if (isNaN(d)) throw new UserError('That date does not exist.'); return d }

tool('calc', 'calculator', ({ text }) => calc(need(text.slice(0, 200), '.calc 2+2')))
tool('percent', '.percent 20 500', ({ args }) => round(num(args[0], '.percent 20 500') * num(args[1], '.percent 20 500') / 100))
tool('tip', '.tip bill percent', ({ args }) => { const b = num(args[0], '.tip 1000 10'), p = num(args[1], '.tip 1000 10'); return `Tip ${round(b * p / 100)}\nTotal ${round(b * (1 + p / 100))}` })
tool('bmi', '.bmi kg cm', ({ args }) => 'BMI ' + round(num(args[0], '.bmi 60 165') / (num(args[1], '.bmi 60 165') / 100) ** 2))
tool('age', 'age from birthday', ({ args }) => { const d = date(args[0]), n = new Date(); let a = n.getUTCFullYear() - d.getUTCFullYear(); if (n.getUTCMonth() < d.getUTCMonth() || (n.getUTCMonth() === d.getUTCMonth() && n.getUTCDate() < d.getUTCDate())) a--; return `${a} years` })
tool('daysuntil', 'days to a date', ({ args }) => `${Math.ceil((date(args[0]) - Date.now()) / 86400000)} days`)
tool('time', 'time in Nairobi', () => new Date().toLocaleTimeString('en-KE', { timeZone: 'Africa/Nairobi' }))
tool('date', 'today', () => new Date().toLocaleDateString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'full' }))
unit('c2f', '°C to °F', n => n * 9 / 5 + 32)
unit('f2c', '°F to °C', n => (n - 32) * 5 / 9)
unit('km2mi', 'km to miles', n => n * 0.621371)
unit('mi2km', 'miles to km', n => n / 0.621371)
unit('kg2lb', 'kg to pounds', n => n * 2.20462)
unit('lb2kg', 'pounds to kg', n => n / 2.20462)
unit('cm2in', 'cm to inches', n => n / 2.54)
unit('in2cm', 'inches to cm', n => n * 2.54)
tool('password', 'random strong password', ({ args, isGroup }) => {
  if (isGroup) throw new UserError('Ask me in a private chat.')
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*'
  return Array.from({ length: Math.min(64, Math.max(8, parseInt(args[0]) || 16)) }, () => chars[crypto.randomInt(chars.length)]).join('')
})
tool('uuid', 'random ID', () => crypto.randomUUID())
tool('sha256', 'hash text', ({ text }) => crypto.createHash('sha256').update(need(text, '.sha256 <text>')).digest('hex'))
tool('color', 'random colour code', () => '#' + crypto.randomBytes(3).toString('hex'))
let pending = 0
add('tools', 'remind', '.remind 10 drink water', async ({ args, reply }) => {
  const min = num(args[0], '.remind 10 drink water'), what = need(args.slice(1).join(' '), '.remind 10 drink water')
  if (min < 1 || min > 1440) throw new UserError('1 to 1440 minutes.')
  if (pending >= 50) throw new UserError('Too many reminders waiting.')
  pending++
  setTimeout(() => { pending--; reply('⏰ Reminder: ' + what).catch(console.error) }, min * 60000).unref()
  await reply(`✅ In ${min} min (lost if the bot restarts)`)
})
