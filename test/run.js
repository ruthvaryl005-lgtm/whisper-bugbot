import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
process.env.DATA_FILE = path.join(os.tmpdir(), `bugbot-test-${Date.now()}.json`)
const { handle } = await import('../src/handler.js')
const { list } = await import('../src/registry.js')
assert.equal(list.length, 500, 'Keep the requested command library at exactly 500 commands')

let out = [], n = 0
const group = { subject: 'T', participants: [{ id: '111@s.whatsapp.net', admin: 'admin' }, { id: '222@s.whatsapp.net' }] }
const sock = {
  user: { id: '111:2@s.whatsapp.net' },
  sendMessage: async (chat, c) => { out.push(c); return { key: { id: 'sent' + ++n } } },
  groupMetadata: async () => group, groupParticipantsUpdate: async () => [{ status: '200' }]
}
const run = async (text, { fromMe = true, chat = '222@s.whatsapp.net', participant, message } = {}) => {
  out = []
  await handle(sock, { key: { id: 'in' + ++n, remoteJid: chat, fromMe, participant }, messageTimestamp: Date.now() / 1000, message: message || { conversation: text } })
  return out
}
const said = async (t, o) => (await run(t, o))[0]?.text

assert.equal(await said('.calc (2+3)*4^2'), '80')
assert.match(await said('.calc process.exit()'), /Usage/)
assert.equal(await said('.binary A'), '01000001')
assert.equal(await said('.unmorse ... --- ...'), 'sos')
assert.equal(await said('.italic h'), 'ℎ')
assert.equal((await run('.ping', { fromMe: false })).length, 0, 'private mode ignores others')
await run('.mode public')
assert.match(await said('.kick', { fromMe: false, chat: 'g@g.us', participant: '222@s.whatsapp.net' }), /admins only/)
assert.match(await said('.mode private', { fromMe: false }), /Owner/)
await run('.antilink on', { chat: 'g@g.us' })
assert.ok((await run('http://x.com', { fromMe: false, chat: 'g@g.us', participant: '222@s.whatsapp.net' }))[0].delete)
const once = { extendedTextMessage: { text: '.sticker', contextInfo: { stanzaId: 'q', quotedMessage: { imageMessage: { viewOnce: true } } } } }
assert.match(await said('', { message: once }), /view-once/)

// every command runs with no arguments without crashing
const errors = []
console.error = (...a) => errors.push(a)
for (const c of list) await run('.' + c.name, { chat: 'g@g.us' })
assert.deepEqual(errors.map(e => `${e[0]} ${e[1]?.message}`).filter(e => !/^(mute|unmute|link|revoke) /.test(e)), [])
console.log(`All tests passed. ${list.length} commands.`)
