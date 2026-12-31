import { downloadMediaMessage } from 'baileys'
import { add, UserError } from '../registry.js'

// View-once media is deliberately refused: the sender chose a single view.
export function mediaFrom(msg, quoted, type) {
  for (const m of [quoted, msg]) {
    const c = m?.message
    if (!c) continue
    if (c.viewOnceMessage || c.viewOnceMessageV2 || c.viewOnceMessageV2Extension || c[type]?.viewOnce)
      throw new UserError('I don\'t open or copy view-once media.')
    if (c[type]) return m
  }
}
async function sharpLib() {
  try { return (await import('sharp')).default } catch { throw new UserError('Stickers need the "sharp" package, which is not installed on this device.') }
}
const convert = (type, usage, make) => async ({ sock, chat, msg, quoted }) => {
  const source = mediaFrom(msg, quoted, type)
  if (!source) throw new UserError(usage)
  const sharp = await sharpLib()
  const buffer = await downloadMediaMessage(source, 'buffer', {})
  await sock.sendMessage(chat, await make(sharp(buffer)), { quoted: msg })
}
add('media', 'sticker', 'image to sticker', convert('imageMessage', 'Send or reply to a photo with .sticker',
  async img => ({ sticker: await img.resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp().toBuffer() })), { aliases: ['s'] })
add('media', 'toimg', 'sticker to image', convert('stickerMessage', 'Reply to a sticker with .toimg',
  async img => ({ image: await img.png().toBuffer() })))
