import fs from 'node:fs'

if (fs.existsSync('.env')) process.loadEnvFile('.env')

export const config = {
  name: 'Whisper BugBot',
  credit: 'Powered by Nappier Girl',
  phone: (process.env.PHONE_NUMBER || '').replace(/\D/g, ''),
  // Termux reserves PREFIX for its installation directory; use BOT_PREFIX instead.
  prefix: process.env.BOT_PREFIX || '.',
  authDir: process.env.AUTH_DIR || 'auth',
  dataFile: process.env.DATA_FILE || 'data/settings.json',
  repo: 'https://github.com/ruthvaryl005-lgtm/whisper-bugbot'
}
