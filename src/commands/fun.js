import { add, pick, need, num } from '../registry.js'

const fun = (name, desc, fn) => add('fun', name, desc, ctx => ctx.reply(fn(ctx)))
const random = (name, desc, items) => fun(name, desc, () => pick(items))
const hash = s => [...s.toLowerCase()].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7) % 101
const lines = s => s.split('|')

fun('8ball', 'ask the magic ball', ({ text }) => { need(text, '.8ball will I win?'); return '🎱 ' + pick(lines('Yes|No|Maybe|Definitely|Ask later|Not a chance|Signs say yes|Very doubtful')) })
fun('coin', 'flip a coin', () => pick(['🪙 Heads', '🪙 Tails']))
fun('dice', 'roll a die', () => '🎲 ' + pick([1, 2, 3, 4, 5, 6]))
fun('pick', 'choose: a | b | c', ({ text }) => '👉 ' + pick(lines(need(text.includes('|') && text, '.pick tea | coffee'))).trim())
fun('random', '.random 1 100', ({ args }) => { const a = Math.ceil(num(args[0], '.random 1 100')), b = Math.floor(num(args[1], '.random 1 100')); return String(Math.floor(Math.random() * (b - a + 1)) + a) })
fun('rps', 'rock paper scissors', ({ args }) => {
  const o = ['rock', 'paper', 'scissors'], me = pick([0, 1, 2]), you = o.indexOf(args[0]?.toLowerCase())
  need(you >= 0, '.rps rock')
  return `I chose ${o[me]}. ${['Draw 🤝', 'You win 🎉', 'I win 😈'][(you - me + 3) % 3]}`
})
fun('rate', 'rate anything', ({ text }) => `${need(text, '.rate my outfit')}: ${hash(text)}/100`)
fun('ship', 'love meter', ({ text }) => `💘 ${need(text, '.ship Amy & Ben')}: ${hash(text)}%`)
random('joke', 'a joke', ['Why do programmers prefer dark mode? Light attracts bugs.', 'I told my phone I needed space. It deleted my photos.', 'Why was the math book sad? Too many problems.', 'What do you call a fake noodle? An impasta.', 'Why did the scarecrow get promoted? Outstanding in his field.', 'There are 10 kinds of people: those who get binary and those who don\'t.'])
random('quote', 'motivation', ['Small steps still move you forward.', 'Done beats perfect.', 'Wear the crown, then earn it again tomorrow.', 'Quiet work makes loud results.', 'You can restart at any hour of the day.'])
random('fact', 'random fact', ['Octopuses have three hearts.', 'Honey can keep for thousands of years.', 'A day on Venus is longer than its year.', 'Bananas are botanically berries.', 'The first computer bug logged was a real moth, in 1947.', 'Sharks are older than trees.'])
random('truth', 'truth question', ['What is your most used emoji and why?', 'What was your most embarrassing autocorrect?', 'What app do you waste the most time on?', 'What did you last lie about?', 'What song do you secretly love?'])
random('dare', 'a safe dare', ['Send a voice note singing one line you made up.', 'Type with your eyes closed for one message.', 'Use only emojis for 5 minutes.', 'Compliment the last person who texted.', 'Describe your day like a sports commentator.'])
random('wyr', 'would you rather', ['Would you rather fly or be invisible?', 'Would you rather lose WhatsApp or music for a month?', 'Would you rather always be early or always be lucky?', 'Would you rather have no wifi or no hot water?'])
random('riddle', 'a riddle (reply .answer)', ['What has keys but no locks?\n(.answer keys)', 'What gets wetter as it dries?\n(.answer wet)', 'What has hands but cannot clap?\n(.answer hands)'])
fun('answer', 'riddle answers', ({ args }) => ({ keys: 'A piano 🎹', wet: 'A towel', hands: 'A clock 🕰️' })[args[0]] || 'Use .riddle first')
random('compliment', 'say something nice', ['You make hard things look easy.', 'Your energy is top tier.', 'You have excellent taste.', 'The group is better with you in it.'])
random('emoji', 'random emoji', ['👑', '🎀', '🤫', '🕷️', '💖', '🖤', '⛓️', '🐞'])
const games = new Map()
fun('guess', 'guess a number 1-100', ({ args, chat }) => {
  if (!games.has(chat)) games.set(chat, Math.floor(Math.random() * 100) + 1)
  if (!args[0]) return 'I picked 1-100. Send .guess <number>'
  const n = num(args[0], '.guess 50'), x = games.get(chat)
  if (n === x) { games.delete(chat); return '🎉 Correct!' }
  return n < x ? '⬆️ Higher' : '⬇️ Lower'
})
