import fs from 'node:fs'
const FILE = process.env.DATA_FILE || 'data/settings.json'
let db = { mode: 'private', prefix: null, groups: {} }
try { db = { ...db, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } } catch (e) { if (e.code !== 'ENOENT') throw e }
export const store = {
  db,
  save() { fs.mkdirSync('data', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 2)) },
  group(id) { return (db.groups[id] ||= { antilink: false, welcome: false, goodbye: false, welcomeText: 'Welcome @user to @group 🎀', warns: {} }) }
}
