import { add, need, num } from '../registry.js'

const say = (category, name, desc, fn) => add(category, name, desc, ({ text, quotedText, reply }) => {
  const input = text || quotedText
  need(input && input.length <= 2000, `.${name} <text> (max 2000 characters)`)
  return reply(fn(input) || 'Nothing to show.')
})

// Fonts: offsets into Unicode's maths alphabets
const EXCEPT = { '𝑕': 'ℎ', '𝒝': 'ℬ', '𝒠': 'ℰ', '𝒡': 'ℱ', '𝒣': 'ℋ', '𝒤': 'ℐ', '𝒧': 'ℒ', '𝒨': 'ℳ', '𝒭': 'ℛ', '𝒺': 'ℯ', '𝒼': 'ℊ', '𝓄': 'ℴ', '𝔆': 'ℭ', '𝔋': 'ℌ', '𝔌': 'ℑ', '𝔕': 'ℜ', '𝔝': 'ℨ', '𝔺': 'ℂ', '𝔿': 'ℍ', '𝕅': 'ℕ', '𝕇': 'ℙ', '𝕈': 'ℚ', '𝕉': 'ℝ', '𝕑': 'ℤ' }
const font = (upper, lower, digit) => s => [...s].map(ch => {
  const c = ch.codePointAt(0)
  let out
  if (c >= 65 && c <= 90) out = upper + c - 65
  else if (c >= 97 && c <= 122) out = lower + c - 97
  else if (digit && c >= 48 && c <= 57) out = digit + c - 48
  else return ch
  const r = String.fromCodePoint(out)
  return EXCEPT[r] || r
}).join('')
for (const [name, ...o] of [
  ['bold', 0x1d400, 0x1d41a, 0x1d7ce], ['italic', 0x1d434, 0x1d44e], ['bolditalic', 0x1d468, 0x1d482],
  ['script', 0x1d49c, 0x1d4b6], ['cursive', 0x1d4d0, 0x1d4ea], ['gothic', 0x1d504, 0x1d51e], ['boldgothic', 0x1d56c, 0x1d586],
  ['double', 0x1d538, 0x1d552, 0x1d7d8], ['sans', 0x1d5a0, 0x1d5ba, 0x1d7e2], ['sansbold', 0x1d5d4, 0x1d5ee, 0x1d7ec],
  ['mono', 0x1d670, 0x1d68a, 0x1d7f6], ['wide', 0xff21, 0xff41, 0xff10], ['circled', 0x24b6, 0x24d0],
  ['squared', 0x1f130, 0x1f130], ['darksquare', 0x1f170, 0x1f170]
]) say('fonts', name, name + ' font', font(...o))
const marks = m => s => [...s].map(c => c + m).join('')
say('fonts', 'strike', 'strikethrough', marks('\u0336'))
say('fonts', 'underline', 'underline', marks('\u0332'))
say('fonts', 'smallcaps', 'small capitals', s => s.toLowerCase().replace(/[a-z]/g, c => 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'[c.charCodeAt(0) - 97]))

say('text', 'upper', 'UPPERCASE', s => s.toUpperCase())
say('text', 'lower', 'lowercase', s => s.toLowerCase())
say('text', 'title', 'Title Case', s => s.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()))
say('text', 'reverse', 'backwards', s => [...s].reverse().join(''))
say('text', 'mock', 'mOcKiNg text', s => [...s].map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join(''))
say('text', 'clap', 'add claps', s => s.split(/\s+/).join(' 👏 '))
say('text', 'spaced', 's p a c e d', s => [...s].join(' '))
say('text', 'count', 'count words and letters', s => `Words: ${s.trim().split(/\s+/).length}\nCharacters: ${[...s].length}`)
say('text', 'acronym', 'first letters', s => s.split(/\s+/).map(w => w[0]).join('').toUpperCase())
say('text', 'palindrome', 'is it a palindrome?', s => { const c = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return c && c === [...c].reverse().join('') ? '✅ Palindrome' : '❌ Not a palindrome' })
say('text', 'novowels', 'remove vowels', s => s.replace(/[aeiou]/gi, ''))
say('text', 'shuffle', 'shuffle words', s => s.split(/\s+/).map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join(' '))
add('text', 'repeat', 'repeat text (max 10)', ({ args, reply }) => {
  const n = num(args[0], '.repeat 3 hello'), t = need(args.slice(1).join(' ').slice(0, 200), '.repeat 3 hello')
  return reply(Array(Math.min(10, Math.max(1, Math.floor(n)))).fill(t).join('\n'))
})

const MORSE = Object.fromEntries('a.- b-... c-.-. d-.. e. f..-. g--. h.... i.. j.--- k-.- l.-.. m-- n-. o--- p.--. q--.- r.-. s... t- u..- v...- w.-- x-..- y-.-- z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----.'.split(' ').map(x => [x[0], x.slice(1)]))
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([a, b]) => [b, a]))
const bytes = s => [...Buffer.from(s)]
say('convert', 'base64', 'encode base64', s => Buffer.from(s).toString('base64'))
say('convert', 'unbase64', 'decode base64', s => Buffer.from(s, 'base64').toString())
say('convert', 'binary', 'text to binary', s => bytes(s).map(b => b.toString(2).padStart(8, '0')).join(' '))
say('convert', 'unbinary', 'binary to text', s => Buffer.from((s.match(/[01]{8}/g) || []).map(b => parseInt(b, 2))).toString())
say('convert', 'hex', 'text to hex', s => Buffer.from(s).toString('hex'))
say('convert', 'unhex', 'hex to text', s => Buffer.from(s.replace(/\s/g, ''), 'hex').toString())
say('convert', 'morse', 'text to morse', s => [...s.toLowerCase()].map(c => c === ' ' ? '/' : MORSE[c] || '').join(' ').trim())
say('convert', 'unmorse', 'morse to text', s => s.trim().split(/\s+/).map(c => c === '/' ? ' ' : UNMORSE[c] || '').join(''))
say('convert', 'rot13', 'rot13 cipher', s => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b) }))
say('convert', 'urlencode', 'encode for URLs', encodeURIComponent)
say('convert', 'urldecode', 'decode URL text', s => { try { return decodeURIComponent(s) } catch { return 'Not valid URL text.' } })
