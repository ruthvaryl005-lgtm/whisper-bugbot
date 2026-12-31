import fs from 'node:fs'
import path from 'node:path'
import { config } from './config.js'

const FILE = config.dataFile
let db = { mode: 'private', prefix: null, groups: {} }

try {
  db = { ...db, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }
} catch (e) {
  if (e.code !== 'ENOENT') throw e
}

export const store = {
  db,
  save() {
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.writeFileSync(FILE, JSON.stringify(db, null, 2))
  },
  group(id) {
    return (db.groups[id] ||= {
      antilink: false,
      welcome: false,
      goodbye: false,
      welcomeText: 'Welcome @user to @group 🎀',
      warns: {}
    })
  }
}
