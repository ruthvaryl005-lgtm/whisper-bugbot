export const commands = new Map()
export const list = []
export function add(category, name, desc, run, opts = {}) {
  const cmd = { category, name, desc, run, ...opts }
  for (const key of [name, ...(opts.aliases || [])]) {
    if (commands.has(key)) throw new Error('Duplicate command: ' + key)
    commands.set(key, cmd)
  }
  list.push(cmd)
}
export const pick = a => a[Math.floor(Math.random() * a.length)]
export const need = (value, usage) => { if (!value) throw new UserError('Usage: ' + usage); return value }
export const num = (v, usage) => { const n = Number(v); if (!v || !Number.isFinite(n)) throw new UserError('Usage: ' + usage); return n }
export class UserError extends Error {}
