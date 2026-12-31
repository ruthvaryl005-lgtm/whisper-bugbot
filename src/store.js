import fs from 'node:fs'
import path from 'node:path'
import { AsyncLocalStorage } from 'node:async_hooks'
import { config } from './config.js'

const context = new AsyncLocalStorage()
const fallbackFile = config.dataFile
function createStore(file = fallbackFile) {
  let db = { mode: 'private', prefix: null, groups: {} }
  try { db = { ...db, ...JSON.parse(fs.readFileSync(file, 'utf8')) } }
  catch (error) { if (error.code !== 'ENOENT') throw error }
  return {
    db,
    save() {
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
      fs.writeFileSync(file, JSON.stringify(db, null, 2), { mode: 0o600 })
    },
    group(id) {
      return (db.groups[id] ||= { antilink: false, welcome: false, goodbye: false, welcomeText: 'Welcome @user to @group 🎀', warns: {} })
    }
  }
}
const fallback = createStore()
export function createTenantStore(file) { return createStore(file) }
export function runWithStore(tenantStore, callback) { return context.run(tenantStore || fallback, callback) }
export const store = {
  get db() { return (context.getStore() || fallback).db },
  save(...args) { return (context.getStore() || fallback).save(...args) },
  group(...args) { return (context.getStore() || fallback).group(...args) }
}
