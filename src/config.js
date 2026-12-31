import fs from 'node:fs'

if (fs.existsSync('.env')) process.loadEnvFile('.env')

export const config = {
  name: 'Whisper BugBot',
  credit: 'Powered by Nappier Girl',
  phone: (process.env.PHONE_NUMBER || '').replace(/\D/g, ''),
  prefix: process.env.PREFIX || '.',
  authDir: process.env.AUTH_DIR || 'auth',
  dataFile: process.env.DATA_FILE || 'data/settings.json',
  repo: 'https://github.com/ruthvaryl005-lgtm/whisper-bugbot'
}
